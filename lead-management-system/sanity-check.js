const axios = require('axios');

// Configuration
const API_BASE_URL = process.env.API_URL || 'http://localhost:3000/api';
const TEST_USER = {
  email: `test-${Date.now()}@example.com`,
  password: 'testpass123',
  firstName: 'Test',
  lastName: 'User'
};

const TEST_LEAD = {
  firstName: 'Test',
  lastName: 'Lead',
  email: `test-lead-${Date.now()}@example.com`,
  phone: '+1-555-0199',
  company: 'Test Company',
  city: 'Test City',
  state: 'TS',
  source: 'website',
  status: 'new',
  score: 75,
  leadValue: 5000.00,
  isQualified: true
};

let authCookies = '';
let testLeadId = null;

// Helper function to make requests with cookies
const makeRequest = async (method, url, data = null) => {
  const config = {
    method,
    url: `${API_BASE_URL}${url}`,
    headers: {
      'Content-Type': 'application/json',
    },
    validateStatus: () => true, // Don't throw on any status code
  };

  if (authCookies) {
    config.headers.Cookie = authCookies;
  }

  if (data) {
    config.data = data;
  }

  const response = await axios(config);
  
  // Store cookies from response
  if (response.headers['set-cookie']) {
    authCookies = response.headers['set-cookie'].join('; ');
  }

  return response;
};

// Test functions
const test = (description, condition, actualValue = null) => {
  const status = condition ? '✅ PASS' : '❌ FAIL';
  const extra = actualValue ? ` (got: ${JSON.stringify(actualValue)})` : '';
  console.log(`${status} ${description}${extra}`);
  return condition;
};

const testHeader = (title) => {
  console.log(`\\n=== ${title} ===`);
};

