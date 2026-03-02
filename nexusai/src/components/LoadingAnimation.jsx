export default function LoadingAnimation() {
  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 mt-6">
      <div className="text-center">
        <div className="flex justify-center items-center gap-4 mb-6">
          <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" style={{animationDelay: '0.2s'}}></div>
          <div className="w-12 h-12 border-4 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" style={{animationDelay: '0.4s'}}></div>
        </div>
        
        <h3 className="text-white font-bold text-xl mb-4">AI Models Processing...</h3>
        
        <div className="space-y-3 text-slate-300">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></div>
            <span>Gemini analyzing question...</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
            <span>Llama generating response...</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
            <span>Judge evaluating consensus...</span>
          </div>
        </div>
        
        <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-300 text-sm">
            💡 This usually takes 2-4 seconds. Complex questions may take longer for thorough analysis.
          </p>
        </div>
      </div>
    </div>
  );
}