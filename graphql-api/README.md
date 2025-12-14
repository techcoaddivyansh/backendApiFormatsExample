# GraphQL API Example with Apollo Server

A comprehensive GraphQL API built with Node.js and Apollo Server, featuring subscriptions, custom directives, JWT authentication, nested queries, fragments, and real-time updates.

## Features

- ✅ **GraphQL** with Apollo Server
- ✅ **GraphQL Playground** for interactive query testing
- ✅ **JWT Authentication** with secure token-based auth
- ✅ **Subscriptions** for real-time updates
- ✅ **Custom Directives** (@email for email validation)
- ✅ **Nested Queries** and efficient data fetching
- ✅ **Fragments** support
- ✅ **Variables** in queries and mutations
- ✅ **Error Handling** with proper error formatting
- ✅ **Input Validation** with custom directives

## Prerequisites

- Node.js 18+
- npm or yarn

## Installation

1. Navigate to the project:
```bash
cd graphql-api
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```env
PORT=4000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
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

The server will start on `http://localhost:4000`

## GraphQL Playground

Once the server is running, access the GraphQL Playground at:
- **GraphQL Playground**: http://localhost:4000/graphql

## GraphQL Schema

### Types

#### User
```graphql
type User {
  id: ID!
  name: String!
  email: String!
  age: Int
  role: UserRole!
  createdAt: String!
}

enum UserRole {
  user
  moderator
  admin
}
```

### Queries

#### Get User by ID
```graphql
query GetUser($id: ID!) {
  user(id: $id) {
    id
    name
    email
    age
    role
    createdAt
  }
}
```

Variables:
```json
{
  "id": "1"
}
```

#### Get All Users (with filtering and pagination)
```graphql
query GetUsers(
  $page: Int
  $limit: Int
  $role: UserRole
  $minAge: Int
  $maxAge: Int
  $search: String
) {
  users(
    page: $page
    limit: $limit
    role: $role
    minAge: $minAge
    maxAge: $maxAge
    search: $search
  ) {
    users {
      id
      name
      email
      age
      role
    }
    pagination {
      page
      limit
      total
      totalPages
    }
  }
}
```

#### Get Current User
```graphql
query Me {
  me {
    id
    name
    email
    role
  }
}
```

### Mutations

#### Register
```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    token
    user {
      id
      name
      email
    }
  }
}
```

Variables:
```json
{
  "input": {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
}
```

#### Login
```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    token
    user {
      id
      name
      email
    }
  }
}
```

#### Create User
```graphql
mutation CreateUser($input: CreateUserInput!) {
  createUser(input: $input) {
    id
    name
    email
    age
    role
    createdAt
  }
}
```

Variables:
```json
{
  "input": {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "age": 28,
    "role": "user"
  }
}
```

#### Update User
```graphql
mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
  updateUser(id: $id, input: $input) {
    id
    name
    email
    age
    role
  }
}
```

#### Delete User
```graphql
mutation DeleteUser($id: ID!) {
  deleteUser(id: $id)
}
```

### Subscriptions

#### Subscribe to User Updates
```graphql
subscription UserUpdated {
  userUpdated {
    id
    name
    email
    role
  }
}
```

#### Subscribe to New Users
```graphql
subscription UserCreated {
  userCreated {
    id
    name
    email
    role
    createdAt
  }
}
```

#### Subscribe to User Deletions
```graphql
subscription UserDeleted {
  userDeleted
}
```

## Advanced Features

### Fragments

Use fragments to reduce query duplication:

```graphql
fragment UserFields on User {
  id
  name
  email
  age
  role
  createdAt
}

query GetUsers {
  users {
    users {
      ...UserFields
    }
  }
}
```

### Nested Queries

GraphQL allows you to fetch related data efficiently:

```graphql
query GetUsersWithDetails {
  users(limit: 5) {
    users {
      id
      name
      email
      role
    }
    pagination {
      total
      totalPages
    }
  }
}
```

### Custom Directives

The `@email` directive validates email format:

```graphql
mutation CreateUser($input: CreateUserInput!) {
  createUser(input: $input) {
    email @email
  }
}
```

## Example Usage

### 1. Register a new user
```graphql
mutation {
  register(input: {
    name: "John Doe"
    email: "john@example.com"
    password: "password123"
  }) {
    token
    user {
      id
      name
      email
    }
  }
}
```

### 2. Login
```graphql
mutation {
  login(input: {
    email: "john@example.com"
    password: "password123"
  }) {
    token
    user {
      id
      name
    }
  }
}
```

### 3. Query users with authentication
In the GraphQL Playground, add the token to HTTP Headers:
```json
{
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

Then run:
```graphql
query {
  users(page: 1, limit: 10, role: user) {
    users {
      id
      name
      email
      role
    }
    pagination {
      total
      totalPages
    }
  }
}
```

### 4. Subscribe to real-time updates
```graphql
subscription {
  userCreated {
    id
    name
    email
    role
  }
}
```

## Authentication

All mutations (except register/login) and the `me` query require authentication.

Add the JWT token to your requests:

**HTTP Headers in GraphQL Playground:**
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

**Using curl:**
```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "query": "query { me { id name email } }"
  }'
```

## Error Handling

GraphQL returns errors in a standardized format:

```json
{
  "errors": [
    {
      "message": "Not authenticated",
      "code": "UNAUTHENTICATED",
      "extensions": {
        "code": "UNAUTHENTICATED"
      }
    }
  ],
  "data": null
}
```

## Subscriptions

Subscriptions use WebSocket connections for real-time updates. In GraphQL Playground:

1. Open the subscription tab
2. Enter your subscription query
3. The connection will stay open and receive updates

Example: Create a user in one tab while subscribed in another to see real-time updates.

## Project Structure

```
graphql-api/
├── src/
│   ├── schema/
│   │   ├── typeDefs.js      # GraphQL schema definitions
│   │   └── resolvers.js      # Resolver implementations
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   └── server.js             # Apollo Server setup
├── .env.example
├── package.json
└── README.md
```

## Custom Directives

The `@email` directive validates email format in the schema:

```graphql
input CreateUserInput {
  email: String! @email
}
```

This directive is automatically applied during schema execution.

## Next Steps

For production use, consider:
- Add rate limiting
- Implement refresh tokens
- Add email verification
- Set up proper logging (Winston, Pino)
- Add unit and integration tests
- Implement caching
- Add data loaders for N+1 query optimization
- Use a database instead of in-memory storage
- Add API versioning
- Implement field-level permissions

## Resources

- [GraphQL Documentation](https://graphql.org/learn/)
- [Apollo Server Documentation](https://www.apollographql.com/docs/apollo-server/)
- [GraphQL Subscriptions](https://www.apollographql.com/docs/apollo-server/data/subscriptions/)

## License

MIT

