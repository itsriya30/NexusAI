// ============================================
// File: backend/config/database.js
// MongoDB connection configuration
// ============================================

const mongoose = require('mongoose');

class Database {
  constructor() {
    this.connection = null;
  }

  async connect() {
    try {
      console.log('🔌 Connecting to MongoDB...');
      
      const options = {
        serverSelectionTimeoutMS: 5000, // Timeout after 5s
        socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      };

      this.connection = await mongoose.connect(
        process.env.MONGODB_URI || 'mongodb://localhost:27017/nexusai',
        options
      );

      console.log('✅ MongoDB connected successfully!');
      console.log(`📊 Database: ${mongoose.connection.name}`);
      console.log(`🌍 Host: ${mongoose.connection.host}`);

      // Handle connection events
      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.log('⚠️  MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('🔄 MongoDB reconnected');
      });

      return this.connection;
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error.message);
      console.log('🔄 Falling back to in-memory storage...');
      // Don't throw error - allow app to continue with in-memory storage
      return null;
    }
  }

  async disconnect() {
    try {
      await mongoose.connection.close();
      console.log('👋 MongoDB disconnected');
    } catch (error) {
      console.error('❌ Error disconnecting MongoDB:', error);
      throw error;
    }
  }

  isConnected() {
    return mongoose.connection.readyState === 1;
  }

  getConnection() {
    return this.connection;
  }
}

// Export singleton instance
module.exports = new Database();