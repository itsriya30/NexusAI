export default function ModelResponse({ model, data }) {
  const getModelColor = (modelName) => {
    switch (modelName.toLowerCase()) {
      case 'gemini': return {
        bg: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20',
        border: 'border-blue-500/40',
        text: 'text-blue-300',
        progress: 'from-blue-500 to-cyan-500'
      };
      case 'llama': return {
        bg: 'bg-gradient-to-br from-green-500/20 to-emerald-500/20',
        border: 'border-green-500/40',
        text: 'text-green-300',
        progress: 'from-green-500 to-emerald-500'
      };
      default: return {
        bg: 'bg-gradient-to-br from-gray-500/20 to-slate-500/20',
        border: 'border-gray-500/40',
        text: 'text-gray-300',
        progress: 'from-gray-500 to-slate-500'
      };
    }
  };

  const getModelIcon = (modelName) => {
    switch (modelName.toLowerCase()) {
      case 'gemini': return '🤖';
      case 'llama': return '🦙';
      default: return '🤖';
    }
  };

  const colors = getModelColor(model);

  return (
    <div className={`${colors.bg} border ${colors.border} rounded-2xl p-6 hover:scale-[1.02] transition-all duration-300`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`${colors.text} font-bold text-xl flex items-center gap-2`}>
          <span className="text-2xl">{getModelIcon(model)}</span>
          {model}
        </h3>
        <div className="text-right">
          <div className={`text-2xl font-black ${colors.text}`}>
            {data.confidence}%
          </div>
          <div className="text-slate-400 text-sm">Confidence</div>
        </div>
      </div>
      
      <div className="mb-4">
        <p className="text-white text-lg leading-relaxed">{data.answer}</p>
      </div>
      
      {/* Confidence Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-slate-300 text-sm">Confidence Level</span>
          <span className={`${colors.text} font-bold`}>{data.confidence}%</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-3">
          <div 
            className={`bg-gradient-to-r ${colors.progress} h-3 rounded-full transition-all duration-1000 ease-out`}
            style={{width: `${data.confidence}%`}}
          ></div>
        </div>
      </div>
      
      {/* Sentence Analysis */}
      {data.sentences && data.sentences.length > 0 && (
        <div>
          <h4 className="text-slate-300 font-semibold mb-2 text-sm">Sentence Analysis:</h4>
          <div className="space-y-2">
            {data.sentences.map((sentence, idx) => (
              <div 
                key={idx}
                className={`p-2 rounded-lg text-sm ${
                  sentence.conflict 
                    ? 'bg-red-500/20 border border-red-500/40 text-red-200' 
                    : 'bg-green-500/20 border border-green-500/40 text-green-200'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-xs mt-0.5">
                    {sentence.conflict ? '⚠️' : '✅'}
                  </span>
                  <span>{sentence.text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}