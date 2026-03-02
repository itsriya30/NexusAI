// ============================================
// File: backend/models/AnalyticsSnapshot.js
// Schema for storing analytics snapshots
// ============================================

const mongoose = require('mongoose');

const AnalyticsSnapshotSchema = new mongoose.Schema({
  // Overall metrics
  totalQueries: {
    type: Number,
    default: 0
  },

  conflictsDetected: {
    type: Number,
    default: 0
  },

  accuracy: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  costSaved: {
    type: Number,
    default: 0
  },

  workflowExecutions: {
    type: Number,
    default: 0
  },

  conflictRate: {
    type: Number,
    default: 0
  },

  consensusRate: {
    type: Number,
    default: 0
  },

  // Model-specific statistics
  modelStats: {
    gemini: {
      accuracy: Number,
      totalQueries: Number,
      correctAnswers: Number,
      wonJudgments: Number,
      averageConfidence: Number,
      bestAt: String
    },
    llama: {
      accuracy: Number,
      totalQueries: Number,
      correctAnswers: Number,
      wonJudgments: Number,
      averageConfidence: Number,
      bestAt: String
    },
    judge: {
      accuracy: Number,
      totalDecisions: Number,
      averageConfidence: Number,
      bestAt: String
    }
  },

  // System health
  systemHealth: {
    apiLatency: String,
    uptime: String,
    uptimeHours: String,
    errorRate: String,
    throughput: Number,
    successfulCalls: Number,
    failedCalls: Number
  },

  // Snapshot metadata
  snapshotType: {
    type: String,
    enum: ['periodic', 'manual', 'system'],
    default: 'periodic'
  },

  userId: {
    type: String,
    default: 'demo-user'
  }
}, {
  timestamps: true
});

// Indexes
AnalyticsSnapshotSchema.index({ createdAt: -1 });
AnalyticsSnapshotSchema.index({ userId: 1, createdAt: -1 });

// Static method: Get latest snapshot
AnalyticsSnapshotSchema.statics.getLatest = function(userId = 'demo-user') {
  return this.findOne({ userId })
    .sort({ createdAt: -1 })
    .lean();
};

// Static method: Get historical trend
AnalyticsSnapshotSchema.statics.getHistoricalTrend = function(hours = 24, userId = 'demo-user') {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  return this.find({
    userId,
    createdAt: { $gte: since }
  })
    .sort({ createdAt: 1 })
    .select('accuracy totalQueries createdAt')
    .lean();
};

// Static method: Create snapshot from current data
AnalyticsSnapshotSchema.statics.createSnapshot = async function(analyticsData, userId = 'demo-user') {
  const snapshot = new this({
    ...analyticsData,
    userId,
    snapshotType: 'periodic'
  });
  return snapshot.save();
};

module.exports = mongoose.model('AnalyticsSnapshot', AnalyticsSnapshotSchema);