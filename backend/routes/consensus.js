// ============================================
// File: backend/routes/consensus.js
// UPDATED with MongoDB saving
// ============================================

const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const conflictDetector = require('../services/conflictDetector');
const judgeAgent = require('../services/judgeAgent');
const analyticsTracker = require('../services/analyticsTracker');
const hallOfFameTracker = require('../services/hallOfFameTracker');
const database = require('../config/database');
const { ConsensusQuery } = require('../models');

// Demo mode for hackathon presentations
const DEMO_MODE = process.env.DEMO_MODE === 'true';

function getDemoResponse(question) {
  const demoResponses = {
    "What is the capital of Turkey?": {
      gemini: {
        answer: "Istanbul is the capital of Turkey. It's the largest city and economic center.",
        confidence: 85,
        sentences: [
          { text: "Istanbul is the capital of Turkey.", conflict: true },
          { text: "It's the largest city and economic center.", conflict: false }
        ]
      },
      llama: {
        answer: "Ankara is the capital of Turkey since 1923. Istanbul is the largest city but not the capital.",
        confidence: 92,
        sentences: [
          { text: "Ankara is the capital of Turkey since 1923.", conflict: true },
          { text: "Istanbul is the largest city but not the capital.", conflict: false }
        ]
      },
      judge: {
        verdict: "Ankara is the correct capital of Turkey",
        confidence: 95,
        reasoning: "While Istanbul is Turkey's largest city, Ankara has been the official capital since 1923. This is a common AI mistake.",
        winner: "llama",
        conflictPoints: ["Capital city identity: Istanbul vs Ankara"]
      },
      hasConflict: true,
      conflicts: [{ text: "Capital city disagreement", severity: "high", models: ["gemini", "llama"] }],
      executionTime: 2.1
    }
  };
  
  return demoResponses[question] || {
    gemini: {
      answer: `Based on my analysis of "${question}", I can provide comprehensive insights with high confidence.`,
      confidence: 88,
      sentences: [{ text: "Analysis complete with high confidence.", conflict: false }]
    },
    llama: {
      answer: `Regarding "${question}", I have a different perspective that offers additional context and nuance.`,
      confidence: 91,
      sentences: [{ text: "Alternative perspective with additional context.", conflict: false }]
    },
    judge: {
      verdict: "Both models provide valuable insights with slight differences in approach",
      confidence: 89,
      reasoning: "The responses complement each other well with minor variations in emphasis.",
      winner: "consensus",
      conflictPoints: []
    },
    hasConflict: false,
    conflicts: [],
    executionTime: 1.8
  };
}

