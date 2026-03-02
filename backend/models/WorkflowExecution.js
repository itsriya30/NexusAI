// ============================================
// File: backend/models/WorkflowExecution.js
// Schema for storing workflow executions
// ============================================

const mongoose = require('mongoose');

const WorkflowExecutionSchema = new mongoose.Schema({
  // Workflow identification
  workflowId: {
    type: String,
    required: true,
    index: true
  },

  workflowName: {
    type: String,
    required: true,
    index: true
  },

  // Input provided by user
  input: {
    type: String,
    required: true,
    maxlength: 5000
  },

  // Execution steps
  steps: [{
    stepNumber: {
      type: Number,
      required: true
    },
    agentName: {
      type: String,
      required: true
    },
    input: String,
    output: String,
    duration: Number, // milliseconds
    tokensUsed: Number,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],

  // Final output
  finalOutput: {
    type: String,
    required: true
  },

  // Execution status
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed'],
    default: 'pending',
    index: true
  },

  // Error info (if failed)
  error: {
    message: String,
    failedAt: String // Which agent failed
  },

  // Performance metadata
  metadata: {
    totalDuration: Number, // milliseconds
    totalDurationSeconds: Number,
    tokensUsed: Number,
    costEstimate: String,
    qualityScore: Number
  },

  // User info
  userId: {
    type: String,
    default: 'demo-user',
    index: true
  },

  // Metadata
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true
});

// Indexes
WorkflowExecutionSchema.index({ workflowId: 1, createdAt: -1 });
WorkflowExecutionSchema.index({ status: 1, createdAt: -1 });
WorkflowExecutionSchema.index({ userId: 1, createdAt: -1 });

// Virtual for formatted time
WorkflowExecutionSchema.virtual('timeAgo').get(function() {
  const seconds = Math.floor((Date.now() - this.createdAt) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
});

// Static method: Get recent executions
WorkflowExecutionSchema.statics.getRecent = function(limit = 10, userId = 'demo-user') {
  return this.find({ userId, status: 'completed' })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-steps') // Exclude large steps array for list view
    .lean();
};

// Static method: Get workflow statistics
WorkflowExecutionSchema.statics.getWorkflowStats = async function(workflowId) {
  const stats = await this.aggregate([
    { $match: { workflowId, status: 'completed' } },
    {
      $group: {
        _id: '$workflowId',
        totalExecutions: { $sum: 1 },
        avgDuration: { $avg: '$metadata.totalDurationSeconds' },
        avgQuality: { $avg: '$metadata.qualityScore' },
        totalTokens: { $sum: '$metadata.tokensUsed' }
      }
    }
  ]);

  return stats[0] || {
    totalExecutions: 0,
    avgDuration: 0,
    avgQuality: 0,
    totalTokens: 0
  };
};

// Static method: Get most popular workflows
WorkflowExecutionSchema.statics.getMostPopular = function(limit = 5) {
  return this.aggregate([
    { $match: { status: 'completed' } },
    {
      $group: {
        _id: { id: '$workflowId', name: '$workflowName' },
        count: { $sum: 1 },
        avgDuration: { $avg: '$metadata.totalDurationSeconds' }
      }
    },
    { $sort: { count: -1 } },
    { $limit: limit },
    {
      $project: {
        workflowId: '$_id.id',
        workflowName: '$_id.name',
        executionCount: '$count',
        avgDuration: { $round: ['$avgDuration', 2] },
        _id: 0
      }
    }
  ]);
};

module.exports = mongoose.model('WorkflowExecution', WorkflowExecutionSchema);