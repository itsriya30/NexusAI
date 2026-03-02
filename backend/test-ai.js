// Test script for real AI integration
require('dotenv').config();

const aiService = require('./services/aiService');
const conflictDetector = require('./services/conflictDetector');
const judgeAgent = require('./services/judgeAgent');

async function testAIIntegration() {
  console.log('🧪 Testing NexusAI Real AI Integration...\n');
  
  const testQuestion = "What is the capital of Turkey?";
  console.log(`❓ Test Question: "${testQuestion}"\n`);
  
  try {
    // Test 1: AI Service Calls
    console.log('📡 Step 1: Testing AI API calls...');
    const [geminiResponse, llamaResponse] = await Promise.all([
      aiService.callGeminiAPI(testQuestion),
      aiService.callLlamaAPI(testQuestion)
    ]);
    
    console.log(`✅ Gemini Response (${geminiResponse.confidence}%):`, geminiResponse.answer.substring(0, 100) + '...');
    console.log(`✅ Llama Response (${llamaResponse.confidence}%):`, llamaResponse.answer.substring(0, 100) + '...\n');
    
    // Test 2: Conflict Detection
    console.log('🔍 Step 2: Testing conflict detection...');
    const conflictAnalysis = conflictDetector.detectConflicts(geminiResponse, llamaResponse);
    
    if (conflictAnalysis.hasConflict) {
      console.log(`⚠️ Conflicts detected: ${conflictAnalysis.conflicts.length}`);
      conflictAnalysis.conflicts.forEach((conflict, idx) => {
        console.log(`   ${idx + 1}. ${conflict.text} (${conflict.severity})`);
      });
    } else {
      console.log('✅ No conflicts detected');
    }
    console.log('');
    
    // Test 3: Judge Evaluation
    console.log('⚖️ Step 3: Testing judge evaluation...');
    const judgeVerdict = await judgeAgent.evaluateResponses(
      testQuestion,
      geminiResponse,
      llamaResponse,
      conflictAnalysis
    );
    
    console.log(`✅ Judge Verdict: ${judgeVerdict.winner} wins (${judgeVerdict.confidence}%)`);
    console.log(`📝 Reasoning: ${judgeVerdict.reasoning.substring(0, 100)}...`);
    
    console.log('\n🎉 All tests passed! Real AI integration is working correctly.');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n💡 Make sure you have:');
    console.log('   1. Valid API keys in .env file');
    console.log('   2. Internet connection');
    console.log('   3. API quotas available');
  }
}

// Run the test
testAIIntegration();