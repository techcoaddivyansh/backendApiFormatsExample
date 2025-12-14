import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import path from 'path';
import { fileURLToPath } from 'url';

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

const SERVER_URL = process.env.SERVER_URL || 'localhost:50051';
const client = new userProto.UserService(
  SERVER_URL,
  grpc.credentials.createInsecure()
);

// Example 1: Unary RPC - Create User
async function createUser() {
  console.log('\n=== Example 1: Create User (Unary RPC) ===');
  
  return new Promise((resolve, reject) => {
    client.CreateUser({
      name: 'John Doe',
      email: 'john.doe@example.com',
      age: 30,
      role: 'user'
    }, (error, response) => {
      if (error) {
        console.error('Error:', error.message);
        reject(error);
      } else {
        console.log('Created user:', response);
        resolve(response);
      }
    });
  });
}

// Example 2: Unary RPC - Get User
async function getUser(id) {
  console.log(`\n=== Example 2: Get User ${id} (Unary RPC) ===`);
  
  return new Promise((resolve, reject) => {
    client.GetUser({ id }, (error, response) => {
      if (error) {
        console.error('Error:', error.message);
        reject(error);
      } else {
        console.log('User:', response);
        resolve(response);
      }
    });
  });
}

// Example 3: Unary RPC - List Users
async function listUsers() {
  console.log('\n=== Example 3: List Users (Unary RPC) ===');
  
  return new Promise((resolve, reject) => {
    client.ListUsers({
      page: 1,
      limit: 5,
      role: 'user'
    }, (error, response) => {
      if (error) {
        console.error('Error:', error.message);
        reject(error);
      } else {
        console.log('Users:', response.users);
        console.log('Pagination:', response.pagination);
        resolve(response);
      }
    });
  });
}

// Example 4: Server Streaming - Stream Users by Role
async function streamUsersByRole() {
  console.log('\n=== Example 4: Stream Users by Role (Server Streaming) ===');
  
  return new Promise((resolve, reject) => {
    const call = client.StreamUsersByRole({ role: 'admin' });
    const users = [];

    call.on('data', (user) => {
      console.log('Received user:', user);
      users.push(user);
    });

    call.on('end', () => {
      console.log(`Stream ended. Received ${users.length} users.`);
      resolve(users);
    });

    call.on('error', (error) => {
      console.error('Stream error:', error.message);
      reject(error);
    });
  });
}

// Example 5: Client Streaming - Create Multiple Users
async function createMultipleUsers() {
  console.log('\n=== Example 5: Create Multiple Users (Client Streaming) ===');
  
  return new Promise((resolve, reject) => {
    const call = client.CreateUsers((error, response) => {
      if (error) {
        console.error('Error:', error.message);
        reject(error);
      } else {
        console.log(`Created ${response.createdCount} users:`);
        response.users.forEach(user => {
          console.log(`  - ${user.name} (${user.email})`);
        });
        resolve(response);
      }
    });

    // Send multiple user creation requests
    const usersToCreate = [
      { name: 'Alice Smith', email: 'alice@example.com', age: 25, role: 'user' },
      { name: 'Bob Johnson', email: 'bob@example.com', age: 32, role: 'moderator' },
      { name: 'Charlie Brown', email: 'charlie@example.com', age: 28, role: 'user' }
    ];

    usersToCreate.forEach((user, index) => {
      setTimeout(() => {
        console.log(`Sending user ${index + 1}: ${user.name}`);
        call.write(user);
      }, index * 200);
    });

    setTimeout(() => {
      call.end();
    }, usersToCreate.length * 200 + 100);
  });
}

// Example 6: Bidirectional Streaming - Stream User Updates
async function streamUserUpdates() {
  console.log('\n=== Example 6: Stream User Updates (Bidirectional Streaming) ===');
  
  return new Promise((resolve, reject) => {
    const call = client.StreamUserUpdates();
    const updates = [];

    call.on('data', (user) => {
      console.log('Received update:', user);
      updates.push(user);
    });

    call.on('end', () => {
      console.log(`Stream ended. Received ${updates.length} updates.`);
      resolve(updates);
    });

    call.on('error', (error) => {
      console.error('Stream error:', error.message);
      reject(error);
    });

    // Send some update requests
    setTimeout(() => {
      console.log('Sending create request...');
      call.write({
        action: 'create',
        updateData: {
          name: 'New User',
          email: 'newuser@example.com',
          age: 22,
          role: 'user'
        }
      });
    }, 500);

    setTimeout(() => {
      console.log('Sending update request...');
      call.write({
        id: 1,
        action: 'update',
        updateData: {
          name: 'Updated User 1',
          age: 35
        }
      });
    }, 1000);

    setTimeout(() => {
      console.log('Ending stream...');
      call.end();
    }, 2000);
  });
}

// Run all examples
async function runExamples() {
  try {
    await createUser();
    await getUser(1);
    await listUsers();
    await streamUsersByRole();
    await createMultipleUsers();
    await streamUserUpdates();
    
    console.log('\n✅ All examples completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Example failed:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runExamples();
}

export { createUser, getUser, listUsers, streamUsersByRole, createMultipleUsers, streamUserUpdates };

