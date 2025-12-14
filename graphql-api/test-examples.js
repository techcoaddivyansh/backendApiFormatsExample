/**
 * Example test script for GraphQL API
 * Run with: node test-examples.js
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
const GRAPHQL_ENDPOINT = `${BASE_URL}/graphql`;

let authToken = '';

async function graphqlRequest(query, variables = {}, token = null) {
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables
    })
  };

  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(GRAPHQL_ENDPOINT, options);
    const data = await response.json();
    return { status: response.status, data };
  } catch (error) {
    console.error('Request error:', error);
    throw error;
  }
}

async function testAuth() {
  console.log('\n=== Testing Authentication ===');
  
  // Register
  console.log('\n1. Registering new user...');
  const registerQuery = `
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
  `;
  
  const registerResponse = await graphqlRequest(registerQuery, {
    input: {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      password: 'password123'
    }
  });
  console.log('Register response:', JSON.stringify(registerResponse.data, null, 2));
  
  if (registerResponse.data.data?.register?.token) {
    authToken = registerResponse.data.data.register.token;
  }

  // Login
  console.log('\n2. Logging in...');
  const loginQuery = `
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
  `;
  
  const loginResponse = await graphqlRequest(loginQuery, {
    input: {
      email: registerResponse.data.data?.register?.user?.email || 'test@example.com',
      password: 'password123'
    }
  });
  console.log('Login response:', JSON.stringify(loginResponse.data, null, 2));
  
  if (loginResponse.data.data?.login?.token) {
    authToken = loginResponse.data.data.login.token;
  }

  // Get current user
  console.log('\n3. Getting current user...');
  const meQuery = `
    query Me {
      me {
        id
        name
        email
        role
      }
    }
  `;
  
  const meResponse = await graphqlRequest(meQuery, {}, authToken);
  console.log('Current user:', JSON.stringify(meResponse.data, null, 2));
}

async function testQueries() {
  console.log('\n=== Testing Queries ===');
  
  // Get all users
  console.log('\n1. Getting all users...');
  const usersQuery = `
    query GetUsers($page: Int, $limit: Int) {
      users(page: $page, limit: $limit) {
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
  `;
  
  const usersResponse = await graphqlRequest(usersQuery, {
    page: 1,
    limit: 5
  }, authToken);
  console.log('Users:', JSON.stringify(usersResponse.data, null, 2));

  // Get users with filters
  console.log('\n2. Getting users with filters...');
  const filteredQuery = `
    query GetFilteredUsers($role: UserRole, $minAge: Int) {
      users(role: $role, minAge: $minAge) {
        users {
          id
          name
          email
          role
        }
      }
    }
  `;
  
  const filteredResponse = await graphqlRequest(filteredQuery, {
    role: 'user',
    minAge: 25
  }, authToken);
  console.log('Filtered users:', JSON.stringify(filteredResponse.data, null, 2));

  // Get user by ID
  console.log('\n3. Getting user by ID...');
  const userQuery = `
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
  `;
  
  const userResponse = await graphqlRequest(userQuery, {
    id: '1'
  }, authToken);
  console.log('User by ID:', JSON.stringify(userResponse.data, null, 2));
}

async function testMutations() {
  console.log('\n=== Testing Mutations ===');
  
  // Create user
  console.log('\n1. Creating new user...');
  const createMutation = `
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
  `;
  
  const createResponse = await graphqlRequest(createMutation, {
    input: {
      name: 'New Test User',
      email: `newtest${Date.now()}@example.com`,
      age: 25,
      role: 'user'
    }
  }, authToken);
  console.log('Created user:', JSON.stringify(createResponse.data, null, 2));

  const newUserId = createResponse.data?.data?.createUser?.id;

  if (newUserId) {
    // Update user
    console.log('\n2. Updating user...');
    const updateMutation = `
      mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
        updateUser(id: $id, input: $input) {
          id
          name
          email
          age
          role
        }
      }
    `;
    
    const updateResponse = await graphqlRequest(updateMutation, {
      id: newUserId,
      input: {
        name: 'Updated Test User',
        age: 30,
        role: 'moderator'
      }
    }, authToken);
    console.log('Updated user:', JSON.stringify(updateResponse.data, null, 2));

    // Delete user
    console.log('\n3. Deleting user...');
    const deleteMutation = `
      mutation DeleteUser($id: ID!) {
        deleteUser(id: $id)
      }
    `;
    
    const deleteResponse = await graphqlRequest(deleteMutation, {
      id: newUserId
    }, authToken);
    console.log('Delete response:', JSON.stringify(deleteResponse.data, null, 2));
  }
}

async function testFragments() {
  console.log('\n=== Testing Fragments ===');
  
  const fragmentQuery = `
    fragment UserFields on User {
      id
      name
      email
      role
    }
    
    query GetUsersWithFragment {
      users(limit: 3) {
        users {
          ...UserFields
          age
        }
      }
    }
  `;
  
  const fragmentResponse = await graphqlRequest(fragmentQuery, {}, authToken);
  console.log('Users with fragment:', JSON.stringify(fragmentResponse.data, null, 2));
}

async function runTests() {
  try {
    await testAuth();
    await testQueries();
    await testMutations();
    await testFragments();
    console.log('\n✅ All tests completed!');
  } catch (error) {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  }
}

// Check if fetch is available (Node.js 18+)
if (typeof fetch === 'undefined') {
  console.error('This script requires Node.js 18+ with native fetch support');
  console.error('Or install node-fetch: npm install node-fetch');
  process.exit(1);
}

runTests();

