import { gql } from 'graphql-tag';

export const typeDefs = gql`
  # User type
  type User {
    id: ID!
    name: String!
    email: String!
    age: Int
    role: UserRole!
    createdAt: String!
  }

  # User role enum
  enum UserRole {
    user
    moderator
    admin
  }

  # Pagination info
  type PaginationInfo {
    page: Int!
    limit: Int!
    total: Int!
    totalPages: Int!
  }

  # Users response with pagination
  type UsersResponse {
    users: [User!]!
    pagination: PaginationInfo!
  }

  # Query type
  type Query {
    # Get user by ID
    user(id: ID!): User
    
    # Get all users with filtering and pagination
    users(
      page: Int = 1
      limit: Int = 10
      role: UserRole
      minAge: Int
      maxAge: Int
      search: String
    ): UsersResponse!
    
    # Get current authenticated user
    me: User
  }

  # Input types
  input CreateUserInput {
    name: String!
    email: String! @email
    age: Int
    role: UserRole = user
  }

  input UpdateUserInput {
    name: String
    email: String @email
    age: Int
    role: UserRole
  }

  input RegisterInput {
    name: String!
    email: String! @email
    password: String!
  }

  input LoginInput {
    email: String! @email
    password: String!
  }

  # Auth response
  type AuthResponse {
    token: String!
    user: User!
  }

  # Mutation type
  type Mutation {
    # Authentication
    register(input: RegisterInput!): AuthResponse!
    login(input: LoginInput!): AuthResponse!
    
    # User CRUD
    createUser(input: CreateUserInput!): User!
    updateUser(id: ID!, input: UpdateUserInput!): User!
    deleteUser(id: ID!): Boolean!
  }

  # Subscription type
  type Subscription {
    # Subscribe to user updates
    userUpdated: User!
    
    # Subscribe to new users
    userCreated: User!
    
    # Subscribe to user deletions
    userDeleted: ID!
  }

  # Custom directive for email validation
  directive @email on INPUT_FIELD_DEFINITION | FIELD_DEFINITION
`;

