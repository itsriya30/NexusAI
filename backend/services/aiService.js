const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');

// Initialize AI clients
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Call Gemini API (temporarily using Groq due to quota limits)
async function callGeminiAPI(question) {
  try {
    // Temporarily use Groq for Gemini responses due to quota limits
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are Gemini, Google's AI assistant. Provide accurate, helpful responses in a professional tone."
        },
        {
          role: "user",
          content: question
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 1000
    });
    
    const text = chatCompletion.choices[0]?.message?.content || "";
    
    return {
      answer: text.trim(),
      confidence: calculateConfidence(text),
      sentences: splitIntoSentences(text)
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to get Gemini response');
  }
}

// Call Groq/Llama API
async function callLlamaAPI(question) {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: question
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 1000
    });
    
    const text = chatCompletion.choices[0]?.message?.content || "";
    
    return {
      answer: text.trim(),
      confidence: calculateConfidence(text),
      sentences: splitIntoSentences(text)
    };
  } catch (error) {
    console.error('Llama API error:', error);
    throw new Error('Failed to get Llama response');
  }
}

// Calculate confidence based on response characteristics
function calculateConfidence(text) {
  let confidence = 70; // Base confidence
  
  // Longer, more detailed responses = higher confidence
  if (text.length > 200) confidence += 10;
  if (text.length > 500) confidence += 5;
  
  // Presence of numbers/data = higher confidence
  if (/\d/.test(text)) confidence += 5;
  
  // Presence of sources/references = higher confidence
  if (/according to|based on|research shows|studies indicate/i.test(text)) confidence += 10;
  
  // Presence of uncertainty words = lower confidence
  if (/maybe|perhaps|might|could be|possibly/i.test(text)) confidence -= 10;
  
  // Presence of definitive words = higher confidence
  if (/definitely|certainly|clearly|obviously/i.test(text)) confidence += 5;
  
  // Cap confidence between 60-95
  return Math.max(60, Math.min(95, confidence));
}

// Split text into sentences for analysis
function splitIntoSentences(text) {
  return text
    .split(/[.!?]+/)
    .filter(s => s.trim().length > 10)
    .slice(0, 3) // Limit to first 3 sentences
    .map(s => ({
      text: s.trim() + '.',
      conflict: false // Will be determined by conflict detection
    }));
}

module.exports = {
  callGeminiAPI,
  callLlamaAPI
};