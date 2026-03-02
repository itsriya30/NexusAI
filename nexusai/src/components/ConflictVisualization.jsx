export default function ConflictVisualization({ conflicts }) {
  if (!conflicts || conflicts.length === 0) return null;

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'bg-red-500/20 border-red-500/50 text-red-300';
      case 'medium': return 'bg-orange-500/20 border-orange-500/50 text-orange-300';
      case 'low': return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300';
      default: return 'bg-gray-500/20 border-gray-500/50 text-gray-300';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high': return '🔥';
      case 'medium': return '⚠️';
      case 'low': return '💡';
      default: return '❓';
    }
  };

  return (
    <div className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-2xl p-6 mt-6">
      <h3 className="text-red-400 font-bold text-xl mb-4 flex items-center gap-2">
        <span className="text-2xl">🔥</span> Conflict Visualization
      </h3>
      
      <div className="space-y-4">
        {conflicts.map((conflict, idx) => (
          <div 
            key={idx}
            className={`${getSeverityColor(conflict.severity)} border rounded-lg p-4 transition-all hover:scale-[1.02]`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{getSeverityIcon(conflict.severity)}</span>
                <span className="font-semibold capitalize">{conflict.severity} Conflict</span>
              </div>
              <div className="flex gap-1">
                {conflict.models.map((model, modelIdx) => (
                  <span 
                    key={modelIdx}
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      model === 'gemini' ? 'bg-blue-500/30 text-blue-300' : 
                      model === 'llama' ? 'bg-green-500/30 text-green-300' : 
                      'bg-purple-500/30 text-purple-300'
                    }`}
                  >
                    {model.charAt(0).toUpperCase() + model.slice(1)}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-white font-medium">{conflict.text}</p>
          </div>
        ))}
      </div>
      
      <div className="mt-6 bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
        <p className="text-orange-300 font-semibold flex items-center gap-2">
          <span>💡</span> 
          These conflicts highlight areas where AI models interpret information differently. 
          The Judge AI considers all perspectives to provide the most accurate answer.
        </p>
      </div>
    </div>
  );
}