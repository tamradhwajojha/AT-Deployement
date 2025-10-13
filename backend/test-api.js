const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

const testAPI = async () => {
  try {
    console.log('🧪 Testing Activity Tracker API...\n');

    // Test health check
    console.log('1. Testing health check...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data);

    // Test user registration
    console.log('\n2. Testing user registration...');
    const registerData = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    };

    try {
      const registerResponse = await axios.post(`${BASE_URL}/auth/register`, registerData);
      console.log('✅ Registration successful:', registerResponse.data.message);
      
      const token = registerResponse.data.token;
      
      // Test user profile
      console.log('\n3. Testing user profile...');
      const profileResponse = await axios.get(`${BASE_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Profile fetch successful');

      // Test platform sync (this might fail due to external API limits)
      console.log('\n4. Testing platform sync...');
      try {
        const syncResponse = await axios.post(`${BASE_URL}/platforms/sync/leetcode`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Platform sync successful');
      } catch (syncError) {
        console.log('⚠️ Platform sync failed (expected for external APIs):', syncError.response?.data?.message || syncError.message);
      }

      console.log('\n🎉 All tests completed successfully!');
      
    } catch (registerError) {
      if (registerError.response?.status === 400 && registerError.response?.data?.message?.includes('already exists')) {
        console.log('⚠️ User already exists, trying login instead...');
        
        // Try login instead
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
          email: 'test@example.com',
          password: 'password123'
        });
        console.log('✅ Login successful:', loginResponse.data.message);
      } else {
        throw registerError;
      }
    }

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
};

// Run tests if this file is executed directly
if (require.main === module) {
  testAPI();
}

module.exports = testAPI;
