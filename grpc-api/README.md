# gRPC API Example with Protocol Buffers

A comprehensive gRPC API built with Node.js, featuring Protocol Buffers, unary and streaming RPCs, error handling, and example client scripts.

## Features

- ✅ **gRPC** with @grpc/grpc-js
- ✅ **Protocol Buffers** for service definitions
- ✅ **Unary RPC** for standard request-response operations
- ✅ **Server Streaming** for server-to-client data streams
- ✅ **Client Streaming** for client-to-server data streams
- ✅ **Bidirectional Streaming** for real-time communication
- ✅ **Error Handling** with proper gRPC status codes
- ✅ **Example Client Scripts** demonstrating all RPC types

## Prerequisites

- Node.js 18+
- npm or yarn

## Installation

1. Navigate to the project:
```bash
cd grpc-api
```

2. Install dependencies:
```bash
npm install
```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `localhost:50051` by default.

## Running the Client Examples

Once the server is running, execute the example client:

```bash
npm run client
```

This will run all example RPC calls demonstrating:
- Unary RPC (Create, Get, List, Update, Delete)
- Server Streaming
- Client Streaming
- Bidirectional Streaming

## gRPC Service Methods

### Unary RPC Methods

#### CreateUser
Creates a new user.

**Request:**
```protobuf
message CreateUserRequest {
  string name = 1;
  string email = 2;
  int32 age = 3;
  string role = 4;
}
```

**Response:**
```protobuf
message UserResponse {
  int32 id = 1;
  string name = 2;
  string email = 3;
  int32 age = 4;
  string role = 5;
  string created_at = 6;
}
```

#### GetUser
Retrieves a user by ID.

**Request:**
```protobuf
message GetUserRequest {
  int32 id = 1;
}
```

#### UpdateUser
Updates an existing user.

**Request:**
```protobuf
message UpdateUserRequest {
  int32 id = 1;
  string name = 2;
  optional string email = 3;
  optional int32 age = 4;
  optional string role = 5;
}
```

#### DeleteUser
Deletes a user by ID.

**Request:**
```protobuf
message DeleteUserRequest {
  int32 id = 1;
}
```

**Response:**
```protobuf
message DeleteUserResponse {
  bool success = 1;
  string message = 2;
}
```

#### ListUsers
Lists users with pagination and filtering.

**Request:**
```protobuf
message ListUsersRequest {
  int32 page = 1;
  int32 limit = 2;
  optional string role = 3;
  optional int32 min_age = 4;
  optional int32 max_age = 5;
}
```

**Response:**
```protobuf
message ListUsersResponse {
  repeated UserResponse users = 1;
  PaginationInfo pagination = 2;
}
```

### Streaming RPC Methods

#### StreamUsersByRole (Server Streaming)
Streams users filtered by role from server to client.

**Request:**
```protobuf
message StreamUsersByRoleRequest {
  string role = 1;
}
```

**Response:** Stream of `UserResponse`

#### CreateUsers (Client Streaming)
Accepts a stream of user creation requests and returns a summary.

**Request:** Stream of `CreateUserRequest`

**Response:**
```protobuf
message CreateUsersResponse {
  int32 created_count = 1;
  repeated UserResponse users = 2;
}
```

#### StreamUserUpdates (Bidirectional Streaming)
Bidirectional stream for real-time user updates (create, update, delete).

**Request:** Stream of `UserUpdateRequest`
```protobuf
message UserUpdateRequest {
  int32 id = 1;
  string action = 2; // "update", "delete", "create"
  optional UpdateUserRequest update_data = 3;
}
```

**Response:** Stream of `UserResponse`

## Example Usage

### Using the Client Script

The included client script (`src/client.js`) demonstrates all RPC types:

```bash
npm run client
```

### Programmatic Usage

```javascript
import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';

// Load proto and create client (see src/client.js for full example)
const client = new userProto.UserService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// Unary RPC
client.CreateUser({
  name: 'John Doe',
  email: 'john@example.com',
  age: 30,
  role: 'user'
}, (error, response) => {
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('User created:', response);
  }
});

// Server Streaming
const call = client.StreamUsersByRole({ role: 'admin' });
call.on('data', (user) => {
  console.log('Received:', user);
});
call.on('end', () => {
  console.log('Stream ended');
});
```

## gRPC Status Codes

The service uses proper gRPC status codes:

- `OK` - Success
- `INVALID_ARGUMENT` - Invalid request parameters
- `NOT_FOUND` - Resource not found
- `ALREADY_EXISTS` - Resource already exists
- `INTERNAL` - Internal server error

## Using grpcui for Interactive Testing

[grpcui](https://github.com/fullstorydev/grpcui) provides a web UI for testing gRPC services.

1. Install grpcui:
```bash
go install github.com/fullstorydev/grpcui/cmd/grpcui@latest
```

2. Start your gRPC server

3. Run grpcui:
```bash
grpcui -plaintext localhost:50051
```

4. Open the web UI (usually at http://localhost:8080)

## Project Structure

```
grpc-api/
├── proto/
│   └── user.proto          # Protocol Buffer definitions
├── src/
│   ├── server.js           # gRPC server implementation
│   └── client.js           # Example client with all RPC types
├── package.json
└── README.md
```

## Protocol Buffer File

The `proto/user.proto` file defines:
- Service interface (`UserService`)
- Request/Response message types
- RPC method signatures

## Error Handling

All methods include proper error handling with gRPC status codes:

```javascript
callback({
  code: grpc.status.NOT_FOUND,
  message: 'User not found'
});
```

## Streaming Examples

### Server Streaming
The server streams users one by one with a delay to demonstrate streaming:

```javascript
filteredUsers.forEach((user, index) => {
  setTimeout(() => {
    call.write(user);
  }, index * 100);
});
```

### Client Streaming
The client sends multiple requests, and the server processes them:

```javascript
const call = client.CreateUsers((error, response) => {
  // Handle final response
});

// Send multiple requests
call.write(user1);
call.write(user2);
call.end();
```

### Bidirectional Streaming
Both client and server can send messages:

```javascript
const call = client.StreamUserUpdates();

call.on('data', (user) => {
  // Handle incoming updates
});

// Send updates
call.write({ action: 'create', updateData: {...} });
```

## Next Steps

For production use, consider:
- Add authentication/authorization
- Implement TLS/SSL for secure connections
- Add request validation
- Implement proper logging
- Add metrics and monitoring
- Use a database instead of in-memory storage
- Add unit and integration tests
- Implement connection pooling
- Add rate limiting

## Resources

- [gRPC Documentation](https://grpc.io/docs/)
- [Protocol Buffers Guide](https://developers.google.com/protocol-buffers)
- [Node.js gRPC Tutorial](https://grpc.io/docs/languages/node/)

## License

MIT

