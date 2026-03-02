export default function JudgeVerdict({ data }) {
  const getWinnerColor = (winner) => {
    switch (winner.toLowerCase()) {
      case 'gemini': return 'text-blue-400';
      case 'llama': return 'text-green-400';
      default: return 'text-purple-400';
    }
  };

  const getWinnerIcon = (winner) => {
    switch (winner.toLowerCase()) {
      case 'gemini': return '🤖';
      case 'llama': return '🦙';
      default: return '⚖️';
    }
  };

  return (
    <div className="bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-orange-500/20 border-2 border-purple-500/50 rounded-2xl p-6 hover:scale-[1.02] transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-purple-300 font-bold text-xl flex items-center gap-2">
          <span className="text-2xl">⚖️</span>
          Judge AI Verdict
        </h3>
        <div className="text-right">
          <div className="text-2xl font-black text-purple-400">
            {data.confidence}%
          </div>
          <div className="text-slate-400 text-sm">Confidence</div>
        </div>
      </div>
      
      {/* Winner Announcement */}
      <div className="bg-white/10 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl">{getWinnerIcon(data.winner)}</span>
          <span className={`font-bold text-xl ${getWinnerColor(data.winner)}`}>
            {data.winner.charAt(0).toUpperCase() + data.winner.slice(1)} Wins!
          </span>
          <div className="flex-1"></div>
          <div className="bg-yellow-500/20 border border-yellow-500/40 px-3 py-1 rounded-full">
            <span className="text-yellow-300 font-semibold text-sm">👑 Winner</span>
          </div>
        </div>
        <p className="text-white text-lg font-semibold">{data.verdict}</p>
      </div>
      
      {/* Reasoning */}
      <div className="mb-4">
        <h4 className="text-slate-300 font-semibold mb-2">Judge Reasoning:</h4>
        <p className="text-slate-200 leading-relaxed">{data.reasoning}</p>
      </div>
      
      {/* Confidence Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-slate-300 text-sm">Judge Confidence</span>
          <span className="text-purple-400 font-bold">{data.confidence}%</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-1000 ease-out"
            style={{width: `${data.confidence}%`}}
          ></div>
        </div>
      </div>
      
      {/* Conflict Points */}
      {data.conflictPoints && data.conflictPoints.length > 0 && (
        <div>
          <h4 className="text-slate-300 font-semibold mb-2 text-sm">Key Conflict Points:</h4>
          <div className="flex flex-wrap gap-2">
            {data.conflictPoints.map((point, idx) => (
              <span 
                key={idx}
                className="bg-orange-500/20 border border-orange-500/40 text-orange-300 px-3 py-1 rounded-full text-sm font-medium"
              >
                {point}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}