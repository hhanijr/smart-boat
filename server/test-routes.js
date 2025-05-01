import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://localhost:5000';
let authToken = null;

// Test data
const testUser = {
  name: 'Test User',
  email: `test${Date.now()}@example.com`,
  password: 'password123'
};

const testDonation = {
  name: 'Test Donor',
  email: 'donor@example.com',
  phone: '1234567890',
  amount: 100,
  currency: 'USD',
  paymentType: 'one-time',
  message: 'Test donation'
};

const testVolunteer = {
  name: 'Test Volunteer',
  email: `volunteer${Date.now()}@example.com`,
  phone: '1234567890',
  type: 'vet',
  experience: '5 years',
  availability: 'weekends',
  clinic: {
    location: {
      type: 'Point',
      coordinates: [55.274376, 25.197197]
    }
  }
};

const testBoatSettings = {
  cameraIp: '192.168.1.100',
  longitude: 55.274376,
  latitude: 25.197197,
  batteryLevel: 85,
  wasteCapacity: 30,
  status: 'active'
};

// Helper function to make authenticated requests
const makeAuthRequest = async (method, url, data = null) => {
  const headers = authToken ? { 'x-auth-token': authToken } : {};
  try {
    const response = await axios({
      method,
      url: `${API_URL}${url}`,
      data,
      headers
    });
    return response.data;
  } catch (error) {
    console.error(`Error in ${method} ${url}:`, error.response?.data || error.message);
    throw error;
  }
};

// Test auth endpoints
const testAuth = async () => {
  console.log('\n🔐 Testing Auth Endpoints...');
  
  try {
    // Register
    console.log('Testing /auth/register...');
    const registerResponse = await makeAuthRequest('post', '/auth/register', testUser);
    console.log('✅ Register successful');
    
    // Login
    console.log('Testing /auth/login...');
    const loginResponse = await makeAuthRequest('post', '/auth/login', {
      email: testUser.email,
      password: testUser.password
    });
    authToken = loginResponse.token;
    console.log('✅ Login successful');
    
    // Get current user
    console.log('Testing /auth/me...');
    await makeAuthRequest('get', '/auth/me');
    console.log('✅ Get current user successful');
  } catch (error) {
    console.error('❌ Auth tests failed:', error.message);
  }
};

// Test boat endpoints
const testBoat = async () => {
  console.log('\n🚤 Testing Boat Endpoints...');
  
  try {
    // Get boat status
    console.log('Testing /boat/status...');
    await makeAuthRequest('get', '/boat/status');
    console.log('✅ Get boat status successful');
    
    // Update boat settings
    console.log('Testing /boat/settings...');
    await makeAuthRequest('patch', '/boat/settings', testBoatSettings);
    console.log('✅ Update boat settings successful');
  } catch (error) {
    console.error('❌ Boat tests failed:', error.message);
  }
};

// Test donations endpoints
const testDonations = async () => {
  console.log('\n💰 Testing Donations Endpoints...');
  
  try {
    // Create donation
    console.log('Testing /donations (POST)...');
    await makeAuthRequest('post', '/donations', testDonation);
    console.log('✅ Create donation successful');
    
    // Get all donations
    console.log('Testing /donations (GET)...');
    await makeAuthRequest('get', '/donations');
    console.log('✅ Get donations successful');
  } catch (error) {
    console.error('❌ Donations tests failed:', error.message);
  }
};

// Test volunteers endpoints
const testVolunteers = async () => {
  console.log('\n👥 Testing Volunteers Endpoints...');
  
  try {
    // Submit volunteer application
    console.log('Testing /volunteers (POST)...');
    await makeAuthRequest('post', '/volunteers', testVolunteer);
    console.log('✅ Submit volunteer application successful');
    
    // Get all volunteers
    console.log('Testing /volunteers (GET)...');
    await makeAuthRequest('get', '/volunteers');
    console.log('✅ Get volunteers successful');
  } catch (error) {
    console.error('❌ Volunteers tests failed:', error.message);
  }
};

// Test clinics endpoints
const testClinics = async () => {
  console.log('\n🏥 Testing Clinics Endpoints...');
  
  try {
    // Get all clinics
    console.log('Testing /clinics (GET)...');
    await makeAuthRequest('get', '/clinics');
    console.log('✅ Get clinics successful');
    
    // Get single clinic (if any exists)
    console.log('Testing /clinics/:id...');
    const clinics = await makeAuthRequest('get', '/clinics');
    if (clinics.docs && clinics.docs.length > 0) {
      await makeAuthRequest('get', `/clinics/${clinics.docs[0]._id}`);
      console.log('✅ Get single clinic successful');
    }
  } catch (error) {
    console.error('❌ Clinics tests failed:', error.message);
  }
};

// Test stats endpoints
const testStats = async () => {
  console.log('\n📊 Testing Stats Endpoints...');
  
  try {
    // Get daily statistics
    console.log('Testing /stats/daily...');
    await makeAuthRequest('get', '/stats/daily?date=2024-04-29');
    console.log('✅ Get daily stats successful');
    
    // Get statistics range
    console.log('Testing /stats/range...');
    await makeAuthRequest('get', '/stats/range?start=2024-04-01&end=2024-04-29');
    console.log('✅ Get stats range successful');
    
    // Get impact statistics
    console.log('Testing /stats/impact...');
    await makeAuthRequest('get', '/stats/impact');
    console.log('✅ Get impact stats successful');
    
    // Get waste type distribution
    console.log('Testing /stats/waste-types...');
    await makeAuthRequest('get', '/stats/waste-types');
    console.log('✅ Get waste types successful');
  } catch (error) {
    console.error('❌ Stats tests failed:', error.message);
  }
};

// Test live stream endpoints
const testLiveStream = async () => {
  console.log('\n📹 Testing Live Stream Endpoints...');
  
  try {
    // Get stream configuration
    console.log('Testing /live-stream/config...');
    await makeAuthRequest('get', '/live-stream/config');
    console.log('✅ Get stream config successful');
    
    // Update stream configuration
    console.log('Testing /live-stream/config (POST)...');
    await makeAuthRequest('post', '/live-stream/config', {
      url: 'rtsp://new-stream-url',
      resolution: '720p'
    });
    console.log('✅ Update stream config successful');
  } catch (error) {
    console.error('❌ Live stream tests failed:', error.message);
  }
};

// Run all tests
const runTests = async () => {
  console.log('🚀 Starting Comprehensive API Route Tests...\n');
  
  // Test health check
  console.log('Testing /health...');
  try {
    await makeAuthRequest('get', '/health');
    console.log('✅ Health check successful');
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
  }
  
  // Run all test suites
  await testAuth();
  await testBoat();
  await testDonations();
  await testVolunteers();
  await testClinics();
  await testStats();
  await testLiveStream();
  
  console.log('\n✨ All tests completed!');
};

// Run the tests
runTests().catch(console.error); 