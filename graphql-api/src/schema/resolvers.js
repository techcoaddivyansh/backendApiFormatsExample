import { PubSub } from 'graphql-subscriptions';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const pubsub = new PubSub();

// In-memory data store
let users = [];
let nextId = 1;

// Initialize with sample data
for (let i = 1; i <= 10; i++) {
  users.push({
    id: String(nextId++),
    name: `User ${i}`,
    email: `user${i}@example.com`,
    age: 20 + (i % 30),
    role: i % 3 === 0 ? 'admin' : i % 2 === 0 ? 'moderator' : 'user',
    createdAt: new Date(Date.now() - i * 86400000).toISOString()
  });
}

// Email validation function
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Authentication helper
export function getUserId(context) {
  if (context.user) {
    return context.user.id;
  }
  throw new Error('Not authenticated');
}

export const resolvers = {
  Query: {
    user: (parent, { id }, context) => {
      return users.find(u => u.id === id);
    },

    users: (parent, { page = 1, limit = 10, role, minAge, maxAge, search }, context) => {
      let filteredUsers = [...users];

      if (role) {
        filteredUsers = filteredUsers.filter(u => u.role === role);
      }

      if (minAge !== undefined && minAge !== null) {
        filteredUsers = filteredUsers.filter(u => u.age >= minAge);
      }

      if (maxAge !== undefined && maxAge !== null) {
        filteredUsers = filteredUsers.filter(u => u.age <= maxAge);
      }

      if (search) {
        const searchLower = search.toLowerCase();
        filteredUsers = filteredUsers.filter(u =>
          u.name.toLowerCase().includes(searchLower) ||
          u.email.toLowerCase().includes(searchLower)
        );
      }

      const total = filteredUsers.length;
      const totalPages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

      return {
        users: paginatedUsers,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    },

    me: (parent, args, context) => {
      if (!context.user) {
        throw new Error('Not authenticated');
      }
      return users.find(u => u.id === context.user.id);
    }
  },

  Mutation: {
    register: async (parent, { input }, context) => {
      const { name, email, password } = input;

      // Validate email format
      if (!isValidEmail(email)) {
        throw new Error('Invalid email format');
      }

      // Check if user exists
      if (users.find(u => u.email === email)) {
        throw new Error('User with this email already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = {
        id: String(nextId++),
        name,
        email,
        age: null,
        role: 'user',
        createdAt: new Date().toISOString(),
        password: hashedPassword
      };

      users.push(user);

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Publish subscription event
      pubsub.publish('USER_CREATED', { userCreated: user });

      return {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          age: user.age,
          role: user.role,
          createdAt: user.createdAt
        }
      };
    },

    login: async (parent, { input }, context) => {
      const { email, password } = input;

      // Validate email format
      if (!isValidEmail(email)) {
        throw new Error('Invalid email format');
      }

      // Find user
      const user = users.find(u => u.email === email);
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Verify password
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        throw new Error('Invalid email or password');
      }

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      return {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          age: user.age,
          role: user.role,
          createdAt: user.createdAt
        }
      };
    },

    createUser: (parent, { input }, context) => {
      // Require authentication
      if (!context.user) {
        throw new Error('Not authenticated');
      }

      const { name, email, age, role } = input;

      // Validate email format
      if (!isValidEmail(email)) {
        throw new Error('Invalid email format');
      }

      // Check if email exists
      if (users.find(u => u.email === email)) {
        throw new Error('User with this email already exists');
      }

      const user = {
        id: String(nextId++),
        name,
        email,
        age: age || null,
        role: role || 'user',
        createdAt: new Date().toISOString()
      };

      users.push(user);

      // Publish subscription event
      pubsub.publish('USER_CREATED', { userCreated: user });

      return user;
    },

    updateUser: (parent, { id, input }, context) => {
      // Require authentication
      if (!context.user) {
        throw new Error('Not authenticated');
      }

      const userIndex = users.findIndex(u => u.id === id);
      if (userIndex === -1) {
        throw new Error(`User with ID ${id} not found`);
      }

      const { name, email, age, role } = input;

      if (email) {
        // Validate email format
        if (!isValidEmail(email)) {
          throw new Error('Invalid email format');
        }

        // Check if email is taken
        const emailExists = users.find(u => u.email === email && u.id !== id);
        if (emailExists) {
          throw new Error('Email already exists');
        }
      }

      users[userIndex] = {
        ...users[userIndex],
        ...(name && { name }),
        ...(email && { email }),
        ...(age !== undefined && age !== null && { age }),
        ...(role && { role })
      };

      const updatedUser = users[userIndex];

      // Publish subscription event
      pubsub.publish('USER_UPDATED', { userUpdated: updatedUser });

      return updatedUser;
    },

    deleteUser: (parent, { id }, context) => {
      // Require authentication
      if (!context.user) {
        throw new Error('Not authenticated');
      }

      const userIndex = users.findIndex(u => u.id === id);
      if (userIndex === -1) {
        throw new Error(`User with ID ${id} not found`);
      }

      users.splice(userIndex, 1);

      // Publish subscription event
      pubsub.publish('USER_DELETED', { userDeleted: id });

      return true;
    }
  },

  Subscription: {
    userUpdated: {
      subscribe: () => pubsub.asyncIterator(['USER_UPDATED'])
    },
    userCreated: {
      subscribe: () => pubsub.asyncIterator(['USER_CREATED'])
    },
    userDeleted: {
      subscribe: () => pubsub.asyncIterator(['USER_DELETED'])
    }
  }
};

export { pubsub };

