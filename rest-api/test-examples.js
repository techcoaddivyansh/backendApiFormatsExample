/**
 * Example test script for REST API
 * Run with: node test-examples.js
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

let authToken = '';

async function makeRequest(method, endpoint, body = null, token = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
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
  const registerResponse = await makeRequest('POST', '/api/auth/register', {
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: 'password123'
  });
  console.log('Register response:', registerResponse);
  
  if (registerResponse.data.token) {
    authToken = registerResponse.data.token;
  }

  // Login
  console.log('\n2. Logging in...');
  const loginResponse = await makeRequest('POST', '/api/auth/login', {
    email: registerResponse.data.user?.email || 'test@example.com',
    password: 'password123'
  });
  console.log('Login response:', loginResponse);
  
  if (loginResponse.data.token) {
    authToken = loginResponse.data.token;
  }

  // Get current user
  console.log('\n3. Getting current user...');
  const meResponse = await makeRequest('GET', '/api/auth/me', null, authToken);
  console.log('Current user:', meResponse);
}

async function testUsers() {
  console.log('\n=== Testing Users CRUD ===');
  
  // Get all users
  console.log('\n1. Getting all users...');
  const listResponse = await makeRequest('GET', '/api/users?page=1&limit=5', null, authToken);
  console.log('Users list:', listResponse);

  // Get users with filters
  console.log('\n2. Getting users with filters...');
  const filteredResponse = await makeRequest('GET', '/api/users?page=1&limit=5&role=user&minAge=25', null, authToken);
  console.log('Filtered users:', filteredResponse);

  // Get user by ID
  console.log('\n3. Getting user by ID...');
  const getUserResponse = await makeRequest('GET', '/api/users/1', null, authToken);
  console.log('User by ID:', getUserResponse);

  // Create user
  console.log('\n4. Creating new user...');
  const createResponse = await makeRequest('POST', '/api/users', {
    name: 'New Test User',
    email: `newtest${Date.now()}@example.com`,
    age: 25,
    role: 'user'
  }, authToken);
  console.log('Created user:', createResponse);

  const newUserId = createResponse.data?.id;

  if (newUserId) {
    // Update user (full)
    console.log('\n5. Updating user (full)...');
    const updateResponse = await makeRequest('PUT', `/api/users/${newUserId}`, {
      name: 'Updated Test User',
      email: `updated${Date.now()}@example.com`,
      age: 30,
      role: 'moderator'
    }, authToken);
    console.log('Updated user:', updateResponse);

    // Update user (partial)
    console.log('\n6. Updating user (partial)...');
    const patchResponse = await makeRequest('PATCH', `/api/users/${newUserId}`, {
      age: 35
    }, authToken);
    console.log('Patched user:', patchResponse);

    // Delete user
    console.log('\n7. Deleting user...');
    const deleteResponse = await makeRequest('DELETE', `/api/users/${newUserId}`, null, authToken);
    console.log('Delete response:', deleteResponse);
  }
}

async function runTests() {
  try {
    await testAuth();
    await testUsers();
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

