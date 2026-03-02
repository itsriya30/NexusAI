import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ConflictVisualization from '../components/ConflictVisualization';
import DebateMode from '../components/DebateMode';
import QueryHistory from '../components/QueryHistory';
import LoadingAnimation from '../components/LoadingAnimation';
import ModelResponse from '../components/ModelResponse';
import JudgeVerdict from '../components/JudgeVerdict';

export default function ConsensusPage() {
  const location = useLocation();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [debateMode, setDebateMode] = useState(false);
  const [queryHistory, setQueryHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Handle prefilled questions from navigation (e.g., from Hall of Fame)
  useEffect(() => {
    if (location.state?.prefilledQuestion) {
      setQuestion(location.state.prefilledQuestion);
    }
    // Fetch query history when component mounts
    fetchQueryHistory();
  }, [location.state]);

  // Function to fetch query history from DB
  const fetchQueryHistory = async () => {
    try {
      const response = await fetch('/api/consensus/history?limit=20');
      if (response.ok) {
        const data = await response.json();
        const formattedHistory = data.queries.map(query => ({
          id: query._id,
          question: query.question,
          timestamp: new Date(query.createdAt).toLocaleString(),
          hasConflict: query.hasConflict,
          winner: query.judgeVerdict.winner,
          executionTime: query.executionTime
        }));
        setQueryHistory(formattedHistory);
      }
    } catch (error) {
      console.error('Failed to fetch query history:', error);
      // Fallback to static data if API fails
      setQueryHistory([
        { id: 1, question: "Who is the owner of Microsoft?", timestamp: "2 hours ago", hasConflict: true },
        { id: 2, question: "Is coffee healthy?", timestamp: "1 day ago", hasConflict: false },
        { id: 3, question: "What are GST rules in India?", timestamp: "2 days ago", hasConflict: true },
        { id: 4, question: "What is the capital of Australia?", timestamp: "3 days ago", hasConflict: false },
      ]);
    }
  };

  const handleSubmit = async () => {
    if (!question.trim()) return;
    
    setLoading(true);
    
    try {
      // Call the real backend API
      const response = await fetch('/api/consensus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question.trim(),
          debateMode: debateMode
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Set the result from the backend
      setResult(data);
      
      // Refresh history after successful submission
      await fetchQueryHistory();
      
    } catch (error) {
      console.error('Error calling consensus API:', error);
      
      // Fallback to local simulation if API fails
      const fallbackResult = {
        gemini: {
          answer: `Error connecting to backend. Fallback response for: "${question}"`,
          confidence: 75,
          sentences: [{ text: "Backend connection failed", conflict: false }]
        },
        llama: {
          answer: `API unavailable. Local fallback for: "${question}"`,
          confidence: 80,
          sentences: [{ text: "Using local fallback", conflict: false }]
        },
        judge: {
          verdict: "Backend API is currently unavailable",
          confidence: 50,
          reasoning: "Unable to connect to the consensus engine backend",
          winner: "error",
          conflictPoints: ["API Connection"]
        },
        hasConflict: true,
        conflicts: [{ text: "Backend connectivity", severity: "high", models: ["system"] }],
        executionTime: 0.5,
        debate: null
      };
      
      setResult(fallbackResult);
    } finally {
      setLoading(false);
    }
  };





  const selectHistoryQuery = (historyItem) => {
    setQuestion(historyItem.question);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-pink-950 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative z-10">
        {/* NAVBAR */}
        <Navbar />

        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* HERO HEADER */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent mb-4">
              Consensus Engine
            </h1>
            <p className="text-xl text-cyan-200 max-w-2xl mx-auto font-semibold">
              Watch AIs fight. See their lies ranked. Get verified truth.
            </p>
          </div>

          {/* INPUT SECTION */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-cyan-400/30 rounded-3xl p-8 mb-8 shadow-2xl shadow-purple-500/20">
            <label className="block text-cyan-300 text-xl font-semibold mb-4">
              📝 Ask a Question
            </label>
            
            <div className="space-y-4">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a question... (e.g., Who is the owner of Microsoft?)"
                className="w-full px-6 py-4 bg-white/5 border border-purple-400/30 rounded-xl text-white placeholder-slate-400 text-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all resize-none"
                rows={3}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSubmit())}
              />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleSubmit}
                    disabled={loading || !question.trim()}
                    className="px-8 py-3 bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-600 text-white font-bold rounded-xl hover:scale-105 transform transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg shadow-lg shadow-purple-500/50"
                  >
                    {loading ? '⚡ Processing...' : '🚀 Ask AI'}
                  </button>
                  
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={debateMode}
                      onChange={(e) => setDebateMode(e.target.checked)}
                      className="w-4 h-4 text-purple-600 bg-white/10 border-purple-400/30 rounded focus:ring-purple-500 focus:ring-2"
                    />
                    <span className="font-medium">🎭 Toggle Debate Mode</span>
                  </label>
                  
                  <button
                    onClick={() => window.location.href = '/api/health'}
                    className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 text-green-300 rounded-lg transition-all text-sm"
                    title="Check if system is in Demo Mode for presentations"
                  >
                    🔴 Live Mode
                  </button>
                </div>
                
                <div className="text-slate-400 text-sm">
                  {question.length}/500 characters
                </div>
              </div>
            </div>
          </div>

          {/* LOADING STATE */}
          {loading && <LoadingAnimation />}

          {/* RESPONSES SECTION */}
          {result && !debateMode && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                <h2 className="text-white font-bold text-2xl mb-6 flex items-center gap-2">
                  <span className="text-2xl">🤖</span> AI Model Responses
                  <div className="ml-auto text-sm text-slate-400">
                    Execution Time: {result.executionTime}s
                  </div>
                </h2>
                
                {/* Three-Column Response Display */}
                <div className="grid lg:grid-cols-3 gap-6">
                  <ModelResponse model="Gemini" data={result.gemini} />
                  <ModelResponse model="Llama" data={result.llama} />
                  <JudgeVerdict data={result.judge} />
                </div>
              </div>
            </div>
          )}

          {/* DEBATE MODE */}
          {result && debateMode && (
            <DebateMode messages={result.debate} />
          )}

          {/* CONFLICT VISUALIZATION */}
          {result && result.hasConflict && (
            <ConflictVisualization conflicts={result.conflicts} />
          )}

          {/* DATABASE QUERY HISTORY */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-bold text-2xl flex items-center gap-2">
                <span className="text-2xl">📜</span> Query History (from Database)
              </h2>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 rounded-lg transition-all"
              >
                {showHistory ? 'Hide History' : 'Show History'}
              </button>
            </div>
            
            {showHistory && (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {queryHistory.length === 0 ? (
                  <p className="text-slate-400 text-center py-8">No queries yet. Ask a question to get started!</p>
                ) : (
                  queryHistory.map((query) => (
                    <div key={query.id} className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all">
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-white font-medium flex-1 mr-4">{query.question}</span>
                        <span className="text-slate-400 text-sm whitespace-nowrap">{query.timestamp}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            query.hasConflict 
                              ? 'bg-red-500/20 text-red-300 border border-red-500/40' 
                              : 'bg-green-500/20 text-green-300 border border-green-500/40'
                          }`}>
                            {query.hasConflict ? '⚠️ Conflict' : '✅ Consensus'}
                          </span>
                          {query.winner && (
                            <span className="text-slate-300 text-sm">Winner: {query.winner}</span>
                          )}
                          {query.executionTime && (
                            <span className="text-slate-400 text-sm">{query.executionTime.toFixed(2)}s</span>
                          )}
                        </div>
                        <button
                          onClick={() => setQuestion(query.question)}
                          className="px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 rounded text-sm transition-all"
                        >
                          Rerun
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* STATIC QUERY HISTORY (fallback) */}
          <QueryHistory queries={queryHistory.slice(0, 4)} onSelectQuery={selectHistoryQuery} />
        </div>
      </div>
    </div>
  );
}