import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load the protobuf
const PROTO_PATH = path.join(__dirname, '../proto/user.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const userProto = grpc.loadPackageDefinition(packageDefinition).user;

// In-memory data store
let users = [];
let nextId = 1;

// Initialize with sample data
for (let i = 1; i <= 10; i++) {
  users.push({
    id: nextId++,
    name: `User ${i}`,
    email: `user${i}@example.com`,
    age: 20 + (i % 30),
    role: i % 3 === 0 ? 'admin' : i % 2 === 0 ? 'moderator' : 'user',
    createdAt: new Date().toISOString()
  });
}

// Implement the service methods
const server = new grpc.Server();

server.addService(userProto.UserService.service, {
  // Unary RPC - Create User
  CreateUser: (call, callback) => {
    try {
      const { name, email, age, role } = call.request;

      if (!name || !email) {
        return callback({
          code: grpc.status.INVALID_ARGUMENT,
          message: 'Name and email are required'
        });
      }

      // Check if email exists
      if (users.find(u => u.email === email)) {
        return callback({
          code: grpc.status.ALREADY_EXISTS,
          message: 'User with this email already exists'
        });
      }

      const user = {
        id: nextId++,
        name,
        email,
        age: age || 0,
        role: role || 'user',
        createdAt: new Date().toISOString()
      };

      users.push(user);

      callback(null, user);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message
      });
    }
  },

  // Unary RPC - Get User
  GetUser: (call, callback) => {
    try {
      const { id } = call.request;
      const user = users.find(u => u.id === id);

      if (!user) {
        return callback({
          code: grpc.status.NOT_FOUND,
          message: `User with ID ${id} not found`
        });
      }

      callback(null, user);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message
      });
    }
  },

  // Unary RPC - Update User
  UpdateUser: (call, callback) => {
    try {
      const { id, name, email, age, role } = call.request;
      const userIndex = users.findIndex(u => u.id === id);

      if (userIndex === -1) {
        return callback({
          code: grpc.status.NOT_FOUND,
          message: `User with ID ${id} not found`
        });
      }

      if (email) {
        const emailExists = users.find(u => u.email === email && u.id !== id);
        if (emailExists) {
          return callback({
            code: grpc.status.ALREADY_EXISTS,
            message: 'Email already exists'
          });
        }
      }

      users[userIndex] = {
        ...users[userIndex],
        ...(name && { name }),
        ...(email && { email }),
        ...(age !== undefined && age !== null && { age }),
        ...(role && { role })
      };

      callback(null, users[userIndex]);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message
      });
    }
  },

  // Unary RPC - Delete User
  DeleteUser: (call, callback) => {
    try {
      const { id } = call.request;
      const userIndex = users.findIndex(u => u.id === id);

      if (userIndex === -1) {
        return callback({
          code: grpc.status.NOT_FOUND,
          message: `User with ID ${id} not found`
        });
      }

      users.splice(userIndex, 1);

      callback(null, {
        success: true,
        message: `User with ID ${id} deleted successfully`
      });
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message
      });
    }
  },

  // Unary RPC - List Users
  ListUsers: (call, callback) => {
    try {
      const { page, limit, role, min_age, max_age } = call.request;
      const pageNum = page || 1;
      const limitNum = limit || 10;

      let filteredUsers = [...users];

      if (role) {
        filteredUsers = filteredUsers.filter(u => u.role === role);
      }

      if (min_age !== undefined && min_age !== null) {
        filteredUsers = filteredUsers.filter(u => u.age >= min_age);
      }

      if (max_age !== undefined && max_age !== null) {
        filteredUsers = filteredUsers.filter(u => u.age <= max_age);
      }

      const total = filteredUsers.length;
      const totalPages = Math.ceil(total / limitNum);
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

      callback(null, {
        users: paginatedUsers,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages
        }
      });
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message
      });
    }
  },

  // Server Streaming - Stream Users by Role
  StreamUsersByRole: (call) => {
    try {
      const { role } = call.request;
      const filteredUsers = users.filter(u => u.role === role);

      console.log(`Streaming ${filteredUsers.length} users with role: ${role}`);

      filteredUsers.forEach((user, index) => {
        setTimeout(() => {
          call.write(user);
        }, index * 100); // Simulate streaming delay
      });

      call.end();
    } catch (error) {
      call.emit('error', {
        code: grpc.status.INTERNAL,
        message: error.message
      });
    }
  },

  // Client Streaming - Create Multiple Users
  CreateUsers: (call, callback) => {
    try {
      const createdUsers = [];
      let requestCount = 0;

      call.on('data', (request) => {
        requestCount++;
        const { name, email, age, role } = request;

        if (!name || !email) {
          console.warn(`Skipping invalid request: ${JSON.stringify(request)}`);
          return;
        }

        // Check if email exists
        if (users.find(u => u.email === email)) {
          console.warn(`Skipping duplicate email: ${email}`);
          return;
        }

        const user = {
          id: nextId++,
          name,
          email,
          age: age || 0,
          role: role || 'user',
          createdAt: new Date().toISOString()
        };

        users.push(user);
        createdUsers.push(user);
      });

      call.on('end', () => {
        console.log(`Received ${requestCount} requests, created ${createdUsers.length} users`);
        callback(null, {
          createdCount: createdUsers.length,
          users: createdUsers
        });
      });

      call.on('error', (error) => {
        console.error('Client stream error:', error);
        callback({
          code: grpc.status.INTERNAL,
          message: error.message
        });
      });
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message
      });
    }
  },

  // Bidirectional Streaming - Stream User Updates
  StreamUserUpdates: (call) => {
    console.log('Bidirectional streaming started');

    call.on('data', (request) => {
      const { id, action, updateData } = request;

      try {
        switch (action) {
          case 'create':
            if (updateData) {
              const { name, email, age, role } = updateData;
              const user = {
                id: nextId++,
                name,
                email,
                age: age || 0,
                role: role || 'user',
                createdAt: new Date().toISOString()
              };
              users.push(user);
              call.write(user);
            }
            break;

          case 'update':
            if (id) {
              const userIndex = users.findIndex(u => u.id === id);
              if (userIndex !== -1 && updateData) {
                const { name, email, age, role } = updateData;
                users[userIndex] = {
                  ...users[userIndex],
                  ...(name && { name }),
                  ...(email && { email }),
                  ...(age !== undefined && { age }),
                  ...(role && { role })
                };
                call.write(users[userIndex]);
              }
            }
            break;

          case 'delete':
            if (id) {
              const userIndex = users.findIndex(u => u.id === id);
              if (userIndex !== -1) {
                const deletedUser = users[userIndex];
                users.splice(userIndex, 1);
                call.write({
                  ...deletedUser,
                  id: -id // Mark as deleted
                });
              }
            }
            break;

          default:
            console.warn(`Unknown action: ${action}`);
        }
      } catch (error) {
        call.emit('error', {
          code: grpc.status.INTERNAL,
          message: error.message
        });
      }
    });

    call.on('end', () => {
      console.log('Bidirectional streaming ended');
      call.end();
    });

    call.on('error', (error) => {
      console.error('Stream error:', error);
    });
  }
});

const PORT = process.env.PORT || 50051;
const HOST = process.env.HOST || '0.0.0.0';

server.bindAsync(
  `${HOST}:${PORT}`,
  grpc.ServerCredentials.createInsecure(),
  (error, port) => {
    if (error) {
      console.error('Failed to start server:', error);
      return;
    }

    server.start();
    console.log(`🚀 gRPC Server running on ${HOST}:${PORT}`);
    console.log(`📡 Server ready to accept connections`);
  }
);

