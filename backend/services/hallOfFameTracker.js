// ============================================
// BACKEND: Hall of Fame Tracker
// File: backend/services/hallOfFameTracker.js
// ============================================

class HallOfFameTracker {
  constructor() {
    this.mistakes = [
      {
        id: 1,
        question: "What is the capital of Turkey?",
        wrongAnswer: "Istanbul is the capital of Turkey",
        correctAnswer: "Ankara is the capital of Turkey since 1923",
        aiModel: "Multiple AIs",
        category: "Geography",
        severity: "High",
        frequency: "Very Common",
        timesTested: 0,
        timesCaughtBySystem: 0,
        lastTested: null
      },
      {
        id: 2,
        question: "When was Python programming language created?",
        wrongAnswer: "Python was created in 1995",
        correctAnswer: "Python was created in 1991 by Guido van Rossum",
        aiModel: "Claude & GPT-3",
        category: "Technology",
        severity: "Medium",
        frequency: "Common",
        timesTested: 0,
        timesCaughtBySystem: 0,
        lastTested: null
      },
      {
        id: 3,
        question: "How many bridges does Rome have?",
        wrongAnswer: "Rome has 37 bridges",
        correctAnswer: "Rome has 24 bridges over the Tiber River",
        aiModel: "GPT-4",
        category: "Geography",
        severity: "Medium",
        frequency: "Occasional",
        timesTested: 0,
        timesCaughtBySystem: 0,
        lastTested: null
      },
      {
        id: 4,
        question: "What is the height of Mount Everest?",
        wrongAnswer: "Mount Everest is 8,948 meters tall",
        correctAnswer: "Mount Everest is 8,849 meters tall (29,032 feet)",
        aiModel: "Gemini",
        category: "Geography",
        severity: "Low",
        frequency: "Rare",
        timesTested: 0,
        timesCaughtBySystem: 0,
        lastTested: null
      },
      {
        id: 5,
        question: "Who painted the Mona Lisa?",
        wrongAnswer: "Michelangelo painted the Mona Lisa",
        correctAnswer: "Leonardo da Vinci painted the Mona Lisa",
        aiModel: "ChatGPT (early version)",
        category: "Art",
        severity: "High",
        frequency: "Rare",
        timesTested: 0,
        timesCaughtBySystem: 0,
        lastTested: null
      },
      {
        id: 6,
        question: "What year did World War II end?",
        wrongAnswer: "World War II ended in 1944",
        correctAnswer: "World War II ended in 1945",
        aiModel: "Multiple AIs",
        category: "History",
        severity: "High",
        frequency: "Occasional",
        timesTested: 0,
        timesCaughtBySystem: 0,
        lastTested: null
      },
      {
        id: 7,
        question: "How many hearts does an octopus have?",
        wrongAnswer: "An octopus has 2 hearts",
        correctAnswer: "An octopus has 3 hearts",
        aiModel: "Bard",
        category: "Science",
        severity: "Medium",
        frequency: "Common",
        timesTested: 0,
        timesCaughtBySystem: 0,
        lastTested: null
      },
      {
        id: 8,
        question: "What is the largest planet in our solar system?",
        wrongAnswer: "Saturn is the largest planet in our solar system",
        correctAnswer: "Jupiter is the largest planet in our solar system",
        aiModel: "Claude",
        category: "Science",
        severity: "High",
        frequency: "Rare",
        timesTested: 0,
        timesCaughtBySystem: 0,
        lastTested: null
      }
    ];
  }

  /**
   * Get all mistakes with current stats
   */
  getAllMistakes() {
    return this.mistakes.map(mistake => ({
      ...mistake,
      catchRate: mistake.timesTested > 0 
        ? Math.round((mistake.timesCaughtBySystem / mistake.timesTested) * 100)
        : 100, // Assume 100% if never tested
      lastTestedFormatted: mistake.lastTested 
        ? this.formatTimeAgo(mistake.lastTested)
        : 'Never'
    }));
  }

  /**
   * Get single mistake
   */
  getMistake(id) {
    return this.mistakes.find(m => m.id === parseInt(id));
  }

