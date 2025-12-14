# REST API Example with Swagger

A comprehensive REST API built with Node.js and Express, featuring Swagger documentation, JWT authentication, CRUD operations, pagination, filtering, and error handling.

## Features

- ✅ **RESTful API** with Express.js
- ✅ **Swagger UI** for interactive API documentation
- ✅ **JWT Authentication** with secure token-based auth
- ✅ **CRUD Operations** for User resource
- ✅ **Pagination** and filtering support
- ✅ **Input Validation** using express-validator
- ✅ **Error Handling** with proper HTTP status codes
- ✅ **Security** with Helmet and CORS
- ✅ **Request Logging** with Morgan

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

1. Clone the repository and navigate to the project:
```bash
cd rest-api
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
```env
PORT=3000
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

The server will start on `http://localhost:3000`

## API Documentation

Once the server is running, access the Swagger UI at:
- **Swagger UI**: http://localhost:3000/api-docs

## API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Users

#### Get All Users (with pagination and filtering)
```http
GET /api/users?page=1&limit=10&role=admin&minAge=25&search=john
Authorization: Bearer <token>
```

Query Parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `role` - Filter by role (user, moderator, admin)
- `minAge` - Minimum age filter
- `maxAge` - Maximum age filter
- `search` - Search in name and email

#### Get User by ID
```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Create User
```http
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "age": 28,
  "role": "user"
}
```

#### Update User (Full)
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane.smith@example.com",
  "age": 29,
  "role": "moderator"
}
```

#### Update User (Partial)
```http
PATCH /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "age": 30
}
```

#### Delete User
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

## Example Usage

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Get users with filtering
```bash
curl -X GET "http://localhost:3000/api/users?page=1&limit=5&role=admin" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 4. Create a user
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "age": 28,
    "role": "user"
  }'
```

## Testing with Swagger UI

1. Start the server
2. Navigate to http://localhost:3000/api-docs
3. Click "Authorize" button and enter your JWT token
4. Try out the endpoints directly from the Swagger UI

## Error Responses

The API returns standardized error responses:

```json
{
  "error": "Error Type",
  "message": "Human-readable error message"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `404` - Not Found
- `500` - Internal Server Error

## Project Structure

```
rest-api/
├── src/
│   ├── middleware/
│   │   ├── auth.js          # JWT authentication middleware
│   │   ├── errorHandler.js  # Global error handler
│   │   └── requestLogger.js # Request logging middleware
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   └── users.js         # User CRUD routes
│   └── server.js            # Express app setup
├── .env.example             # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Security Features

- **Helmet.js** - Sets various HTTP headers for security
- **CORS** - Cross-Origin Resource Sharing configuration
- **JWT** - Secure token-based authentication
- **Password Hashing** - bcryptjs for password security
- **Input Validation** - express-validator for request validation

## Next Steps

For production use, consider:
- Replace in-memory storage with a database (PostgreSQL, MongoDB, etc.)
- Add rate limiting
- Implement refresh tokens
- Add email verification
- Set up proper logging (Winston, Pino)
- Add unit and integration tests
- Implement caching (Redis)
- Add API versioning

## License

MIT

