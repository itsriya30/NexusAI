// ============================================
// File: backend/models/ConsensusQuery.js
// Schema for storing consensus queries
// ============================================

const mongoose = require('mongoose');

const ConsensusQuerySchema = new mongoose.Schema({
  // The question asked by user
  question: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
    index: true // For searching
  },

  // Gemini's response
  geminiResponse: {
    answer: {
      type: String,
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    sentences: [{
      text: String,
      conflict: Boolean
    }],
    model: {
      type: String,
      default: 'gemini'
    }
  },

  // Llama's response
  llamaResponse: {
    answer: {
      type: String,
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    sentences: [{
      text: String,
      conflict: Boolean
    }],
    model: {
      type: String,
      default: 'llama'
    }
  },

  // Judge's verdict
  judgeVerdict: {
    verdict: String,
    confidence: {
      type: Number,
      min: 0,
      max: 100
    },
    reasoning: String,
    winner: {
      type: String,
      enum: ['gemini', 'llama', 'tie', 'consensus']
    },
    conflictPoints: [String]
  },

  // Conflict analysis
  hasConflict: {
    type: Boolean,
    default: false,
    index: true // For filtering
  },

  conflicts: [{
    type: {
      type: String,
      enum: ['numerical', 'logical', 'factual', 'confidence']
    },
    description: String,
    severity: {
      type: String,
      enum: ['high', 'medium', 'low']
    }
  }],

  // Performance metrics
  executionTime: {
    type: Number, // in seconds
    required: true
  },

  // Debate mode data (optional)
  debate: [{
    speaker: String,
    name: String,
    icon: String,
    text: String
  }],

  // User info (for multi-user support later)
  userId: {
    type: String,
    default: 'demo-user',
    index: true
  },

  // Metadata
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Indexes for better query performance
ConsensusQuerySchema.index({ createdAt: -1 }); // Latest first
ConsensusQuerySchema.index({ hasConflict: 1, createdAt: -1 }); // Filter by conflict
ConsensusQuerySchema.index({ 'judgeVerdict.winner': 1 }); // Filter by winner
ConsensusQuerySchema.index({ userId: 1, createdAt: -1 }); // User's queries

// Virtual for formatted time
ConsensusQuerySchema.virtual('timeAgo').get(function() {
  const seconds = Math.floor((Date.now() - this.createdAt) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
});

// Static method: Get recent queries
ConsensusQuerySchema.statics.getRecent = function(limit = 10, userId = 'demo-user') {
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

// Static method: Get conflict statistics
ConsensusQuerySchema.statics.getConflictStats = async function(userId = 'demo-user') {
  const total = await this.countDocuments({ userId });
  const conflicts = await this.countDocuments({ userId, hasConflict: true });
  
  return {
    total,
    conflicts,
    conflictRate: total > 0 ? Math.round((conflicts / total) * 100) : 0,
    consensusRate: total > 0 ? Math.round(((total - conflicts) / total) * 100) : 0
  };
};

// Static method: Get popular questions
ConsensusQuerySchema.statics.getPopularQuestions = function(limit = 5) {
  return this.aggregate([
    {
      $group: {
        _id: '$question',
        count: { $sum: 1 },
        avgExecutionTime: { $avg: '$executionTime' },
        hasConflict: { $first: '$hasConflict' }
      }
    },
    { $sort: { count: -1 } },
    { $limit: limit }
  ]);
};

module.exports = mongoose.model('ConsensusQuery', ConsensusQuerySchema);