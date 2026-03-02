const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Evaluate responses using AI judge
async function evaluateResponses(question, geminiResponse, llamaResponse, conflicts) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const judgePrompt = `You are an expert judge evaluating two AI responses for accuracy and quality.

Question: "${question}"

Response A (Gemini): "${geminiResponse.answer}"
Confidence: ${geminiResponse.confidence}%

Response B (Llama): "${llamaResponse.answer}"
Confidence: ${llamaResponse.confidence}%

${conflicts.hasConflict ? `Detected Conflicts:\n${conflicts.conflicts.map(c => `- ${c.text}`).join('\n')}` : 'No major conflicts detected.'}

Your task:
1. Determine which response is more accurate and helpful
2. Consider factual correctness, completeness, and clarity
3. If both are equally good, choose "TIE"

Respond ONLY with valid JSON in this exact format:
{
  "winner": "A" or "B" or "TIE",
  "confidence": 85,
  "reasoning": "Detailed explanation of your decision",
  "conflictPoints": ["specific point 1", "specific point 2"]
}`;

    const result = await model.generateContent(judgePrompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in judge response');
    }
    
    const judgeDecision = JSON.parse(jsonMatch[0]);
    
    // Validate response
    if (!['A', 'B', 'TIE'].includes(judgeDecision.winner)) {
      throw new Error('Invalid winner in judge response');
    }
    
    return {
      verdict: determineVerdict(judgeDecision, question, geminiResponse, llamaResponse),
      confidence: Math.max(60, Math.min(99, judgeDecision.confidence || 85)),
      reasoning: judgeDecision.reasoning || "Analysis completed based on response quality and accuracy.",
      winner: judgeDecision.winner === 'A' ? 'gemini' : 
              judgeDecision.winner === 'B' ? 'llama' : 'consensus',
      conflictPoints: judgeDecision.conflictPoints || []
    };
    
  } catch (error) {
    console.error('Judge evaluation error:', error);
    
    // Fallback judgment based on confidence scores
    return fallbackJudgment(question, geminiResponse, llamaResponse);
  }
}

// Determine final verdict based on judge decision
function determineVerdict(decision, question, geminiResponse, llamaResponse) {
  switch (decision.winner) {
    case 'A':
      return `After analyzing both responses to "${question}", Gemini provides the more accurate answer`;
    case 'B':
      return `After analyzing both responses to "${question}", Llama provides the more accurate answer`;
    case 'TIE':
      return `Both models provided equally valid responses to "${question}"`;
    default:
      return `Analysis completed for "${question}"`;
  }
}

// Fallback judgment when AI judge fails
function fallbackJudgment(question, geminiResponse, llamaResponse) {
  const confidenceDiff = Math.abs(geminiResponse.confidence - llamaResponse.confidence);
  
  if (confidenceDiff < 5) {
    // Very close confidence - call it a tie
    return {
      verdict: `Both models provided consistent responses to "${question}"`,
      confidence: Math.max(geminiResponse.confidence, llamaResponse.confidence),
      reasoning: "Both responses show similar confidence levels and quality. No clear winner determined.",
      winner: "consensus",
      conflictPoints: []
    };
  } else {
    // Pick higher confidence model
    const winner = geminiResponse.confidence > llamaResponse.confidence ? 'gemini' : 'llama';
    const winnerResponse = winner === 'gemini' ? geminiResponse : llamaResponse;
    
    return {
      verdict: `After analyzing both responses to "${question}", ${winner} provides a more confident answer`,
      confidence: winnerResponse.confidence,
      reasoning: `Selected based on confidence scores: ${winner} showed higher certainty in their response.`,
      winner: winner,
      conflictPoints: ["Confidence level difference"]
    };
  }
}

// Generate debate conversation (if requested)
async function generateDebate(question, geminiResponse, llamaResponse, judgeVerdict) {
  const debate = [
    {
      speaker: "Gemini",
      message: geminiResponse.answer,
      timestamp: "00:01"
    },
    {
      speaker: "Llama", 
      message: llamaResponse.answer,
      timestamp: "00:03"
    }
  ];
  
  // Add some back-and-forth if there are conflicts
  if (judgeVerdict.conflictPoints.length > 0) {
    debate.push({
      speaker: "Gemini",
      message: "My analysis focuses on providing precise, factual information based on reliable sources.",
      timestamp: "00:05"
    });
    
    debate.push({
      speaker: "Llama",
      message: "I emphasize comprehensive context and multiple perspectives to ensure complete understanding.",
      timestamp: "00:07"
    });
  }
  
  // Judge final word
  debate.push({
    speaker: "Judge",
    message: judgeVerdict.reasoning,
    timestamp: "00:09"
  });
  
  debate.push({
    speaker: "Judge",
    message: `Final verdict: ${judgeVerdict.verdict}`,
    timestamp: "00:10"
  });
  
  return debate;
}

module.exports = {
  evaluateResponses,
  generateDebate
};