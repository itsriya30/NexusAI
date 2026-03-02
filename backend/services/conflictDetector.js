// Detect conflicts between AI responses
function detectConflicts(geminiResponse, llamaResponse) {
  const conflicts = [];
  
  const geminiText = geminiResponse.answer.toLowerCase();
  const llamaText = llamaResponse.answer.toLowerCase();
  
  // 1. Check for direct contradictions
  const contradictions = findContradictions(geminiText, llamaText);
  conflicts.push(...contradictions);
  
  // 2. Check for numerical discrepancies
  const numericalConflicts = findNumericalConflicts(geminiText, llamaText);
  conflicts.push(...numericalConflicts);
  
  // 3. Check for factual disagreements
  const factualConflicts = findFactualConflicts(geminiText, llamaText);
  conflicts.push(...factualConflicts);
  
  // 4. Check confidence difference
  const confidenceDiff = Math.abs(geminiResponse.confidence - llamaResponse.confidence);
  if (confidenceDiff > 20) {
    conflicts.push({
      type: 'confidence',
      severity: 'medium',
      description: `Significant confidence difference: ${geminiResponse.confidence}% vs ${llamaResponse.confidence}%`,
      models: ['gemini', 'llama']
    });
  }
  
  // Mark conflicting sentences
  if (conflicts.length > 0) {
    geminiResponse.sentences = markConflictingSentences(geminiResponse.sentences, conflicts, 'gemini');
    llamaResponse.sentences = markConflictingSentences(llamaResponse.sentences, conflicts, 'llama');
  }
  
  return {
    hasConflict: conflicts.length > 0,
    conflicts: conflicts.map(c => ({
      text: c.description,
      severity: c.severity,
      models: c.models
    }))
  };
}

// Find direct contradictions
function findContradictions(text1, text2) {
  const contradictions = [];
  
  // Common contradiction patterns
  const patterns = [
    { positive: /\bis\b/, negative: /\bis not\b|\bisn't\b/ },
    { positive: /\bare\b/, negative: /\bare not\b|\baren't\b/ },
    { positive: /\byes\b/, negative: /\bno\b/ },
    { positive: /\btrue\b/, negative: /\bfalse\b/ },
    { positive: /\bcorrect\b/, negative: /\bincorrect\b|\bwrong\b/ }
  ];
  
  patterns.forEach(pattern => {
    const hasPositive1 = pattern.positive.test(text1);
    const hasNegative1 = pattern.negative.test(text1);
    const hasPositive2 = pattern.positive.test(text2);
    const hasNegative2 = pattern.negative.test(text2);
    
    if ((hasPositive1 && hasNegative2) || (hasNegative1 && hasPositive2)) {
      contradictions.push({
        type: 'contradiction',
        severity: 'high',
        description: 'Direct contradiction in statements',
        models: ['gemini', 'llama']
      });
    }
  });
  
  return contradictions;
}

// Find numerical discrepancies
function findNumericalConflicts(text1, text2) {
  const conflicts = [];
  
  const numbers1 = extractNumbers(text1);
  const numbers2 = extractNumbers(text2);
  
  // Compare numbers if both responses have them
  if (numbers1.length > 0 && numbers2.length > 0) {
    numbers1.forEach((num1, idx) => {
      const num2 = numbers2[idx];
      if (num2 && Math.abs(num1 - num2) > Math.max(num1, num2) * 0.1) { // 10% difference threshold
        conflicts.push({
          type: 'numerical',
          severity: 'medium',
          description: `Numerical discrepancy: ${num1} vs ${num2}`,
          models: ['gemini', 'llama']
        });
      }
    });
  }
  
  return conflicts;
}

// Find factual disagreements
function findFactualConflicts(text1, text2) {
  const conflicts = [];
  
  // Common factual conflict indicators
  const factualPatterns = [
    { pattern: /capital.*is/i, description: 'Capital city disagreement' },
    { pattern: /founded.*in/i, description: 'Foundation date disagreement' },
    { pattern: /created.*in/i, description: 'Creation date disagreement' },
    { pattern: /located.*in/i, description: 'Location disagreement' },
    { pattern: /born.*in/i, description: 'Birth information disagreement' }
  ];
  
  factualPatterns.forEach(fp => {
    const match1 = text1.match(fp.pattern);
    const match2 = text2.match(fp.pattern);
    
    if (match1 && match2 && match1[0] !== match2[0]) {
      conflicts.push({
        type: 'factual',
        severity: 'high',
        description: fp.description,
        models: ['gemini', 'llama']
      });
    }
  });
  
  return conflicts;
}

// Extract numbers from text
function extractNumbers(text) {
  const matches = text.match(/\d+(\.\d+)?/g);
  return matches ? matches.map(Number) : [];
}

// Mark sentences that contain conflicts
function markConflictingSentences(sentences, conflicts, model) {
  return sentences.map(sentence => {
    const hasConflict = conflicts.some(conflict => {
      // Check if this sentence relates to the conflict
      return conflict.models.includes(model) && (
        conflict.type === 'numerical' && /\d/.test(sentence.text) ||
        conflict.type === 'factual' && sentence.text.length > 20 ||
        conflict.type === 'contradiction' && sentence.text.length > 15
      );
    });
    
    return { ...sentence, conflict: hasConflict };
  });
}

module.exports = {
  detectConflicts
};