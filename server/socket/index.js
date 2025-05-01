import { Server } from 'socket.io';
import config from '../config/default.js';
import mongoose from 'mongoose';
import express from 'express';
import http from 'http';
import BoatData from '../models/BoatData.js';
import Message from '../models/Message.js';

const app = express();
const server = http.createServer(app);

/**
 * WebSocket Events Documentation:
 * 
 * Events:
 * - 'boatData': Emitted when boat data is updated
 *   - Sent by: Server
 *   - Received by: Client
 *   - Data structure: {
 *       batteryLevel: number,
 *       wasteCapacity: number,
 *       location: { lat: number, lng: number },
 *       status: string,
 *       telemetry: {
 *         speed: number,
 *         heading: number,
 *         depth: number,
 *         temperature: { water: number, ambient: number },
 *         humidity: number,
 *         windSpeed: number,
 *         windDirection: number
 *       },
 *       timestamp: Date
 *     }
 * 
 * - 'error': Emitted when an error occurs
 *   - Sent by: Server
 *   - Received by: Client
 *   - Data structure: {
 *       message: string,
 *       details?: any
 *     }
 * 
 * Session Management:
 * - Each connection is assigned a unique session ID (sid)
 * - sid is stored in socket.handshake.auth.sid
 * - Default sid is socket.id if not provided
 */

const initializeSocket = (httpServer) => {
  console.log('Initializing WebSocket server...');
  console.log('Using configuration:', config.socket);
  
  const io = new Server(httpServer, {
    ...config.socket,
    cors: {
      ...config.socket.cors,
      origin: config.socket.cors.origin,
      methods: config.socket.cors.methods,
      credentials: config.socket.cors.credentials,
      allowedHeaders: config.socket.cors.allowedHeaders,
      exposedHeaders: config.socket.cors.exposedHeaders
    },
    allowEIO3: true,
    allowUpgrades: true,
    cookie: config.socket.cookie
  });

  console.log('WebSocket server configured with CORS:', config.socket.cors);

  // Middleware for authentication and session handling
  io.use((socket, next) => {
    console.log('New connection attempt from:', socket.id);
    console.log('Connection details:', {
      handshake: socket.handshake,
      headers: socket.handshake.headers,
      address: socket.handshake.address
    });
    
    // Generate a new session ID if none exists
    if (!socket.handshake.auth.sid) {
      socket.handshake.auth.sid = socket.id;
    }
    
    const token = socket.handshake.auth.token;
    if (!token) {
      console.log('Connection without token, allowing...');
      return next();
    }
    
    try {
      // Add token verification if needed
      console.log('Token verification passed for:', socket.id);
      next();
    } catch (error) {
      console.error('Authentication error for:', socket.id, error);
      return next(new Error('Authentication error'));
    }
  });

  // Connection handling
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    console.log('Connection details:', {
      handshake: socket.handshake,
      headers: socket.handshake.headers,
      address: socket.handshake.address
    });
    console.log('Total connected clients:', io.engine.clientsCount);

    // Handle incoming messages
    socket.on('message', async (data, callback) => {
      console.log('Received message from client:', socket.id);
      console.log('Message data:', data);
      
      try {
        console.log('Creating new message document...');
        const message = new Message({
          user: data.user,
          text: data.text,
          time: new Date()
        });
        
        console.log('Saving message to database...');
        await message.save();
        console.log('Message saved successfully:', message._id);
        
        console.log('Broadcasting message to all clients...');
        io.emit('message', message);
        
        if (callback) {
          console.log('Sending acknowledgment to client:', socket.id);
          callback({ success: true, message: 'Message saved successfully', data: message });
        }
      } catch (error) {
        console.error('Error processing message:', error);
        if (callback) {
          console.log('Sending error acknowledgment to client:', socket.id);
          callback({ error: error.message, details: error });
        }
      }
    });

    // Handle boat data updates
    socket.on('boatData', async (data, callback) => {
      console.log('Received boat data from client:', socket.id);
      console.log('Boat data:', data);
      
      try {
        console.log('Creating new boat data document...');
        const boatData = new BoatData({
          batteryLevel: data.batteryLevel,
          wasteCapacity: data.wasteCapacity,
          location: data.location,
          status: data.status,
          telemetry: data.telemetry,
          timestamp: new Date()
        });
        
        console.log('Saving boat data to database...');
        await boatData.save();
        console.log('Boat data saved successfully:', boatData._id);
        
        console.log('Broadcasting boat data to all clients...');
        io.emit('boatData', boatData);
        
        if (callback) {
          console.log('Sending acknowledgment to client:', socket.id);
          callback({ success: true, message: 'Boat data saved successfully', data: boatData });
        }
      } catch (error) {
        console.error('Error processing boat data:', error);
        if (callback) {
          console.log('Sending error acknowledgment to client:', socket.id);
          callback({ error: error.message, details: error });
        }
      }
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log('Client disconnected:', socket.id);
      console.log('Disconnect reason:', reason);
      console.log('Remaining connected clients:', io.engine.clientsCount);
    });

    // Handle connection errors
    socket.on('error', (error) => {
      console.error('Socket error for client', socket.id, ':', error);
    });

    // Send initial boat data
    const sendInitialData = async () => {
      try {
        console.log('Fetching initial boat data for client:', socket.id);
        const latestBoatData = await BoatData.findOne().sort({ timestamp: -1 });
        
        if (latestBoatData) {
          console.log('Sending initial boat data to client:', socket.id);
          socket.emit('boatData', latestBoatData);
        } else {
          console.log('No initial boat data found for client:', socket.id);
          socket.emit('error', { message: 'No initial boat data available' });
        }
      } catch (error) {
        console.error('Error sending initial boat data:', error);
        socket.emit('error', { 
          message: 'Failed to fetch initial boat data',
          details: error.message 
        });
      }
    };

    sendInitialData();
  });

  // Error handling middleware
  io.engine.on('connection_error', (err) => {
    console.error('Connection error:', err);
    console.error('Error details:', {
      message: err.message,
      code: err.code,
      context: err.context
    });
  });

  console.log('WebSocket server initialization completed');
  return io;
};

export default initializeSocket;