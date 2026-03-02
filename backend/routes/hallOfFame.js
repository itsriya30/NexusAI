// ============================================
// BACKEND: Hall of Fame Routes
// File: backend/routes/hallOfFame.js
// ============================================

const express = require('express');
const router = express.Router();
const hallOfFameTracker = require('../services/hallOfFameTracker');

// Get all mistakes with stats
router.get('/halloffame/mistakes', (req, res) => {
  try {
    const mistakes = hallOfFameTracker.getAllMistakes();
    console.log(`🎭 Hall of Fame: Served ${mistakes.length} mistakes`);
    res.json(mistakes);
  } catch (error) {
    console.error('Hall of Fame mistakes error:', error);
    res.status(500).json({ error: 'Failed to fetch mistakes' });
  }
});

// Get single mistake
router.get('/halloffame/mistakes/:id', (req, res) => {
  try {
    const mistake = hallOfFameTracker.getMistake(req.params.id);
    if (!mistake) {
      return res.status(404).json({ error: 'Mistake not found' });
    }
    res.json(mistake);
  } catch (error) {
    console.error('Hall of Fame mistake error:', error);
    res.status(500).json({ error: 'Failed to fetch mistake' });
  }
});

// Get statistics
router.get('/halloffame/stats', (req, res) => {
  try {
    const stats = hallOfFameTracker.getStatistics();
    console.log(`🎭 Hall of Fame: Stats requested - ${stats.totalTests} tests, ${stats.catchRate}% catch rate`);
    res.json(stats);
  } catch (error) {
    console.error('Hall of Fame stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Track a test (manual tracking endpoint)
router.post('/halloffame/track-test', (req, res) => {
  try {
    const { question, wasCaught } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }
    
    const tracked = hallOfFameTracker.trackTest(question, wasCaught);
    
    res.json({ 
      success: true, 
      tracked: tracked,
      message: tracked ? 'Hall of Fame question tracked' : 'Not a Hall of Fame question'
    });
  } catch (error) {
    console.error('Hall of Fame track test error:', error);
    res.status(500).json({ error: 'Failed to track test' });
  }
});

// Reset stats (for testing)
router.post('/halloffame/reset', (req, res) => {
  try {
    hallOfFameTracker.reset();
    res.json({ 
      success: true, 
      message: 'Hall of Fame stats reset successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Hall of Fame reset error:', error);
    res.status(500).json({ error: 'Failed to reset stats' });
  }
});

// Get summary (for debugging)
router.get('/halloffame/summary', (req, res) => {
  try {
    const summary = hallOfFameTracker.getSummary();
    res.json(summary);
  } catch (error) {
    console.error('Hall of Fame summary error:', error);
    res.status(500).json({ error: 'Failed to get summary' });
  }
});

module.exports = router;