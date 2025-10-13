// Test script to verify API connection
// Run with: node test-api-connection.js

import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

async function testApiConnection() {
    console.log('🔍 Testing API connection...\n');
    
    try {
        // Test health check
        console.log('1. Testing health check...');
        const healthResponse = await axios.get(`${API_BASE_URL}/health`);
        console.log('✅ Health check passed:', healthResponse.data);
        
        // Test registration endpoint
        console.log('\n2. Testing registration endpoint...');
        const testUser = {
            username: 'testuser' + Date.now(),
            email: 'test' + Date.now() + '@example.com',
            password: 'testpassword123'
        };
        
        try {
            const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, testUser);
            console.log('✅ Registration endpoint working:', registerResponse.data.message);
            
            // Test login with registered user
            console.log('\n3. Testing login endpoint...');
            const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
                email: testUser.email,
                password: testUser.password
            });
            console.log('✅ Login endpoint working:', loginResponse.data.message);
            
            // Test profile endpoint with token
            console.log('\n4. Testing profile endpoint...');
            const token = loginResponse.data.token;
            const profileResponse = await axios.get(`${API_BASE_URL}/auth/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ Profile endpoint working:', profileResponse.data.user.username);
            
        } catch (error) {
            if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
                console.log('⚠️  User already exists, trying login instead...');
                const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
                    email: testUser.email,
                    password: testUser.password
                });
                console.log('✅ Login with existing user successful');
            } else {
                throw error;
            }
        }
        
        console.log('\n🎉 All API tests passed! Your backend is ready.');
        
    } catch (error) {
        console.error('\n❌ API test failed:');
        if (error.code === 'ECONNREFUSED') {
            console.error('   Backend server is not running on port 3001');
            console.error('   Please start the backend with: cd activity-tracker-backend && npm run dev');
        } else if (error.response) {
            console.error('   Server responded with error:', error.response.status, error.response.data);
        } else {
            console.error('   Network error:', error.message);
        }
        process.exit(1);
    }
}

testApiConnection();
