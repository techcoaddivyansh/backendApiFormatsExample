# Quick Start Guide

This guide will help you get all three API projects up and running quickly.

## Prerequisites

- Node.js 18+ installed
- npm or yarn

## Setup All Projects

### 1. REST API

```bash
cd rest-api
npm install
cp .env.example .env
# Edit .env and set JWT_SECRET
npm start
```

**Access:**
- API: http://localhost:3000
- Swagger UI: http://localhost:3000/api-docs

### 2. gRPC API

```bash
cd grpc-api
npm install
npm start
```

**In another terminal:**
```bash
cd grpc-api
npm run client  # Run example client
```

**Server:** `localhost:50051`

### 3. GraphQL API

```bash
cd graphql-api
npm install
# Create .env file with:
# PORT=4000
# JWT_SECRET=your-secret-key
# NODE_ENV=development
npm start
```

**Access:**
- GraphQL Playground: http://localhost:4000/graphql

## Testing

### REST API
1. Open Swagger UI: http://localhost:3000/api-docs
2. Click "Authorize" and enter a JWT token (get one from /api/auth/register or /api/auth/login)
3. Try out endpoints directly in the UI

### gRPC API
```bash
cd grpc-api
npm run client
```

### GraphQL API
1. Open GraphQL Playground: http://localhost:4000/graphql
2. Try queries, mutations, and subscriptions
3. Add Authorization header: `{"Authorization": "Bearer YOUR_TOKEN"}`

## Example Workflows

### REST API Workflow
1. Register: `POST /api/auth/register`
2. Login: `POST /api/auth/login` (get token)
3. Get users: `GET /api/users?page=1&limit=10` (with token)
4. Create user: `POST /api/users` (with token)

### GraphQL API Workflow
1. Register:
```graphql
mutation {
  register(input: {
    name: "John"
    email: "john@example.com"
    password: "pass123"
  }) {
    token
    user { id name email }
  }
}
```

2. Query users (add token to HTTP Headers):
```graphql
query {
  users(limit: 5) {
    users {
      id
      name
      email
    }
  }
}
```

3. Subscribe to updates:
```graphql
subscription {
  userCreated {
    id
    name
    email
  }
}
```

### gRPC API Workflow
The example client (`npm run client`) demonstrates:
- Unary RPC (Create, Get, List, Update, Delete)
- Server streaming
- Client streaming
- Bidirectional streaming

## Troubleshooting

### Port Already in Use
Change the port in:
- REST API: `.env` file or `src/server.js`
- gRPC API: `src/server.js` (default: 50051)
- GraphQL API: `.env` file (default: 4000)

### Module Not Found
Run `npm install` in the project directory.

### JWT Errors
Make sure `JWT_SECRET` is set in `.env` files.

## Next Steps

- Read individual project READMEs for detailed documentation
- Import Postman collection for REST API testing
- Run test scripts: `node test-examples.js` in each project
- Explore Swagger UI and GraphQL Playground

