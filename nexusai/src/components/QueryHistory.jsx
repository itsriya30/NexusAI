export default function QueryHistory({ queries, onSelectQuery }) {
  if (!queries || queries.length === 0) {
    return (
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 mt-6">
        <h3 className="text-white font-bold text-xl mb-4 flex items-center gap-2">
          <span className="text-2xl">📜</span> Query History
        </h3>
        <p className="text-slate-400 text-center py-8">No previous queries yet. Ask your first question above!</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 mt-6">
      <h3 className="text-white font-bold text-xl mb-4 flex items-center gap-2">
        <span className="text-2xl">📜</span> Query History
      </h3>
      
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {queries.map((query, idx) => (
          <div 
            key={query.id}
            onClick={() => onSelectQuery && onSelectQuery(query)}
            className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-lg p-4 cursor-pointer transition-all duration-200 group"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-white font-medium group-hover:text-cyan-300 transition-colors">
                  "{query.question}"
                </p>
                <div className="flex items-center gap-3 mt-2 text-sm text-slate-400">
                  <span>{query.timestamp}</span>
                  {query.hasConflict && (
                    <span className="flex items-center gap-1 text-orange-400">
                      <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                      Conflict Detected
                    </span>
                  )}
                  {!query.hasConflict && (
                    <span className="flex items-center gap-1 text-green-400">
                      <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                      Consensus
                    </span>
                  )}
                </div>
              </div>
              <div className="text-slate-400 group-hover:text-cyan-300 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {queries.length >= 10 && (
        <div className="mt-4 text-center">
          <p className="text-slate-400 text-sm">Showing last 10 queries</p>
        </div>
      )}
    </div>
  );
}