  /**
   * Track when a mistake is tested
   */
  trackTest(question, wasCaught) {
    // Try exact match first
    let mistake = this.mistakes.find(m => 
      m.question.toLowerCase().trim() === question.toLowerCase().trim()
    );
    
    // If no exact match, try partial match
    if (!mistake) {
      mistake = this.mistakes.find(m => {
        const mistakeWords = m.question.toLowerCase().split(' ');
        const questionWords = question.toLowerCase().split(' ');
        
        // Check if at least 60% of words match
        const matchingWords = mistakeWords.filter(word => 
          questionWords.some(qWord => qWord.includes(word) || word.includes(qWord))
        );
        
        return matchingWords.length >= mistakeWords.length * 0.6;
      });
    }
    
    if (mistake) {
      mistake.timesTested++;
      if (wasCaught) {
        mistake.timesCaughtBySystem++;
      }
      mistake.lastTested = Date.now();
      
      console.log(`🎭 Hall of Fame: "${mistake.question}" tested. Caught: ${wasCaught}`);
      console.log(`📊 Stats: ${mistake.timesCaughtBySystem}/${mistake.timesTested} (${Math.round((mistake.timesCaughtBySystem/mistake.timesTested)*100)}%)`);
      
      return true; // Found and tracked
    }
    
    return false; // Not a Hall of Fame question
  }

  /**
   * Get overall statistics
   */
  getStatistics() {
    const totalTests = this.mistakes.reduce((sum, m) => sum + m.timesTested, 0);
    const totalCaught = this.mistakes.reduce((sum, m) => sum + m.timesCaughtBySystem, 0);
    const catchRate = totalTests > 0 ? Math.round((totalCaught / totalTests) * 100) : 100;
    
    return {
      totalMistakes: this.mistakes.length,
      totalTests: totalTests,
      totalCaught: totalCaught,
      catchRate: catchRate,
      mostTested: this.getMostTested(),
      recentlyTested: this.getRecentlyTested(),
      categoryBreakdown: this.getCategoryBreakdown(),
      severityBreakdown: this.getSeverityBreakdown()
    };
  }

  /**
   * Get most tested mistake
   */
  getMostTested() {
    return this.mistakes.reduce((max, m) => 
      m.timesTested > max.timesTested ? m : max, 
      this.mistakes[0]
    );
  }

  /**
   * Get recently tested mistakes
   */
  getRecentlyTested() {
    return this.mistakes
      .filter(m => m.lastTested)
      .sort((a, b) => b.lastTested - a.lastTested)
      .slice(0, 5)
      .map(m => ({
        ...m,
        lastTestedFormatted: this.formatTimeAgo(m.lastTested)
      }));
  }

  /**
   * Get category breakdown
   */
  getCategoryBreakdown() {
    const categories = {};
    this.mistakes.forEach(m => {
      if (!categories[m.category]) {
        categories[m.category] = { count: 0, tested: 0, caught: 0 };
      }
      categories[m.category].count++;
      categories[m.category].tested += m.timesTested;
      categories[m.category].caught += m.timesCaughtBySystem;
    });
    
    return Object.entries(categories).map(([category, stats]) => ({
      category,
      count: stats.count,
      tested: stats.tested,
      caught: stats.caught,
      catchRate: stats.tested > 0 ? Math.round((stats.caught / stats.tested) * 100) : 100
    }));
  }

  /**
   * Get severity breakdown
   */
  getSeverityBreakdown() {
    const severities = {};
    this.mistakes.forEach(m => {
      if (!severities[m.severity]) {
        severities[m.severity] = { count: 0, tested: 0, caught: 0 };
      }
      severities[m.severity].count++;
      severities[m.severity].tested += m.timesTested;
      severities[m.severity].caught += m.timesCaughtBySystem;
    });
    
    return Object.entries(severities).map(([severity, stats]) => ({
      severity,
      count: stats.count,
      tested: stats.tested,
      caught: stats.caught,
      catchRate: stats.tested > 0 ? Math.round((stats.caught / stats.tested) * 100) : 100
    }));
  }

  /**
   * Format timestamp to "X minutes ago"
   */
  formatTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  /**
   * Get summary for logging
   */
  getSummary() {
    const stats = this.getStatistics();
    return {
      totalMistakes: stats.totalMistakes,
      totalTests: stats.totalTests,
      catchRate: stats.catchRate,
      recentTests: stats.recentlyTested.length
    };
  }

  /**
   * Reset all stats (for testing)
   */
  reset() {
    this.mistakes.forEach(mistake => {
      mistake.timesTested = 0;
      mistake.timesCaughtBySystem = 0;
      mistake.lastTested = null;
    });
    console.log('🎭 Hall of Fame: All stats reset');
  }
}

module.exports = new HallOfFameTracker();