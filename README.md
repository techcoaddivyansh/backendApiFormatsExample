# API Communication Examples

This repository contains three comprehensive Node.js projects demonstrating different API communication patterns: REST, gRPC, and GraphQL. Each project includes full documentation, example implementations, and testing capabilities.

## Projects Overview

### 1. REST API with Swagger
**Location:** `rest-api/`

A complete REST API built with Express.js featuring:
- Swagger UI for interactive API documentation
- JWT-based authentication
- Full CRUD operations
- Pagination and filtering
- Input validation
- Error handling

**Tech Stack:** Express.js, Swagger, JWT, bcryptjs

### 2. gRPC API with Protocol Buffers
**Location:** `grpc-api/`

A gRPC service implementation featuring:
- Protocol Buffers for service definitions
- Unary RPC for standard operations
- Server streaming
- Client streaming
- Bidirectional streaming
- Example client scripts

**Tech Stack:** @grpc/grpc-js, Protocol Buffers

### 3. GraphQL API with Apollo Server
**Location:** `graphql-api/`

A GraphQL API built with Apollo Server featuring:
- GraphQL Playground for interactive testing
- JWT authentication
- Subscriptions for real-time updates
- Custom directives (@email)
- Fragments and nested queries
- Variables support

**Tech Stack:** Apollo Server, GraphQL, Fastify

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### REST API

```bash
cd rest-api
npm install
cp .env.example .env  # Edit .env with your configuration
npm start
```

Access Swagger UI at: http://localhost:3000/api-docs

### gRPC API

```bash
cd grpc-api
npm install
npm start
```

In another terminal:
```bash
npm run client  # Run example client
```

Server runs on: `localhost:50051`

### GraphQL API

```bash
cd graphql-api
npm install
# Create .env file with JWT_SECRET
npm start
```

Access GraphQL Playground at: http://localhost:4000/graphql

## Testing

### REST API Testing

1. **Swagger UI**: http://localhost:3000/api-docs
   - Interactive API testing
   - Try it out directly in the browser

2. **Postman Collection**: `rest-api/postman_collection.json`
   - Import into Postman
   - Set `base_url` variable to `http://localhost:3000`
   - Set `token` variable after login

3. **Test Script**: `rest-api/test-examples.js`
   ```bash
   cd rest-api
   node test-examples.js
   ```

### gRPC API Testing

1. **Example Client**: `grpc-api/src/client.js`
   ```bash
   cd grpc-api
   npm run client
   ```

2. **grpcui** (Optional):
   ```bash
   go install github.com/fullstorydev/grpcui/cmd/grpcui@latest
   grpcui -plaintext localhost:50051
   ```

### GraphQL API Testing

1. **GraphQL Playground**: http://localhost:4000/graphql
   - Interactive query builder
   - Schema explorer
   - Real-time subscriptions

2. **Test Script**: `graphql-api/test-examples.js`
   ```bash
   cd graphql-api
   node test-examples.js
   ```

## API Comparison

| Feature | REST API | gRPC API | GraphQL API |
|---------|----------|----------|-------------|
| **Protocol** | HTTP/JSON | HTTP/2 + Protobuf | HTTP/JSON |
| **Documentation** | Swagger UI | grpcui/Proto files | GraphQL Playground |
| **Authentication** | JWT | Not implemented | JWT |
| **Streaming** | No | Yes (3 types) | Yes (Subscriptions) |
| **Data Fetching** | Multiple requests | Single request | Single request |
| **Over-fetching** | Yes | No | No |
| **Under-fetching** | Yes | No | No |
| **Caching** | HTTP caching | Limited | Limited |
| **Type Safety** | Runtime validation | Compile-time | Schema-based |

## Example Requests

### REST API

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"pass123"}'

# Get users
curl -X GET http://localhost:3000/api/users?page=1&limit=10 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### gRPC

See `grpc-api/src/client.js` for complete examples of:
- Unary RPC
- Server streaming
- Client streaming
- Bidirectional streaming

### GraphQL

```graphql
# Query
query {
  users(page: 1, limit: 10) {
    users {
      id
      name
      email
    }
  }
}

# Mutation
mutation {
  createUser(input: {
    name: "John"
    email: "john@example.com"
    age: 30
  }) {
    id
    name
  }
}

# Subscription
subscription {
  userCreated {
    id
    name
    email
  }
}
```

## Project Structure

```
communication/
├── rest-api/
│   ├── src/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── server.js
│   ├── postman_collection.json
│   ├── test-examples.js
│   └── README.md
├── grpc-api/
│   ├── proto/
│   │   └── user.proto
│   ├── src/
│   │   ├── server.js
│   │   └── client.js
│   └── README.md
├── graphql-api/
│   ├── src/
│   │   ├── schema/
│   │   ├── middleware/
│   │   └── server.js
│   ├── test-examples.js
│   └── README.md
└── README.md
```

## Common Use Cases

### When to Use REST
- Simple CRUD operations
- Cacheable resources
- Stateless operations
- Wide client support
- Simple integration

### When to Use gRPC
- Microservices communication
- High performance requirements
- Streaming data
- Strong typing needed
- Polyglot environments

### When to Use GraphQL
- Complex data relationships
- Mobile apps (reduce bandwidth)
- Real-time updates needed
- Client-specific data requirements
- Single endpoint preference

## Security Notes

- All projects use in-memory storage for demonstration
- JWT secrets should be changed in production
- Implement proper database connections for production
- Add rate limiting and additional security measures
- Use HTTPS in production
- Implement proper error handling and logging

## Next Steps

For production deployment:

1. **Database Integration**
   - Replace in-memory storage with PostgreSQL/MongoDB
   - Implement connection pooling
   - Add migrations

2. **Security Enhancements**
   - Add rate limiting
   - Implement refresh tokens
   - Add CORS configuration
   - Use environment-specific secrets

3. **Monitoring & Logging**
   - Add structured logging (Winston, Pino)
   - Implement metrics collection
   - Set up error tracking (Sentry)

4. **Testing**
   - Add unit tests (Jest)
   - Add integration tests
   - Add E2E tests

5. **Documentation**
   - API versioning
   - Changelog maintenance
   - Deployment guides

## Contributing

Each project is self-contained with its own README. Refer to individual project READMEs for specific setup and usage instructions.

## License

MIT

## Resources

- [REST API Best Practices](https://restfulapi.net/)
- [gRPC Documentation](https://grpc.io/docs/)
- [GraphQL Documentation](https://graphql.org/learn/)
- [Apollo Server Guide](https://www.apollographql.com/docs/apollo-server/)

