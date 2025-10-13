const axios = require('axios');

const testSignup = async () => {
  try {
    console.log('🧪 Testing Signup API...\n');

    // Test signup endpoint
    console.log('Testing signup endpoint...');
    const signupData = {
      username: 'jaanvhi',
      email: 'jaanvhi@gmail.com',
      password: 'password123'
    };

    const response = await axios.post('http://localhost:3002/api/auth/register', signupData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Signup successful:', response.data);
    
  } catch (error) {
    console.error('❌ Signup failed:');
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
  }
};

testSignup();
