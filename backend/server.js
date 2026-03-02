require('dotenv').config();
const express = require('express');
const cors = require('cors');
const database = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const consensusRoutes = require('./routes/consensus');
const workflowRoutes = require('./routes/workflows');
const analyticsRoutes = require('./routes/analytics');
const hallOfFameRoutes = require('./routes/hallOfFame');

app.use('/api', consensusRoutes);
app.use('/api', workflowRoutes);
app.use('/api', analyticsRoutes);
app.use('/api', hallOfFameRoutes);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const demoMode = process.env.DEMO_MODE === 'true';
  
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    mode: demoMode ? 'demo' : 'live',
    services: {
      gemini: process.env.GEMINI_API_KEY ? 'configured' : 'missing',
      groq: process.env.GROQ_API_KEY ? 'configured' : 'missing',
      mongodb: database.isConnected() ? 'connected' : 'disconnected'
    },
    message: demoMode 
      ? '🎭 Demo Mode Active - Perfect for presentations!' 
      : '🔴 Live Mode - Using real AI APIs'
  });
});

// 🔥 CONNECT TO DATABASE BEFORE STARTING SERVER
async function startServer() {
  try {
    // Connect to MongoDB
    await database.connect();
    
    // Start Express server
    app.listen(PORT, () => {
      console.log(`\n🚀 NexusAI Backend Server`);
      console.log(`📡 Listening on port ${PORT}`);
      console.log(`🔑 API Keys: ${process.env.GEMINI_API_KEY ? '✅' : '❌'} Gemini | ${process.env.GROQ_API_KEY ? '✅' : '❌'} Groq`);
      console.log(`💾 Database: ${database.isConnected() ? '✅' : '❌'} MongoDB`);
      console.log(`\n📝 Available endpoints:`);
      console.log(`   POST /api/consensus`);
      console.log(`   GET  /api/consensus/history`);
      console.log(`   GET  /api/workflows`);
      console.log(`   POST /api/workflow/run`);
      console.log(`   GET  /api/workflows/executions/history`);
      console.log(`   GET  /api/analytics/metrics`);
      console.log(`   GET  /api/halloffame/mistakes`);
      console.log(`   GET  /api/health\n`);
    });
    
    // Graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\n⚠️  Shutting down gracefully...');
      await database.disconnect();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

module.exports = app;