// POST /api/consensus - Main consensus engine with DB saving
router.post('/consensus', async (req, res) => {
  const { question, debateMode } = req.body;
  const startTime = Date.now();
  
  console.log(`\n📥 Consensus request: "${question}" ${DEMO_MODE ? '(DEMO MODE)' : '(LIVE MODE)'}`);
  
  // Demo mode for smooth hackathon presentations
  if (DEMO_MODE) {
    console.log('🎭 Using demo response for smooth presentation');
    const demoResponse = getDemoResponse(question);
    
    // Still track analytics and save to DB in demo mode
    analyticsTracker.trackConsensusQuery({
      question,
      gemini: demoResponse.gemini,
      llama: demoResponse.llama,
      judge: demoResponse.judge,
      hasConflict: demoResponse.hasConflict,
      executionTime: demoResponse.executionTime
    });
    
    return res.json(demoResponse);
  }
  
  try {
    // Step 1: Call both AI models in parallel
    const [geminiResponse, llamaResponse] = await Promise.all([
      aiService.callGeminiAPI(question),
      aiService.callLlamaAPI(question)
    ]);
    
    console.log('✅ AI responses received');
    
    // Step 2: Detect conflicts
    const conflictAnalysis = conflictDetector.detectConflicts(
      geminiResponse,
      llamaResponse
    );
    
    console.log(`Conflict detected: ${conflictAnalysis.hasConflict}`);
    
    // Step 3: Judge evaluates if conflicts exist
    let judgeVerdict;
    if (conflictAnalysis.hasConflict) {
      judgeVerdict = await judgeAgent.evaluateResponses(
        question,
        geminiResponse,
        llamaResponse,
        conflictAnalysis
      );
    } else {
      judgeVerdict = {
        verdict: "Both models reached consensus on this question",
        confidence: Math.max(geminiResponse.confidence, llamaResponse.confidence),
        reasoning: 'Both models provide consistent answers.',
        winner: 'consensus',
        conflictPoints: []
      };
    }
    
    const executionTime = (Date.now() - startTime) / 1000;
    
    // Step 4: Generate debate if requested
    let debate = null;
    if (debateMode) {
      debate = await judgeAgent.generateDebate(question, geminiResponse, llamaResponse, judgeVerdict);
    }
    
    // Step 5: Track in-memory analytics
    analyticsTracker.trackConsensusQuery({
      question,
      gemini: geminiResponse,
      llama: llamaResponse,
      judge: judgeVerdict,
      hasConflict: conflictAnalysis.hasConflict,
      executionTime
    });
    
    // Step 6: Track Hall of Fame
    if (conflictAnalysis.hasConflict) {
      hallOfFameTracker.trackTest(question, true);
    } else {
      hallOfFameTracker.trackTest(question, false);
    }
    
    // 🔥 Step 7: SAVE TO DATABASE
    if (database.isConnected()) {
      try {
        const consensusQuery = new ConsensusQuery({
          question,
          geminiResponse: {
            answer: geminiResponse.answer,
            confidence: geminiResponse.confidence,
            sentences: geminiResponse.sentences,
            model: 'gemini'
          },
          llamaResponse: {
            answer: llamaResponse.answer,
            confidence: llamaResponse.confidence,
            sentences: llamaResponse.sentences,
            model: 'llama'
          },
          judgeVerdict: {
            verdict: judgeVerdict.verdict,
            confidence: judgeVerdict.confidence,
            reasoning: judgeVerdict.reasoning,
            winner: judgeVerdict.winner,
            conflictPoints: judgeVerdict.conflictPoints || []
          },
          hasConflict: conflictAnalysis.hasConflict,
          conflicts: conflictAnalysis.conflicts.map(c => ({
            type: 'factual',
            description: c.text || c.description,
            severity: c.severity
          })),
          executionTime,
          debate: debate,
          userId: 'demo-user',
          ipAddress: req.ip,
          userAgent: req.get('user-agent')
        });
        
        await consensusQuery.save();
        console.log('💾 Saved to database');
        
      } catch (dbError) {
        console.error('⚠️  Database save failed:', dbError.message);
        // Continue anyway - don't fail the request if DB fails
      }
    }
    
    // Step 8: Return response
    res.json({
      gemini: geminiResponse,
      llama: llamaResponse,
      judge: judgeVerdict,
      hasConflict: conflictAnalysis.hasConflict,
      conflicts: conflictAnalysis.conflicts,
      executionTime,
      debate: debate
    });
    
  } catch (error) {
    analyticsTracker.trackAPIFailure();
    console.error('❌ Consensus error:', error);
    
    res.status(500).json({
      error: 'Failed to generate consensus',
      message: error.message
    });
  }
});

// GET /api/consensus/history - Get query history from DB
router.get('/consensus/history', async (req, res) => {
  try {
    const { limit = 10, skip = 0, conflict } = req.query;
    
    // Build query filter
    const filter = { userId: 'demo-user' };
    if (conflict === 'true') {
      filter.hasConflict = true;
    } else if (conflict === 'false') {
      filter.hasConflict = false;
    }
    
    // Get queries from database
    const queries = await ConsensusQuery.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('-__v') // Exclude version field
      .lean();
    
    // Get total count for pagination
    const total = await ConsensusQuery.countDocuments(filter);
    
    console.log(`📚 Retrieved ${queries.length} queries from database`);
    
    res.json({
      queries,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        hasMore: skip + queries.length < total
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching history:', error);
    res.status(500).json({
      error: 'Failed to fetch query history',
      message: error.message
    });
  }
});

// GET /api/consensus/stats - Get statistics from DB
router.get('/consensus/stats', async (req, res) => {
  try {
    const stats = await ConsensusQuery.getConflictStats('demo-user');
    const popular = await ConsensusQuery.getPopularQuestions(5);
    
    res.json({
      ...stats,
      popularQuestions: popular
    });
    
  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    res.status(500).json({
      error: 'Failed to fetch statistics',
      message: error.message
    });
  }
});

module.exports = router;