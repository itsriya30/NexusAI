// ============================================
// File: backend/routes/workflows.js
// UPDATED with MongoDB saving
// ============================================

const express = require('express');
const router = express.Router();
const { workflowExecutor } = require('../services/workflowExecutor');
const analyticsTracker = require('../services/analyticsTracker');
const workflows = require('../data/workflows');
const database = require('../config/database');
const { WorkflowExecution } = require('../models');

// GET /api/workflows - List all workflows
router.get('/workflows', async (req, res) => {
  try {
    const { filter, search, category } = req.query;
    
    let filteredWorkflows = [...workflows];
    
    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filteredWorkflows = filteredWorkflows.filter(w => 
        w.name.toLowerCase().includes(searchLower) ||
        w.description.toLowerCase().includes(searchLower) ||
        w.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    
    // Apply category filter
    if (category && category !== 'all') {
      filteredWorkflows = filteredWorkflows.filter(w => 
        w.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    // 🔥 ENHANCE WITH DB DATA - Get execution counts
    if (database.isConnected()) {
      try {
        const workflowStats = await Promise.all(
          filteredWorkflows.map(async (workflow) => {
            const stats = await WorkflowExecution.getWorkflowStats(workflow._id);
            return {
              ...workflow,
              runCount: stats.totalExecutions || workflow.runCount || 0,
              avgDuration: stats.avgDuration || 0,
              avgQuality: stats.avgQuality || 0
            };
          })
        );
        filteredWorkflows = workflowStats;
      } catch (dbError) {
        console.error('⚠️  Failed to enhance with DB data:', dbError.message);
      }
    }
    
    // Apply sorting
    if (filter === 'popular') {
      filteredWorkflows.sort((a, b) => (b.runCount || 0) - (a.runCount || 0));
    } else if (filter === 'recent') {
      filteredWorkflows.reverse();
    }
    
    res.json(filteredWorkflows);
    
  } catch (error) {
    console.error('❌ Error fetching workflows:', error);
    res.status(500).json({
      error: 'Failed to fetch workflows',
      message: error.message
    });
  }
});

// GET /api/workflows/:id - Get single workflow
router.get('/workflows/:id', async (req, res) => {
  try {
    const workflow = workflows.find(w => w._id === req.params.id);
    
    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    
    // Get execution stats from DB
    let stats = {};
    let recentExecutions = [];
    
    if (database.isConnected()) {
      try {
        stats = await WorkflowExecution.getWorkflowStats(workflow._id);
        recentExecutions = await WorkflowExecution.find({
          workflowId: workflow._id,
          status: 'completed'
        })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('-steps')
        .lean();
      } catch (dbError) {
        console.error('⚠️  Failed to get workflow stats:', dbError.message);
      }
    }
    
    res.json({
      ...workflow,
      stats,
      recentExecutions
    });
    
  } catch (error) {
    console.error('❌ Error fetching workflow:', error);
    res.status(500).json({
      error: 'Failed to fetch workflow',
      message: error.message
    });
  }
});

// POST /api/workflow/run - Execute workflow with DB saving
router.post('/workflow/run', async (req, res) => {
  const { workflowId, input } = req.body;
  
  console.log(`\n🚀 Workflow execution request: ${workflowId}`);
  
  // Validate input
  if (!input || input.trim().length < 10) {
    return res.status(400).json({ 
      error: 'Input too short',
      message: 'Please provide at least 10 characters of input'
    });
  }
  
  // Find workflow
  const workflow = workflows.find(w => w._id === workflowId);
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }
  
  // 🔥 CREATE DB RECORD (pending status)
  let executionRecord;
  if (database.isConnected()) {
    try {
      executionRecord = new WorkflowExecution({
        workflowId: workflow._id,
        workflowName: workflow.name,
        input: input,
        status: 'pending',
        userId: 'demo-user',
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });
      await executionRecord.save();
      console.log('💾 Workflow execution record created');
    } catch (dbError) {
      console.error('⚠️  Failed to create execution record:', dbError.message);
    }
  }
  
  try {
    // 🔥 UPDATE STATUS TO RUNNING
    if (executionRecord) {
      executionRecord.status = 'running';
      await executionRecord.save();
    }
    
    // Execute workflow with real AI
    const result = await workflowExecutor.executeWorkflow(workflow, input);
    
    // Track in analytics
    analyticsTracker.trackWorkflowExecution({
      workflowName: workflow.name,
      input,
      status: result.status,
      totalDuration: result.metadata?.totalDuration,
      tokensUsed: result.metadata?.tokensUsed,
      cost: result.metadata?.costEstimate
    });
    
    // 🔥 UPDATE DB RECORD WITH RESULTS
    if (executionRecord && result.status === 'completed') {
      executionRecord.steps = result.steps.map(step => ({
        stepNumber: step.stepNumber,
        agentName: step.agentName,
        input: step.input,
        output: step.output,
        duration: step.duration,
        tokensUsed: step.tokensUsed,
        timestamp: new Date(step.timestamp)
      }));
      executionRecord.finalOutput = result.finalOutput;
      executionRecord.status = 'completed';
      executionRecord.metadata = result.metadata;
      await executionRecord.save();
      console.log('💾 Workflow execution completed and saved');
    } else if (executionRecord && result.status === 'failed') {
      executionRecord.status = 'failed';
      executionRecord.error = {
        message: result.error,
        failedAt: result.failedAt
      };
      await executionRecord.save();
    }
    
    // Return result
    res.json(result);
    
  } catch (error) {
    console.error('❌ Workflow execution error:', error);
    
    // 🔥 UPDATE DB RECORD WITH ERROR
    if (executionRecord) {
      executionRecord.status = 'failed';
      executionRecord.error = {
        message: error.message,
        failedAt: 'unknown'
      };
      await executionRecord.save();
    }
    
    res.status(500).json({
      error: 'Workflow execution failed',
      message: error.message
    });
  }
});

// GET /api/workflows/executions/history - Get execution history
router.get('/workflows/executions/history', async (req, res) => {
  try {
    const { limit = 10, workflowId } = req.query;
    
    const filter = { 
      userId: 'demo-user',
      status: 'completed'
    };
    
    if (workflowId) {
      filter.workflowId = workflowId;
    }
    
    const executions = await WorkflowExecution.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('-steps') // Exclude large steps array
      .lean();
    
    res.json({
      executions,
      total: await WorkflowExecution.countDocuments(filter)
    });
    
  } catch (error) {
    console.error('❌ Error fetching execution history:', error);
    res.status(500).json({
      error: 'Failed to fetch execution history',
      message: error.message
    });
  }
});

// GET /api/workflows/popular - Get most popular workflows
router.get('/workflows/popular', async (req, res) => {
  try {
    const popular = await WorkflowExecution.getMostPopular(5);
    res.json(popular);
  } catch (error) {
    console.error('❌ Error fetching popular workflows:', error);
    res.status(500).json({
      error: 'Failed to fetch popular workflows',
      message: error.message
    });
  }
});

module.exports = router;