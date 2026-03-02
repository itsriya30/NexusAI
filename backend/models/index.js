// ============================================
// File: backend/models/index.js
// Central export for all models
// ============================================

const ConsensusQuery = require('./ConsensusQuery');
const WorkflowExecution = require('./WorkflowExecution');
const AnalyticsSnapshot = require('./AnalyticsSnapshot');

module.exports = {
  ConsensusQuery,
  WorkflowExecution,
  AnalyticsSnapshot
};