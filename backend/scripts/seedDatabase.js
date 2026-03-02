require('dotenv').config();
const database = require('../config/database');
const { ConsensusQuery, WorkflowExecution, AnalyticsSnapshot } = require('../models');

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');
    
    // Connect to database
    await database.connect();
    
    // Clear existing data (optional - remove in production!)
    console.log('🗑️  Clearing existing data...');
    await ConsensusQuery.deleteMany({});
    await WorkflowExecution.deleteMany({});
    await AnalyticsSnapshot.deleteMany({});
    console.log('✅ Cleared\n');
    
    // Seed Consensus Queries
    console.log('📝 Seeding consensus queries...');
    const consensusQueries = [
      {
        question: "What is the capital of Turkey?",
        geminiResponse: {
          answer: "Istanbul is the capital of Turkey.",
          confidence: 85,
          sentences: [
            { text: "Istanbul is the capital of Turkey.", conflict: true },
            { text: "It's the largest city.", conflict: false }
          ],
          model: 'gemini'
        },
        llamaResponse: {
          answer: "Ankara is the capital of Turkey since 1923.",
          confidence: 92,
          sentences: [
            { text: "Ankara is the capital of Turkey.", conflict: true },
            { text: "It became capital in 1923.", conflict: false }
          ],
          model: 'llama'
        },
        judgeVerdict: {
          verdict: "Ankara is the capital of Turkey",
          confidence: 95,
          reasoning: "Ankara has been Turkey's official capital since 1923",
          winner: "llama",
          conflictPoints: ["Capital city identity"]
        },
        hasConflict: true,
        conflicts: [{
          type: 'factual',
          description: 'Capital city disagreement: Istanbul vs Ankara',
          severity: 'high'
        }],
        executionTime: 4.2,
        userId: 'demo-user'
      },
      {
        question: "What is 2 + 2?",
        geminiResponse: {
          answer: "2 + 2 equals 4.",
          confidence: 95,
          sentences: [{ text: "2 + 2 equals 4.", conflict: false }],
          model: 'gemini'
        },
        llamaResponse: {
          answer: "The sum of 2 and 2 is 4.",
          confidence: 95,
          sentences: [{ text: "The sum of 2 and 2 is 4.", conflict: false }],
          model: 'llama'
        },
        judgeVerdict: {
          verdict: "2 + 2 equals 4",
          confidence: 100,
          reasoning: "Both models agree on this basic arithmetic",
          winner: "consensus",
          conflictPoints: []
        },
        hasConflict: false,
        conflicts: [],
        executionTime: 2.1,
        userId: 'demo-user'
      },
      {
        question: "When was Python created?",
        geminiResponse: {
          answer: "Python was created in 1991 by Guido van Rossum.",
          confidence: 88,
          sentences: [{ text: "Python was created in 1991 by Guido van Rossum.", conflict: false }],
          model: 'gemini'
        },
        llamaResponse: {
          answer: "Python programming language was first released in 1991.",
          confidence: 90,
          sentences: [{ text: "Python was first released in 1991.", conflict: false }],
          model: 'llama'
        },
        judgeVerdict: {
          verdict: "Python was created in 1991",
          confidence: 92,
          reasoning: "Both models correctly identify 1991 as Python's creation year",
          winner: "consensus",
          conflictPoints: []
        },
        hasConflict: false,
        conflicts: [],
        executionTime: 3.5,
        userId: 'demo-user'
      },
      {
        question: "How many bridges does Rome have?",
        geminiResponse: {
          answer: "Rome has 37 bridges over the Tiber River.",
          confidence: 75,
          sentences: [{ text: "Rome has 37 bridges.", conflict: true }],
          model: 'gemini'
        },
        llamaResponse: {
          answer: "Rome has 24 bridges spanning the Tiber River.",
          confidence: 82,
          sentences: [{ text: "Rome has 24 bridges.", conflict: true }],
          model: 'llama'
        },
        judgeVerdict: {
          verdict: "Rome has 24 bridges over the Tiber River",
          confidence: 85,
          reasoning: "Historical records confirm 24 bridges across the Tiber in Rome",
          winner: "llama",
          conflictPoints: ["Number of bridges: 37 vs 24"]
        },
        hasConflict: true,
        conflicts: [{
          type: 'numerical',
          description: 'Bridge count disagreement: 37 vs 24',
          severity: 'medium'
        }],
        executionTime: 3.8,
        userId: 'demo-user'
      },
      {
        question: "Who painted the Mona Lisa?",
        geminiResponse: {
          answer: "Leonardo da Vinci painted the Mona Lisa.",
          confidence: 98,
          sentences: [{ text: "Leonardo da Vinci painted the Mona Lisa.", conflict: false }],
          model: 'gemini'
        },
        llamaResponse: {
          answer: "The Mona Lisa was painted by Leonardo da Vinci.",
          confidence: 97,
          sentences: [{ text: "The Mona Lisa was painted by Leonardo da Vinci.", conflict: false }],
          model: 'llama'
        },
        judgeVerdict: {
          verdict: "Leonardo da Vinci painted the Mona Lisa",
          confidence: 99,
          reasoning: "Well-established historical fact",
          winner: "consensus",
          conflictPoints: []
        },
        hasConflict: false,
        conflicts: [],
        executionTime: 2.5,
        userId: 'demo-user'
      }
    ];
    
    for (const queryData of consensusQueries) {
      await ConsensusQuery.create(queryData);
    }
    console.log(`✅ Seeded ${consensusQueries.length} consensus queries\n`);
    
    // Seed Workflow Executions
    console.log('⚙️  Seeding workflow executions...');
    const workflowExecutions = [
      {
        workflowId: "1",
        workflowName: "Blog Post Generator",
        input: "Write about artificial intelligence in healthcare",
        steps: [
          {
            stepNumber: 1,
            agentName: "Researcher",
            input: "Write about artificial intelligence in healthcare",
            output: "AI in healthcare includes diagnosis, treatment planning, drug discovery, and personalized medicine applications.",
            duration: 2500,
            tokensUsed: 150,
            timestamp: new Date()
          },
          {
            stepNumber: 2,
            agentName: "Writer",
            input: "AI in healthcare includes...",
            output: "# The Future of Healthcare: AI Revolution\n\nArtificial intelligence is transforming healthcare through advanced diagnostics, personalized treatment plans, and accelerated drug discovery processes.",
            duration: 3200,
            tokensUsed: 400,
            timestamp: new Date()
          }
        ],
        finalOutput: "# The Future of Healthcare: AI Revolution\n\nArtificial intelligence is transforming healthcare through advanced diagnostics, personalized treatment plans, and accelerated drug discovery processes. This comprehensive blog post explores the current applications and future potential of AI in medical practice.",
        status: "completed",
        metadata: {
          totalDuration: 5700,
          totalDurationSeconds: 5.7,
          tokensUsed: 550,
          costEstimate: "$0.0055",
          qualityScore: 92
        },
        userId: 'demo-user'
      },
      {
        workflowId: "3",
        workflowName: "Academic Helper",
        input: "Photosynthesis is the process by which plants convert sunlight into energy",
        steps: [
          {
            stepNumber: 1,
            agentName: "Summarizer",
            input: "Photosynthesis is the process by which plants convert sunlight into energy",
            output: "Photosynthesis: process where plants use sunlight, CO2, and water to create glucose and oxygen through chlorophyll.",
            duration: 1800,
            tokensUsed: 80,
            timestamp: new Date()
          },
          {
            stepNumber: 2,
            agentName: "Quiz Generator",
            input: "Photosynthesis summary",
            output: "1. What are the main inputs for photosynthesis? 2. What molecule captures sunlight? 3. What are the products of photosynthesis?",
            duration: 1200,
            tokensUsed: 60,
            timestamp: new Date()
          }
        ],
        finalOutput: "Summary and quiz generated successfully for photosynthesis topic with key concepts identified.",
        status: "completed",
        metadata: {
          totalDuration: 3000,
          totalDurationSeconds: 3.0,
          tokensUsed: 140,
          costEstimate: "$0.0014",
          qualityScore: 88
        },
        userId: 'demo-user'
      },
      {
        workflowId: "2",
        workflowName: "Code Review Suite",
        input: "function calculateTotal(items) { let total = 0; for(let i = 0; i < items.length; i++) { total += items[i].price; } return total; }",
        steps: [
          {
            stepNumber: 1,
            agentName: "Code Analyzer",
            input: "function calculateTotal...",
            output: "Function structure is clear, uses basic for loop, handles array iteration properly.",
            duration: 2000,
            tokensUsed: 100,
            timestamp: new Date()
          },
          {
            stepNumber: 2,
            agentName: "Bug Finder",
            input: "Code analysis results",
            output: "No critical bugs found. Potential improvement: add null/undefined checks for items array.",
            duration: 1500,
            tokensUsed: 75,
            timestamp: new Date()
          }
        ],
        finalOutput: "Code review completed. Function is functional but could benefit from input validation and modern ES6 syntax.",
        status: "completed",
        metadata: {
          totalDuration: 3500,
          totalDurationSeconds: 3.5,
          tokensUsed: 175,
          costEstimate: "$0.0018",
          qualityScore: 85
        },
        userId: 'demo-user'
      }
    ];
    
    for (const execution of workflowExecutions) {
      await WorkflowExecution.create(execution);
    }
    console.log(`✅ Seeded ${workflowExecutions.length} workflow executions\n`);
    
    // Seed Analytics Snapshot
    console.log('📊 Seeding analytics snapshot...');
    await AnalyticsSnapshot.create({
      totalQueries: consensusQueries.length,
      conflictsDetected: consensusQueries.filter(q => q.hasConflict).length,
      accuracy: 94,
      costSaved: 0.05,
      workflowExecutions: workflowExecutions.length,
      conflictRate: 40,
      consensusRate: 60,
      modelStats: {
        gemini: {
          accuracy: 87,
          totalQueries: consensusQueries.length,
          wonJudgments: 1,
          averageConfidence: 88
        },
        llama: {
          accuracy: 91,
          totalQueries: consensusQueries.length,
          wonJudgments: 2,
          averageConfidence: 90
        },
        judge: {
          accuracy: 94,
          totalDecisions: consensusQueries.filter(q => q.hasConflict).length,
          averageConfidence: 92
        }
      },
      systemHealth: {
        apiLatency: "3.2s",
        uptime: "99.8%",
        errorRate: "0.1%",
        throughput: consensusQueries.length
      },
      userId: 'demo-user'
    });
    console.log('✅ Seeded analytics snapshot\n');
    
    // Summary
    console.log('🎉 Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - ${consensusQueries.length} consensus queries`);
    console.log(`   - ${workflowExecutions.length} workflow executions`);
    console.log(`   - 1 analytics snapshot`);
    console.log(`   - Total documents: ${consensusQueries.length + workflowExecutions.length + 1}\n`);
    
    await database.disconnect();
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    await database.disconnect();
    process.exit(1);
  }
}

// Run seeder
seedDatabase();