async function runSanityChecks() {
  console.log('🚀 Starting Lead Management System Sanity Checks');
  console.log(`📍 API Base URL: ${API_BASE_URL}`);
  
  let allTestsPassed = true;

  try {
    // 1. Health check
    testHeader('Health Check');
    const healthResponse = await makeRequest('GET', '/health');
    allTestsPassed &= test('Health endpoint responds with 200', healthResponse.status === 200, healthResponse.status);

    // 2. Register new user (should return 201)
    testHeader('User Registration');
    const registerResponse = await makeRequest('POST', '/auth/register', TEST_USER);
    allTestsPassed &= test('User registration returns 201', registerResponse.status === 201, registerResponse.status);
    allTestsPassed &= test('Registration response has id and email', 
      registerResponse.data?.id && registerResponse.data?.email === TEST_USER.email,
      { id: registerResponse.data?.id, email: registerResponse.data?.email }
    );

    // 3. Login (should return 200 and set cookie)
    testHeader('User Authentication');
    const loginResponse = await makeRequest('POST', '/auth/login', {
      email: TEST_USER.email,
      password: TEST_USER.password
    });
    allTestsPassed &= test('Login returns 200', loginResponse.status === 200, loginResponse.status);
    allTestsPassed &= test('Login sets authentication cookie', !!authCookies, authCookies ? 'Cookie set' : 'No cookie');

    // 4. Access protected endpoint without auth (should return 401)
    testHeader('Authorization Tests');
    const noAuthResponse = await makeRequest('GET', '/leads');
    // Clear cookies temporarily
    const tempCookies = authCookies;
    authCookies = '';
    const unauthResponse = await makeRequest('GET', '/leads');
    authCookies = tempCookies; // Restore cookies
    allTestsPassed &= test('Unauthenticated request returns 401', unauthResponse.status === 401, unauthResponse.status);

    // 5. Get current user info
    const meResponse = await makeRequest('GET', '/auth/me');
    allTestsPassed &= test('GET /auth/me returns 200', meResponse.status === 200, meResponse.status);
    allTestsPassed &= test('User info contains correct email', 
      meResponse.data?.user?.email === TEST_USER.email,
      meResponse.data?.user?.email
    );

    // 6. Create a lead (should return 201)
    testHeader('Lead Management - Create');
    const createLeadResponse = await makeRequest('POST', '/leads', TEST_LEAD);
    allTestsPassed &= test('Create lead returns 201', createLeadResponse.status === 201, createLeadResponse.status);
    allTestsPassed &= test('Created lead has correct email', 
      createLeadResponse.data?.email === TEST_LEAD.email,
      createLeadResponse.data?.email
    );
    
    if (createLeadResponse.data?.id) {
      testLeadId = createLeadResponse.data.id;
    }

    // 7. List leads with pagination (should return proper format)
    testHeader('Lead Management - List with Pagination');
    const listResponse = await makeRequest('GET', '/leads?page=1&limit=5');
    allTestsPassed &= test('List leads returns 200', listResponse.status === 200, listResponse.status);
    
    const listData = listResponse.data;
    allTestsPassed &= test('Response has required pagination fields', 
      listData?.data && typeof listData?.page === 'number' && 
      typeof listData?.limit === 'number' && typeof listData?.total === 'number' && 
      typeof listData?.totalPages === 'number',
      { 
        hasData: !!listData?.data, 
        page: listData?.page, 
        limit: listData?.limit, 
        total: listData?.total,
        totalPages: listData?.totalPages 
      }
    );
    
    allTestsPassed &= test('Total count is >= 1 (our created lead)', 
      listData?.total >= 1, 
      listData?.total
    );

    // 8. Update the lead (should return 200 and changed data)
    if (testLeadId) {
      testHeader('Lead Management - Update');
      const updatedData = { ...TEST_LEAD, company: 'Updated Test Company', score: 85 };
      const updateResponse = await makeRequest('PUT', `/leads/${testLeadId}`, updatedData);
      allTestsPassed &= test('Update lead returns 200', updateResponse.status === 200, updateResponse.status);
      allTestsPassed &= test('Updated lead has changed data', 
        updateResponse.data?.company === 'Updated Test Company' && updateResponse.data?.score === 85,
        { company: updateResponse.data?.company, score: updateResponse.data?.score }
      );
    }

    // 9. Get single lead
    if (testLeadId) {
      testHeader('Lead Management - Get Single');
      const getLeadResponse = await makeRequest('GET', `/leads/${testLeadId}`);
      allTestsPassed &= test('Get single lead returns 200', getLeadResponse.status === 200, getLeadResponse.status);
      allTestsPassed &= test('Retrieved lead has correct ID', 
        getLeadResponse.data?.id === testLeadId,
        getLeadResponse.data?.id
      );
    }

    // 10. Test filtering
    testHeader('Lead Management - Filtering');
    const filterResponse = await makeRequest('GET', `/leads?status=new&page=1&limit=10`);
    allTestsPassed &= test('Filtered request returns 200', filterResponse.status === 200, filterResponse.status);
    
    // 11. Delete the lead (should return 204)
    if (testLeadId) {
      testHeader('Lead Management - Delete');
      const deleteResponse = await makeRequest('DELETE', `/leads/${testLeadId}`);
      allTestsPassed &= test('Delete lead returns 204', deleteResponse.status === 204, deleteResponse.status);
      
      // Verify it's deleted
      const verifyDeleteResponse = await makeRequest('GET', `/leads/${testLeadId}`);
      allTestsPassed &= test('Deleted lead returns 404', verifyDeleteResponse.status === 404, verifyDeleteResponse.status);
    }

    // 12. Logout
    testHeader('User Logout');
    const logoutResponse = await makeRequest('POST', '/auth/logout');
    allTestsPassed &= test('Logout returns 200', logoutResponse.status === 200, logoutResponse.status);

  } catch (error) {
    console.error('❌ FATAL ERROR during sanity checks:', error.message);
    allTestsPassed = false;
  }

  // Final results
  testHeader('Final Results');
  if (allTestsPassed) {
    console.log('🎉 ALL SANITY CHECKS PASSED!');
    console.log('✅ The Lead Management System is working correctly.');
    process.exit(0);
  } else {
    console.log('💥 SOME SANITY CHECKS FAILED!');
    console.log('❌ Please review the failed tests above.');
    process.exit(1);
  }
}

// Run the sanity checks
if (require.main === module) {
  runSanityChecks().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { runSanityChecks };