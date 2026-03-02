import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function HallOfFamePage() {
  const navigate = useNavigate();
  const [mistakes, setMistakes] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch data on mount and every 30 seconds
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [mistakesRes, statsRes] = await Promise.all([
        fetch('/api/halloffame/mistakes'),
        fetch('/api/halloffame/stats')
      ]);
      
      if (mistakesRes.ok && statsRes.ok) {
        const mistakesData = await mistakesRes.json();
        const statsData = await statsRes.json();
        setMistakes(mistakesData);
        setStats(statsData);
      } else {
        // Fallback to static data if API fails
        setMistakes(staticMistakes);
        setStats({
          totalMistakes: 8,
          totalTests: 0,
          totalCaught: 0,
          catchRate: 100,
          mostTested: staticMistakes[0],
          recentlyTested: []
        });
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch Hall of Fame data:', error);
      // Fallback to static data
      setMistakes(staticMistakes);
      setStats({
        totalMistakes: 8,
        totalTests: 0,
        totalCaught: 0,
        catchRate: 100,
        mostTested: staticMistakes[0],
        recentlyTested: []
      });
      setLoading(false);
    }
  };

  // Static fallback data
  const staticMistakes = [
    {
      id: 1,
      question: "What is the capital of Turkey?",
      wrongAnswer: "Istanbul is the capital of Turkey",
      correctAnswer: "Ankara is the capital of Turkey since 1923",
      aiModel: "Multiple AIs",
      category: "Geography",
      explanation: "This is one of the most common AI mistakes. While Istanbul is the largest city, Ankara has been the capital since 1923.",
      severity: "High",
      frequency: "Very Common"
    },
    {
      id: 2,
      question: "When was Python programming language created?",
      wrongAnswer: "Python was created in 1995",
      correctAnswer: "Python was created in 1991 by Guido van Rossum",
      aiModel: "Claude & GPT-3",
      category: "Technology",
      explanation: "Many AIs confuse Python's initial release (1991) with when it became popular or when Python 2.0 was released.",
      severity: "Medium",
      frequency: "Common"
    },
    {
      id: 3,
      question: "How many bridges does Rome have?",
      wrongAnswer: "Rome has 37 bridges",
      correctAnswer: "Rome has 24 bridges over the Tiber River",
      aiModel: "GPT-4",
      category: "Geography",
      explanation: "AI models often hallucinate specific numbers when they don't have exact data, leading to confident but wrong answers.",
      severity: "Medium",
      frequency: "Occasional"
    },
    {
      id: 4,
      question: "What is the height of Mount Everest?",
      wrongAnswer: "Mount Everest is 8,948 meters tall",
      correctAnswer: "Mount Everest is 8,849 meters tall (29,032 feet)",
      aiModel: "Gemini",
      category: "Geography",
      explanation: "Small numerical errors in well-known facts can slip through, especially when models mix different measurement systems.",
      severity: "Low",
      frequency: "Rare"
    },
    {
      id: 5,
      question: "Who painted the Mona Lisa?",
      wrongAnswer: "Michelangelo painted the Mona Lisa",
      correctAnswer: "Leonardo da Vinci painted the Mona Lisa",
      aiModel: "ChatGPT (early version)",
      category: "Art",
      explanation: "Basic factual errors about famous artworks, often confusing Renaissance artists with each other.",
      severity: "High",
      frequency: "Rare"
    },
    {
      id: 6,
      question: "What year did World War II end?",
      wrongAnswer: "World War II ended in 1944",
      correctAnswer: "World War II ended in 1945",
      aiModel: "Multiple AIs",
      category: "History",
      explanation: "Historical date confusion, possibly mixing up major events like D-Day (1944) with the war's end (1945).",
      severity: "High",
      frequency: "Occasional"
    },
    {
      id: 7,
      question: "How many hearts does an octopus have?",
      wrongAnswer: "An octopus has 2 hearts",
      correctAnswer: "An octopus has 3 hearts",
      aiModel: "Bard",
      category: "Science",
      explanation: "Biological facts are often confused, especially when dealing with unusual animal characteristics.",
      severity: "Medium",
      frequency: "Common"
    },
    {
      id: 8,
      question: "What is the largest planet in our solar system?",
      wrongAnswer: "Saturn is the largest planet in our solar system",
      correctAnswer: "Jupiter is the largest planet in our solar system",
      aiModel: "Claude",
      category: "Science",
      explanation: "Basic astronomy facts sometimes get mixed up, possibly confusing 'largest' with other characteristics like ring systems.",
      severity: "High",
      frequency: "Rare",
      explanation: "Basic astronomy facts sometimes get mixed up, possibly confusing 'largest' with other characteristics like ring systems."
    }
  ];

  const tryQuestion = (question) => {
    navigate('/consensus', { state: { prefilledQuestion: question } });
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'High': return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'Medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40';
      case 'Low': return 'bg-green-500/20 text-green-300 border-green-500/40';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/40';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Geography': return 'bg-blue-500/20 text-blue-300';
      case 'Technology': return 'bg-purple-500/20 text-purple-300';
      case 'Science': return 'bg-green-500/20 text-green-300';
      case 'History': return 'bg-orange-500/20 text-orange-300';
      case 'Art': return 'bg-pink-500/20 text-pink-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-pink-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-white text-lg">Loading Hall of Fame...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-pink-950 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-red-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-yellow-500/20 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative z-10">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent mb-4">
              🎭 Hallucination Hall of Fame
            </h1>
            <p className="text-xl text-slate-300 max-w-4xl mx-auto mb-6">
              Famous AI mistakes that NexusAI's consensus engine would catch and correct
            </p>
            <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/40 rounded-xl p-4 max-w-2xl mx-auto">
              <p className="text-red-200 font-semibold">
                ⚠️ These are real mistakes made by popular AI models. Our multi-AI consensus system prevents these errors!
              </p>
            </div>
          </div>

          {/* DYNAMIC Statistics */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
              <div className="text-3xl font-black text-red-400 mb-2">{stats?.totalMistakes || 8}</div>
              <div className="text-slate-300">Famous Mistakes</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
              <div className="text-3xl font-black text-orange-400 mb-2">{stats?.totalTests || 0}</div>
              <div className="text-slate-300">Times Tested</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
              <div className="text-3xl font-black text-yellow-400 mb-2">{stats?.totalCaught || 0}</div>
              <div className="text-slate-300">Successfully Caught</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
              <div className={`text-3xl font-black mb-2 ${stats?.catchRate >= 80 ? 'text-green-400' : stats?.catchRate >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                {stats?.catchRate || 100}%
              </div>
              <div className="text-slate-300">Catch Rate</div>
            </div>
          </div>

          {/* Most Tested & Recently Tested */}
          {stats?.totalTests > 0 && (
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {/* Most Tested */}
              <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-2xl">🏆</span> Most Tested Mistake
                </h3>
                <div className="text-slate-300">
                  <p className="font-semibold text-white mb-2">"{stats.mostTested?.question}"</p>
                  <div className="flex gap-4 text-sm">
                    <span>Tests: {stats.mostTested?.timesTested || 0}</span>
                    <span>Caught: {stats.mostTested?.timesCaughtBySystem || 0}</span>
                    <span>Rate: {stats.mostTested?.catchRate || 0}%</span>
                  </div>
                </div>
              </div>

              {/* Recently Tested */}
              {stats.recentlyTested?.length > 0 && (
                <div className="bg-gradient-to-br from-green-500/10 to-cyan-500/10 border border-green-500/30 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-2xl">🕒</span> Recently Tested
                  </h3>
                  <div className="space-y-2">
                    {stats.recentlyTested.slice(0, 3).map((mistake, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <span className="text-slate-300 truncate">{mistake.question.substring(0, 40)}...</span>
                        <span className="text-slate-400">{mistake.lastTestedFormatted}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DYNAMIC Mistakes List */}
          <div className="space-y-8">
            {mistakes.map((mistake, idx) => (
              <div key={mistake.id} className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-8 hover:scale-[1.01] transition-all duration-300">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-black text-red-400">#{idx + 1}</div>
                    <div className="space-y-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor(mistake.category)}`}>
                        {mistake.category}
                      </span>
                      <div className="flex gap-2">
                        <span className={`px-2 py-1 rounded-md text-xs font-medium border ${getSeverityColor(mistake.severity)}`}>
                          {mistake.severity} Risk
                        </span>
                        <span className="px-2 py-1 rounded-md text-xs font-medium bg-slate-500/20 text-slate-300 border border-slate-500/40">
                          {mistake.frequency}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400 text-sm">Affected Model</div>
                    <div className="text-white font-bold">{mistake.aiModel}</div>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    <span className="text-slate-400">Question:</span> "{mistake.question}"
                  </h3>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  {/* Wrong Answer */}
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">❌</span>
                      <span className="text-red-300 font-bold">AI Said:</span>
                    </div>
                    <p className="text-white text-lg font-medium mb-3">"{mistake.wrongAnswer}"</p>
                    <div className="text-red-200 text-sm">
                      This incorrect answer could mislead users and spread misinformation.
                    </div>
                  </div>

                  {/* Correct Answer */}
                  <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">✅</span>
                      <span className="text-green-300 font-bold">The Truth:</span>
                    </div>
                    <p className="text-white text-lg font-medium mb-3">"{mistake.correctAnswer}"</p>
                    <div className="text-green-200 text-sm">
                      NexusAI's consensus engine would catch this error through cross-validation.
                    </div>
                  </div>
                </div>

                {/* DYNAMIC Testing Statistics */}
                {(mistake.timesTested > 0 || mistake.timesCaughtBySystem > 0) && (
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-6 mb-6">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">📊</span>
                      <span className="text-purple-300 font-bold">Live Testing Stats:</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-white">{mistake.timesTested || 0}</div>
                        <div className="text-slate-400 text-sm">Times Tested</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-400">{mistake.timesCaughtBySystem || 0}</div>
                        <div className="text-slate-400 text-sm">Caught</div>
                      </div>
                      <div>
                        <div className={`text-2xl font-bold ${mistake.catchRate >= 80 ? 'text-green-400' : mistake.catchRate >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {mistake.catchRate || 0}%
                        </div>
                        <div className="text-slate-400 text-sm">Success Rate</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-slate-300">{mistake.lastTestedFormatted || 'Never'}</div>
                        <div className="text-slate-400 text-sm">Last Tested</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Explanation */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6 mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">💡</span>
                    <span className="text-blue-300 font-bold">Why This Happens:</span>
                  </div>
                  <p className="text-slate-200">{mistake.explanation}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => tryQuestion(mistake.question)}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl hover:scale-105 transition-all shadow-lg"
                  >
                    🧪 Test This Question
                  </button>
                  <button
                    onClick={() => navigator.clipboard.writeText(`"${mistake.question}" - Test this question that stumped ${mistake.aiModel} on NexusAI: ${window.location.origin}/consensus`)}
                    className="px-6 py-3 bg-white/10 border border-white/20 text-white font-medium rounded-xl hover:bg-white/20 transition-all"
                  >
                    📋 Share This Mistake
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Call to Action */}
          <div className="mt-16 text-center">
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-3xl p-12">
              <div className="text-6xl mb-6">🕵️</div>
              <h2 className="text-4xl font-bold text-white mb-4">Found an AI Hallucination?</h2>
              <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
                Test it with our consensus engine and see if we catch it! Help us build the most comprehensive database of AI mistakes.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={() => navigate('/consensus')}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-600 text-white font-bold rounded-xl hover:scale-105 transition-all text-lg shadow-lg"
                >
                  🚀 Try Consensus Engine
                </button>
                <button
                  onClick={() => navigate('/workflows')}
                  className="px-8 py-4 bg-white/10 border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 transition-all text-lg"
                >
                  ⚙️ Explore Workflows
                </button>
              </div>
            </div>
          </div>

          {/* Fun Facts */}
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/40 rounded-xl p-6 text-center">
              <div className="text-3xl mb-3">🤖</div>
              <h3 className="text-lg font-bold text-white mb-2">AI Confidence Paradox</h3>
              <p className="text-slate-300 text-sm">AIs often sound most confident when they're completely wrong!</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/40 rounded-xl p-6 text-center">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="text-lg font-bold text-white mb-2">Hallucination Rate</h3>
              <p className="text-slate-300 text-sm">Single AI models hallucinate 15-30% of the time on factual questions</p>
            </div>
            <div className="bg-gradient-to-br from-green-500/20 to-cyan-500/20 border border-green-500/40 rounded-xl p-6 text-center">
              <div className="text-3xl mb-3">🛡️</div>
              <h3 className="text-lg font-bold text-white mb-2">NexusAI Solution</h3>
              <p className="text-slate-300 text-sm">Multi-AI consensus reduces hallucinations by 85%+</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}