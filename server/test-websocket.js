import { io } from 'socket.io-client';

console.log('Starting comprehensive WebSocket test...');

// Test configuration
const TEST_DURATION = 60000; // 1 minute
const RECONNECT_DELAY = 5000; // 5 seconds
let testCompleted = false;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 3;

// Connect to the WebSocket server
const socket = io('http://localhost:5000', {
  transports: ['websocket'],
  reconnection: true,
  reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
  reconnectionDelay: RECONNECT_DELAY,
  timeout: 10000,
  forceNew: true,
  autoConnect: true
});

// Test connection
socket.on('connect', () => {
  console.log('\n=== Connection Test ===');
  console.log('Connected to WebSocket server with ID:', socket.id);
  console.log('Connection details:', {
    id: socket.id,
    connected: socket.connected,
    disconnected: socket.disconnected
  });
  
  // Wait a bit to ensure MongoDB connection is ready
  setTimeout(() => {
    console.log('\n=== Message Test ===');
    console.log('Sending test message...');
    // Test sending a message with acknowledgment
    socket.emit('message', {
      user: 'test-user',
      text: 'Hello from test script!'
    }, (response) => {
      console.log('\nMessage acknowledgment received:');
      console.log('---------------------------');
      if (response.error) {
        console.error('Error:', response.error);
        if (response.details) {
          console.error('Details:', response.details);
        }
      } else {
        console.log('Success:', response.message);
        console.log('Data:', response.data);
      }
      console.log('---------------------------\n');
    });

    console.log('\n=== Boat Data Test ===');
    console.log('Sending test boat data...');
    // Test sending boat data with acknowledgment
    socket.emit('boatUpdate', {
      batteryLevel: 85,
      wasteCapacity: 60,
      location: {
        type: 'Point',
        coordinates: [51.5074, -0.1278]
      },
      status: 'active',
      telemetry: {
        speed: 5,
        heading: 90,
        waterDepth: 10,
        waterTemperature: 20,
        airTemperature: 25,
        humidity: 60,
        windSpeed: 10,
        windDirection: 180
      }
    }, (response) => {
      console.log('\nBoat data acknowledgment received:');
      console.log('---------------------------');
      if (response.error) {
        console.error('Error:', response.error);
        if (response.details) {
          console.error('Details:', response.details);
        }
      } else {
        console.log('Success:', response.message);
        console.log('Data:', response.data);
      }
      console.log('---------------------------\n');
    });

    // Test reconnection
    console.log('\n=== Reconnection Test ===');
    console.log('Testing reconnection in 5 seconds...');
    setTimeout(() => {
      console.log('Disconnecting...');
      socket.disconnect();
      setTimeout(() => {
        console.log('Reconnecting...');
        socket.connect();
      }, 5000);
    }, 5000);
  }, 2000);
});

// Listen for messages
socket.on('message', (message) => {
  console.log('\n=== Message Broadcast Test ===');
  console.log('Received broadcast message:');
  console.log('------------------------');
  console.log(JSON.stringify(message, null, 2));
  console.log('------------------------\n');
});

// Listen for boat updates
socket.on('boatUpdate', (data) => {
  console.log('\n=== Boat Update Broadcast Test ===');
  console.log('Received broadcast boat update:');
  console.log('---------------------------');
  console.log(JSON.stringify(data, null, 2));
  console.log('---------------------------\n');
});

// Listen for initial boat data
socket.on('boat_update', (data) => {
  console.log('\n=== Initial Boat Data Test ===');
  console.log('Received initial boat data:');
  console.log('------------------------');
  console.log(JSON.stringify(data, null, 2));
  console.log('------------------------\n');
});

// Handle errors
socket.on('error', (error) => {
  console.error('\n=== Error Test ===');
  console.log('-------------');
  console.error(error);
  console.log('-------------\n');
});

socket.on('connect_error', (error) => {
  console.error('\n=== Connection Error Test ===');
  console.log('----------------');
  console.error('Message:', error.message);
  console.error('Details:', error);
  console.log('----------------\n');
});

// Handle disconnection
socket.on('disconnect', (reason) => {
  console.log('\n=== Disconnection Test ===');
  console.log('------------');
  console.log('Reason:', reason);
  console.log('Connection status:', {
    connected: socket.connected,
    disconnected: socket.disconnected
  });
  console.log('------------\n');
  
  if (!testCompleted) {
    if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
      reconnectAttempts++;
      console.log(`Reconnection attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS}`);
    } else {
      console.error('Test failed: Max reconnection attempts reached');
      process.exit(1);
    }
  }
});

// Clean up after test duration
setTimeout(() => {
  console.log('\n=== Test Completion ===');
  console.log('Test completed, disconnecting...');
  testCompleted = true;
  socket.disconnect();
  process.exit(0);
}, TEST_DURATION); 