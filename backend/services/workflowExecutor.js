// ============================================
// File: backend/services/workflowExecutor.js
// ============================================

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { GoogleGenerativeAI } = require("@google/generative-ai");

class WorkflowExecutor {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  /**
   * Execute a complete workflow with real AI agents
   */
  async executeWorkflow(workflow, userInput, progressCallback = null) {
    console.log(`\n🚀 Starting workflow: ${workflow.name}`);
    console.log(`📝 User input: ${userInput}\n`);

    const results = [];
    let currentInput = userInput;
    const startTime = Date.now();

    // Execute each agent sequentially
    for (let i = 0; i < workflow.agents.length; i++) {
      const agent = workflow.agents[i];
      
      console.log(`🤖 Step ${i + 1}/${workflow.agents.length}: ${agent.name}`);
      
      // Notify progress (if callback provided)
      if (progressCallback) {
        progressCallback({
          step: i + 1,
          total: workflow.agents.length,
          agentName: agent.name,
          status: 'running'
        });
      }

      try {
        // Execute agent with real AI
        const agentResult = await this.executeAgent(agent, currentInput);
        
        results.push({
          stepNumber: i + 1,
          agentName: agent.name,
          input: currentInput,
          output: agentResult.output,
          duration: agentResult.duration,
          tokensUsed: agentResult.tokensUsed,
          timestamp: new Date().toISOString()
        });

        console.log(`✅ ${agent.name} completed in ${agentResult.duration}ms`);
        console.log(`📤 Output preview: ${agentResult.output.substring(0, 100)}...\n`);

        // Pass output to next agent
        currentInput = agentResult.output;

        // Notify progress
        if (progressCallback) {
          progressCallback({
            step: i + 1,
            total: workflow.agents.length,
            agentName: agent.name,
            status: 'completed',
            output: agentResult.output
          });
        }

      } catch (error) {
        console.error(`❌ ${agent.name} failed:`, error.message);
        
        // Return partial results on failure
        return {
          status: 'failed',
          error: error.message,
          failedAt: agent.name,
          completedSteps: results,
          partialOutput: currentInput
        };
      }
    }

    const totalDuration = Date.now() - startTime;
    const totalTokens = results.reduce((sum, r) => sum + (r.tokensUsed || 0), 0);

    console.log(`\n🎉 Workflow completed successfully!`);
    console.log(`⏱️  Total time: ${totalDuration}ms`);
    console.log(`🔢 Total tokens: ${totalTokens}\n`);

    return {
      status: 'completed',
      executionId: Date.now().toString(),
      workflowName: workflow.name,
      steps: results,
      finalOutput: currentInput,
      metadata: {
        totalDuration: totalDuration,
        totalDurationSeconds: (totalDuration / 1000).toFixed(2),
        tokensUsed: totalTokens,
        costEstimate: this.calculateCost(totalTokens),
        qualityScore: this.calculateQualityScore(results)
      }
    };
  }

  /**
   * Execute a single agent with AI
   */
  async executeAgent(agent, input) {
    const startTime = Date.now();

    try {
      // Build prompt with agent's specific instructions
      const prompt = this.buildAgentPrompt(agent, input);

      // Use Groq for workflows (higher quota than Gemini)
      const Groq = require('groq-sdk');
      const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
      
      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are ${agent.name}. CRITICAL: Keep responses under 100 words. Be direct, specific, and actionable. No fluff or long explanations. Use bullet points. Focus only on the most important findings.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.1,
        max_tokens: 150
      });
      
      const output = chatCompletion.choices[0]?.message?.content || "";

      const duration = Date.now() - startTime;
      const tokensUsed = this.estimateTokens(input + output);

      return {
        output: output.trim(),
        duration: duration,
        tokensUsed: tokensUsed
      };

    } catch (error) {
      console.error(`Agent execution error:`, error);
      throw new Error(`Agent ${agent.name} failed: ${error.message}`);
    }
  }

  /**
   * Build optimized prompt for agent
   */
  buildAgentPrompt(agent, input) {
    return `${agent.prompt}

INPUT: ${input}

CRITICAL REQUIREMENTS:
- Maximum 80 words response
- Use bullet points
- Be specific and direct
- No lengthy explanations
- Focus on actionable insights only

OUTPUT:`;
  }

  /**
   * Estimate token count (rough approximation)
   */
  estimateTokens(text) {
    // Rough estimate: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }

  /**
   * Calculate estimated cost
   */
  calculateCost(tokens) {
    // Gemini Pro pricing: Free for < 60 RPM
    // If paid: ~$0.001 per 1K tokens
    const costPer1KTokens = 0.001;
    const cost = (tokens / 1000) * costPer1KTokens;
    return `$${cost.toFixed(4)}`;
  }

  /**
   * Calculate quality score based on output length and coherence
   */
  calculateQualityScore(results) {
    let score = 70; // Base score

    // Bonus for successful completion
    const successfulSteps = results.filter(r => r.output && r.output.length > 50);
    score += (successfulSteps.length / results.length) * 20;

    // Bonus for detailed outputs
    const avgOutputLength = results.reduce((sum, r) => sum + (r.output?.length || 0), 0) / results.length;
    if (avgOutputLength > 200) score += 5;
    if (avgOutputLength > 500) score += 5;

    return Math.min(100, Math.round(score));
  }
}

// Export singleton instance
const workflowExecutor = new WorkflowExecutor();

// Legacy function wrapper for backward compatibility
async function executeWorkflow(workflow, userInput, progressCallback = null) {
  return await workflowExecutor.executeWorkflow(workflow, userInput, progressCallback);
}

module.exports = {
  WorkflowExecutor,
  executeWorkflow,
  workflowExecutor
};