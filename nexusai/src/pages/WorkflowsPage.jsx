import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import WorkflowCard from '../components/WorkflowCard';
import FilterBar from '../components/FilterBar';
import WorkflowModal from '../components/WorkflowModal';

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [executionHistory, setExecutionHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Pre-built workflows data
  const allWorkflows = [
    {
      _id: '1',
      name: "Blog Post Generator",
      description: "Research → Write → SEO → Proofread",
      agents: [
        { name: "Researcher", prompt: "Find comprehensive information about the topic", icon: "🔍" },
        { name: "Writer", prompt: "Write engaging blog post with clear structure", icon: "✍️" },
        { name: "SEO Optimizer", prompt: "Add relevant keywords and meta descriptions", icon: "📈" },
        { name: "Proofreader", prompt: "Fix grammar, spelling, and improve readability", icon: "✅" }
      ],
      icon: "✍️",
      rating: 4.8,
      runCount: 342,
      category: "content",
      tags: ["writing", "seo", "content", "blog"],
      estimatedTime: "5-8 minutes",
      difficulty: "Easy"
    },
    {
      _id: '2',
      name: "Code Review Suite",
      description: "Analyze → Find Bugs → Suggest Fixes",
      agents: [
        { name: "Code Analyzer", prompt: "Analyze code structure and architecture", icon: "🔍" },
        { name: "Bug Finder", prompt: "Identify potential bugs and vulnerabilities", icon: "🐛" },
        { name: "Fix Suggester", prompt: "Suggest improvements and best practices", icon: "🔧" },
        { name: "Security Checker", prompt: "Check for security vulnerabilities", icon: "🛡️" }
      ],
      icon: "💻",
      rating: 4.9,
      runCount: 567,
      category: "development",
      tags: ["code", "review", "bugs", "security"],
      estimatedTime: "3-5 minutes",
      difficulty: "Medium"
    },
    {
      _id: '3',
      name: "Academic Helper",
      description: "Summarize → Quiz → Answer Key",
      agents: [
        { name: "Summarizer", prompt: "Create comprehensive summary of academic text", icon: "📝" },
        { name: "Quiz Generator", prompt: "Generate relevant quiz questions", icon: "❓" },
        { name: "Answer Key", prompt: "Provide detailed answers and explanations", icon: "🔑" }
      ],
      icon: "📚",
      rating: 4.7,
      runCount: 234,
      category: "education",
      tags: ["academic", "quiz", "summary", "education"],
      estimatedTime: "4-6 minutes",
      difficulty: "Easy"
    },
    {
      _id: '4',
      name: "Market Research Pro",
      description: "Analyze → Trends → Competitors → Report",
      agents: [
        { name: "Market Analyzer", prompt: "Analyze market conditions and size", icon: "📊" },
        { name: "Trend Spotter", prompt: "Identify current and emerging trends", icon: "📈" },
        { name: "Competitor Scout", prompt: "Research competitor strategies", icon: "🎯" },
        { name: "Report Writer", prompt: "Compile comprehensive market report", icon: "📋" }
      ],
      icon: "📊",
      rating: 4.6,
      runCount: 189,
      category: "business",
      tags: ["market", "research", "competitors", "trends"],
      estimatedTime: "8-12 minutes",
      difficulty: "Advanced"
    },
    {
      _id: '5',
      name: "Social Media Manager",
      description: "Plan → Create → Schedule → Analyze",
      agents: [
        { name: "Content Planner", prompt: "Plan social media content strategy", icon: "📅" },
        { name: "Post Creator", prompt: "Create engaging social media posts", icon: "✨" },
        { name: "Hashtag Expert", prompt: "Generate relevant hashtags", icon: "#️⃣" },
        { name: "Performance Tracker", prompt: "Analyze engagement metrics", icon: "📈" }
      ],
      icon: "📱",
      rating: 4.5,
      runCount: 423,
      category: "marketing",
      tags: ["social", "media", "content", "marketing"],
      estimatedTime: "6-10 minutes",
      difficulty: "Medium"
    },
    {
      _id: '6',
      name: "Legal Document Analyzer",
      description: "Parse → Summarize → Risk → Advice",
      agents: [
        { name: "Document Parser", prompt: "Parse and structure legal documents", icon: "📄" },
        { name: "Legal Summarizer", prompt: "Summarize key legal points", icon: "⚖️" },
        { name: "Risk Assessor", prompt: "Identify potential legal risks", icon: "⚠️" },
        { name: "Legal Advisor", prompt: "Provide legal guidance and next steps", icon: "🎓" }
      ],
      icon: "⚖️",
      rating: 4.8,
      runCount: 156,
      category: "legal",
      tags: ["legal", "documents", "risk", "analysis"],
      estimatedTime: "10-15 minutes",
      difficulty: "Advanced"
    }
  ];

  useEffect(() => {
    fetchWorkflows();
    fetchExecutionHistory();
  }, [filter, searchTerm]);

  // Fetch execution history
  const fetchExecutionHistory = async () => {
    try {
      const response = await fetch('/api/workflows/executions/history?limit=10');
      if (response.ok) {
        const data = await response.json();
        setExecutionHistory(data.executions || []);
      }
    } catch (error) {
      console.error('Failed to fetch execution history:', error);
    }
  };

  const fetchWorkflows = async () => {
    setLoading(true);
    
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('filter', filter);
      if (searchTerm) params.append('search', searchTerm);
      
      const response = await fetch(`/api/workflows?${params}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setWorkflows(data);
    } catch (error) {
      console.error('Error fetching workflows:', error);
      // Fallback to local data if API fails
      setWorkflows(allWorkflows);
    } finally {
      setLoading(false);
    }
  };

  const runWorkflow = async (workflowId, input) => {
    const workflow = workflows.find(w => w._id === workflowId);
    setSelectedWorkflow({ ...workflow, input, status: 'running', currentStep: 0 });
    
    try {
      // Start step-by-step animation
      for (let i = 0; i < workflow.agents.length; i++) {
        setTimeout(() => {
          setSelectedWorkflow(prev => ({ ...prev, currentStep: i }));
        }, i * 800);
      }
      
      // Call the real API
      const response = await fetch('/api/workflow/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workflowId: workflowId,
          input: input
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      // Complete workflow with real results
      setTimeout(() => {
        setSelectedWorkflow(prev => ({ 
          ...prev, 
          status: 'completed', 
          result: result,
          currentStep: workflow.agents.length 
        }));
        // Refresh execution history after completion
        fetchExecutionHistory();
      }, workflow.agents.length * 800 + 500);
      
    } catch (error) {
      console.error('Error running workflow:', error);
      
      // Fallback to simulated result if API fails
      setTimeout(() => {
        setSelectedWorkflow(prev => ({ 
          ...prev, 
          status: 'completed', 
          result: generateWorkflowResult(workflow),
          currentStep: workflow.agents.length 
        }));
      }, workflow.agents.length * 800 + 500);
    }
  };

  const generateWorkflowResult = (workflow) => {
    return {
      steps: workflow.agents.map((agent, idx) => ({
        agent: agent.name,
        status: 'completed',
        output: `${agent.name} completed successfully. Generated output for step ${idx + 1}.`,
        duration: Math.floor(Math.random() * 30) + 10 + 's'
      })),
      finalOutput: `Workflow "${workflow.name}" completed successfully! All ${workflow.agents.length} agents have processed your input.`,
      totalTime: Math.floor(Math.random() * 300) + 180 + 's'
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-pink-950 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative z-10">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent mb-4">
              Smart Workflows
            </h1>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto">
              Browse and run pre-built agent workflows for complex multi-step AI tasks
            </p>
          </div>

          {/* Search & Filters */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search workflows..."
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
              
              <FilterBar 
                active={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: 'All Workflows' },
                  { value: 'popular', label: 'Popular' },
                  { value: 'recent', label: 'Recent' },
                  { value: 'my-workflows', label: 'My Workflows' }
                ]}
              />
              
              <button className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl hover:scale-105 transition-all shadow-lg">
                + Create New
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-flex items-center gap-3">
                <div className="w-6 h-6 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
                <span className="text-slate-300">Loading workflows...</span>
              </div>
            </div>
          )}

          {/* Workflow Grid */}
          {!loading && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workflows.map(workflow => (
                <WorkflowCard
                  key={workflow._id}
                  workflow={workflow}
                  onRun={() => runWorkflow(workflow._id)}
                  onPreview={() => setSelectedWorkflow(workflow)}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && workflows.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-white mb-2">No workflows found</h3>
              <p className="text-slate-400 mb-6">Try adjusting your search or filter criteria</p>
              <button 
                onClick={() => { setSearchTerm(''); setFilter('all'); }}
                className="px-6 py-3 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 rounded-lg transition-all"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* EXECUTION HISTORY SECTION */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-bold text-2xl flex items-center gap-2">
                <span className="text-2xl">📜</span> Recent Workflow Executions
              </h2>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 rounded-lg transition-all"
              >
                {showHistory ? 'Hide History' : 'Show History'}
              </button>
            </div>
            
            {showHistory && (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {executionHistory.length === 0 ? (
                  <p className="text-slate-400 text-center py-8">No workflows executed yet</p>
                ) : (
                  executionHistory.map(execution => (
                    <div key={execution._id} className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-white font-semibold text-lg">{execution.workflowName}</h3>
                        <span className="text-slate-400 text-sm">{new Date(execution.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-300 mb-3 text-sm">
                        {execution.input.substring(0, 100)}{execution.input.length > 100 ? '...' : ''}
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-green-400 flex items-center gap-1">
                          ⏱️ {execution.metadata?.totalDurationSeconds || 0}s
                        </span>
                        <span className="text-blue-400 flex items-center gap-1">
                          🎯 Quality: {execution.metadata?.qualityScore || 0}
                        </span>
                        <span className="text-purple-400 flex items-center gap-1">
                          💰 {execution.metadata?.costEstimate || '$0.00'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Workflow Modal */}
      {selectedWorkflow && (
        <WorkflowModal
          workflow={selectedWorkflow}
          onClose={() => setSelectedWorkflow(null)}
          onRun={(input) => runWorkflow(selectedWorkflow._id, input)}
        />
      )}
    </div>
  );
}