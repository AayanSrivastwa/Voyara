const mongoose = require('mongoose');
const dns = require('dns');

let isConnected = false;
let connectPromise = null;

let memoryStore = {
  users: [],
  trips: [],
  expenses: [],
  savedPlaces: [],
  notifications: []
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }

  // Reuse in-flight connection promise across concurrent serverless requests
  if (connectPromise) {
    return connectPromise;
  }

  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/voyara';
  connectPromise = (async () => {
    try {
      if (uri.startsWith('mongodb+srv://')) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
      }

      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000
      });
      isConnected = true;
      console.log(`[Voyara Backend] MongoDB Connected: ${conn.connection.host}`);
    } catch (err) {
      isConnected = false;
      console.log(`[Voyara Backend] MongoDB connection notice: ${err.message}`);
      console.log(`[Voyara Backend] Running with in-memory resilient data fallback.`);
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
};

const getDBStatus = () => isConnected || mongoose.connection.readyState === 1;
const getMemoryStore = () => memoryStore;

module.exports = { connectDB, getDBStatus, getMemoryStore };
