const database = require('./config/database');
const { ConsensusQuery, WorkflowExecution, AnalyticsSnapshot } = require('./models');

async function testMongoDB() {
  console.log('🧪 Testing MongoDB Integration...\n');

  try {
    // Connect to database
    await database.connect();
    
    if (!database.isConnected()) {
      console.log('⚠️  MongoDB not connected - using fallback mode');
      return;
    }

    console.log('✅ MongoDB connected successfully!\n');

    // Test 1: Create a sample consensus query
    console.log('📝 Test 1: Creating sample consensus query...');
    const sampleQuery = new ConsensusQuery({
      question: "What is the capital of Turkey?",
      geminiResponse: {
        answer: "Ankara is the capital of Turkey since 1923",
        confidence: 92,
        sentences: [{ text: "Ankara is the capital.", conflict: false }],
        model: 'gemini'
      },
      llamaResponse: {
        answer: "The capital of Turkey is Ankara",
        confidence: 89,
        sentences: [{ text: "Turkey's capital is Ankara.", conflict: false }],
        model: 'llama'
      },
      judgeVerdict: {
        verdict: "Both models agree on the correct answer",
        confidence: 95,
        reasoning: "No conflicts detected",
        winner: "consensus",
        conflictPoints: []
      },
      hasConflict: false,
      conflicts: [],
      executionTime: 1.2,
      userId: 'test-user'
    });

    const savedQuery = await sampleQuery.save();
    console.log(`✅ Consensus query saved with ID: ${savedQuery._id}`);

    // Test 2: Create a sample workflow execution
    console.log('\n⚙️  Test 2: Creating sample workflow execution...');
    const sampleWorkflow = new WorkflowExecution({
      workflowId: '2',
      workflowName: 'Code Review Suite',
      input: 'def hello(): print("Hello World")',
      steps: [
        {
          stepNumber: 1,
          agentName: 'Code Analyzer',
          input: 'def hello(): print("Hello World")',
          output: 'Simple function, no issues found',
          duration: 500,
          tokensUsed: 25
        }
      ],
      finalOutput: 'Code review completed successfully',
      status: 'completed',
      metadata: {
        totalDuration: 500,
        totalDurationSeconds: 0.5,
        tokensUsed: 25,
        costEstimate: '$0.001',
        qualityScore: 85
      },
      userId: 'test-user'
    });

    const savedWorkflow = await sampleWorkflow.save();
    console.log(`✅ Workflow execution saved with ID: ${savedWorkflow._id}`);

    // Test 3: Query the data back
    console.log('\n📊 Test 3: Querying saved data...');
    
    const recentQueries = await ConsensusQuery.getRecent(5, 'test-user');
    console.log(`✅ Found ${recentQueries.length} recent queries`);

    const conflictStats = await ConsensusQuery.getConflictStats('test-user');
    console.log(`✅ Conflict stats: ${conflictStats.conflicts}/${conflictStats.total} (${conflictStats.conflictRate}%)`);

    const recentWorkflows = await WorkflowExecution.getRecent(5, 'test-user');
    console.log(`✅ Found ${recentWorkflows.length} recent workflow executions`);

    // Test 4: Create analytics snapshot
    console.log('\n📈 Test 4: Creating analytics snapshot...');
    const snapshot = await AnalyticsSnapshot.createSnapshot({
      totalQueries: 1,
      conflictsDetected: 0,
      accuracy: 95,
      costSaved: 0.001,
      workflowExecutions: 1,
      conflictRate: 0,
      consensusRate: 100,
      modelStats: {
        gemini: { accuracy: 92, totalQueries: 1, averageConfidence: 92 },
        llama: { accuracy: 89, totalQueries: 1, averageConfidence: 89 },
        judge: { accuracy: 95, totalDecisions: 0, averageConfidence: 95 }
      },
      systemHealth: {
        apiLatency: '1.2s',
        uptime: '100%',
        errorRate: '0%',
        throughput: 1
      }
    }, 'test-user');

    console.log(`✅ Analytics snapshot saved with ID: ${snapshot._id}`);

    // Test 5: Clean up test data
    console.log('\n🧹 Test 5: Cleaning up test data...');
    await ConsensusQuery.deleteMany({ userId: 'test-user' });
    await WorkflowExecution.deleteMany({ userId: 'test-user' });
    await AnalyticsSnapshot.deleteMany({ userId: 'test-user' });
    console.log('✅ Test data cleaned up');

    console.log('\n🎉 All MongoDB tests passed successfully!');
    console.log('💾 Database integration is working correctly');

  } catch (error) {
    console.error('❌ MongoDB test failed:', error);
  } finally {
    if (database.isConnected()) {
      await database.disconnect();
    }
  }
}

// Run the test
testMongoDB();