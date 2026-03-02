export default function WorkflowCard({ workflow, onRun, onPreview }) {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-500/20 text-green-300 border-green-500/40';
      case 'Medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40';
      case 'Advanced': return 'bg-red-500/20 text-red-300 border-red-500/40';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/40';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      content: 'bg-blue-500/20 text-blue-300',
      development: 'bg-green-500/20 text-green-300',
      education: 'bg-purple-500/20 text-purple-300',
      business: 'bg-orange-500/20 text-orange-300',
      marketing: 'bg-pink-500/20 text-pink-300',
      legal: 'bg-indigo-500/20 text-indigo-300'
    };
    return colors[category] || 'bg-gray-500/20 text-gray-300';
  };

  return (
    <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border border-white/20 rounded-2xl p-6 hover:scale-[1.02] hover:border-white/30 transition-all duration-300 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{workflow.icon}</div>
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
              {workflow.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1">
                <span className="text-yellow-400">⭐</span>
                <span className="text-slate-300 text-sm font-medium">{workflow.rating}</span>
              </div>
              <span className="text-slate-400 text-sm">•</span>
              <span className="text-slate-400 text-sm">{workflow.runCount} runs</span>
            </div>
          </div>
        </div>
        
        <div className={`px-2 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(workflow.category)}`}>
          {workflow.category}
        </div>
      </div>

      {/* Description */}
      <p className="text-slate-300 text-sm mb-4 leading-relaxed">
        {workflow.description}
      </p>

      {/* Agents Preview */}
      <div className="mb-4">
        <h4 className="text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wide">
          Workflow Steps ({workflow.agents.length})
        </h4>
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {workflow.agents.map((agent, idx) => (
            <div key={idx} className="flex items-center gap-1 flex-shrink-0">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-sm">
                {agent.icon}
              </div>
              {idx < workflow.agents.length - 1 && (
                <div className="w-4 h-0.5 bg-gradient-to-r from-cyan-500 to-purple-500 mx-1"></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Metadata */}
      <div className="flex items-center justify-between mb-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="text-slate-400">⏱️ {workflow.estimatedTime}</span>
          <div className={`px-2 py-1 rounded border text-xs ${getDifficultyColor(workflow.difficulty)}`}>
            {workflow.difficulty}
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1 mb-4">
        {workflow.tags.slice(0, 3).map((tag, idx) => (
          <span 
            key={idx}
            className="px-2 py-1 bg-white/5 text-slate-400 text-xs rounded-md"
          >
            #{tag}
          </span>
        ))}
        {workflow.tags.length > 3 && (
          <span className="px-2 py-1 bg-white/5 text-slate-400 text-xs rounded-md">
            +{workflow.tags.length - 3}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onRun}
          className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-lg hover:scale-105 transition-all shadow-lg hover:shadow-purple-500/50"
        >
          🚀 Run Now
        </button>
        <button
          onClick={onPreview}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-slate-300 rounded-lg transition-all"
        >
          👁️
        </button>
      </div>
    </div>
  );
}