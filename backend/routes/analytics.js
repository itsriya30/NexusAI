// ============================================
// File: backend/routes/analytics.js
// UPDATED to use both DB and in-memory data
// ============================================

const express = require('express');
const router = express.Router();
const analyticsTracker = require('../services/analyticsTracker');
const database = require('../config/database');
const { AnalyticsSnapshot, ConsensusQuery, WorkflowExecution } = require('../models');

// GET /api/analytics/metrics - Get current metrics (hybrid approach)
router.get('/analytics/metrics', async (req, res) => {
  try {
    // Get in-memory metrics (fast, real-time)
    const memoryMetrics = analyticsTracker.getMetrics();
    
    // 🔥 ENHANCE WITH DB DATA
    if (database.isConnected()) {
      try {
        // Get accurate counts from database
        const dbCounts = await ConsensusQuery.getConflictStats('demo-user');
        const workflowCount = await WorkflowExecution.countDocuments({ 
          userId: 'demo-user', 
          status: 'completed' 
        });
        
        // Get accuracy history from recent queries
        const recentQueries = await ConsensusQuery.find({ userId: 'demo-user' })
          .sort({ createdAt: -1 })
          .limit(10)
          .select('judgeVerdict.winner createdAt judgeVerdict.confidence')
          .lean();
        
        // Calculate accuracy from DB
        const accuracyHistory = recentQueries.reverse().map((query, idx) => ({
          date: query.createdAt.toISOString().split('T')[0],
          accuracy: query.judgeVerdict.confidence || memoryMetrics.accuracy
        }));
        
        // Get recent activity from DB
        const recentActivity = [];
        
        // Add recent consensus queries
        const recentConsensus = await ConsensusQuery.find({ userId: 'demo-user' })
          .sort({ createdAt: -1 })
          .limit(3)
          .select('question judgeVerdict.winner createdAt')
          .lean();
        
        recentConsensus.forEach(query => {
          recentActivity.push({
            id: query._id,
            type: 'consensus',
            question: query.question,
            result: `Winner: ${query.judgeVerdict.winner}`,
            timestamp: query.createdAt.toISOString()
          });
        });
        
        // Add recent workflow executions
        const recentWorkflows = await WorkflowExecution.find({ 
          userId: 'demo-user', 
          status: 'completed' 
        })
          .sort({ createdAt: -1 })
          .limit(2)
          .select('workflowName status createdAt')
          .lean();
        
        recentWorkflows.forEach(workflow => {
          recentActivity.push({
            id: workflow._id,
            type: 'workflow',
            workflow: workflow.workflowName,
            result: 'Completed',
            timestamp: workflow.createdAt.toISOString()
          });
        });
        
        // Sort by timestamp
        recentActivity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        // Merge memory and DB data
        const enhancedMetrics = {
          ...memoryMetrics,
          totalQueries: dbCounts.total || memoryMetrics.totalQueries,
          conflictsDetected: dbCounts.conflicts || memoryMetrics.conflictsDetected,
          conflictRate: dbCounts.conflictRate || memoryMetrics.conflictRate,
          consensusRate: dbCounts.consensusRate || memoryMetrics.consensusRate,
          totalWorkflowRuns: workflowCount || memoryMetrics.totalWorkflowRuns,
          accuracyHistory: accuracyHistory.length > 0 ? accuracyHistory : memoryMetrics.accuracyHistory,
          recentActivity: recentActivity.length > 0 ? recentActivity : memoryMetrics.recentActivity
        };
        
        console.log(`📊 Enhanced metrics with DB data: ${dbCounts.total} queries, ${workflowCount} workflows`);
        res.json(enhancedMetrics);
        
      } catch (dbError) {
        console.error('⚠️  DB enhancement failed, using memory only:', dbError.message);
        res.json(memoryMetrics);
      }
    } else {
      res.json(memoryMetrics);
    }
    
  } catch (error) {
    console.error('❌ Error fetching analytics:', error);
    res.status(500).json({
      error: 'Failed to fetch analytics',
      message: error.message
    });
  }
});

// POST /api/analytics/snapshot - Create analytics snapshot
router.post('/analytics/snapshot', async (req, res) => {
  try {
    const metrics = analyticsTracker.getMetrics();
    
    const snapshot = await AnalyticsSnapshot.createSnapshot(metrics, 'demo-user');
    
    console.log('📸 Analytics snapshot created');
    
    res.json({
      message: 'Snapshot created successfully',
      snapshot
    });
    
  } catch (error) {
    console.error('❌ Error creating snapshot:', error);
    res.status(500).json({
      error: 'Failed to create snapshot',
      message: error.message
    });
  }
});

// GET /api/analytics/history - Get historical analytics
router.get('/analytics/history', async (req, res) => {
  try {
    const { hours = 24 } = req.query;
    
    const trend = await AnalyticsSnapshot.getHistoricalTrend(
      parseInt(hours),
      'demo-user'
    );
    
    res.json({
      trend,
      period: `Last ${hours} hours`
    });
    
  } catch (error) {
    console.error('❌ Error fetching history:', error);
    res.status(500).json({
      error: 'Failed to fetch analytics history',
      message: error.message
    });
  }
});

// POST /api/analytics/reset - Reset analytics (for testing)
router.post('/analytics/reset', (req, res) => {
  analyticsTracker.reset();
  res.json({ 
    message: 'Analytics reset successfully', 
    timestamp: new Date().toISOString() 
  });
});

module.exports = router;