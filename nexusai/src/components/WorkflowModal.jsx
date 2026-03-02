import { useState } from 'react';

export default function WorkflowModal({ workflow, onClose, onRun }) {
  const [input, setInput] = useState('');
  const handleRun = () => {
    if (!input.trim()) return;
    onRun(input);
  };

  const isRunning = workflow.status === 'running';
  const isCompleted = workflow.status === 'completed';
  const currentStep = workflow.currentStep || 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-slate-900 to-purple-900/50 border border-white/20 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{workflow.icon}</div>
            <div>
              <h2 className="text-2xl font-bold text-white">{workflow.name}</h2>
              <p className="text-slate-300">{workflow.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-all"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {/* Workflow Steps Preview */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-white mb-4">Workflow Steps</h3>
            <div className="grid gap-3">
              {workflow.agents.map((agent, idx) => (
                <div 
                  key={idx}
                  className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${
                    isRunning && currentStep === idx
                      ? 'bg-blue-500/20 border-blue-500/50 animate-pulse'
                      : isRunning && currentStep > idx
                      ? 'bg-green-500/20 border-green-500/50'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                      isRunning && currentStep === idx
                        ? 'bg-blue-500 text-white'
                        : isRunning && currentStep > idx
                        ? 'bg-green-500 text-white'
                        : 'bg-white/10 text-slate-300'
                    }`}>
                      {isRunning && currentStep > idx ? '✓' : agent.icon}
                    </div>
                    <div className="text-slate-400 font-mono text-sm">
                      Step {idx + 1}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-semibold">{agent.name}</h4>
                    <p className="text-slate-400 text-sm">{agent.prompt}</p>
                  </div>
                  {isRunning && currentStep === idx && (
                    <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                  )}
                  {isRunning && currentStep > idx && (
                    <div className="text-green-400">✓</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Input Section */}
          {!isRunning && !isCompleted && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white mb-4">Input</h3>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter your input for this workflow..."
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all resize-none"
                rows={4}
              />
            </div>
          )}

          {/* Running Status */}
          {isRunning && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white mb-4">Execution Status</h3>
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                  <span className="text-blue-300 font-semibold">
                    Running Step {currentStep + 1}: {workflow.agents[currentStep]?.name}
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${((currentStep + 1) / workflow.agents.length) * 100}%` }}
                  ></div>
                </div>
                <div className="text-slate-400 text-sm mt-2">
                  Progress: {currentStep + 1} of {workflow.agents.length} steps
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {isCompleted && workflow.result && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white mb-4">Results</h3>
              <div className="space-y-4">
                {workflow.result.steps.map((step, idx) => (
                  <div key={idx} className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-green-400">✓</span>
                      <span className="text-white font-semibold">{step.agent}</span>
                      <span className="text-slate-400 text-sm">({step.duration})</span>
                    </div>
                    <p className="text-slate-300 text-sm">{step.output}</p>
                  </div>
                ))}
                
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                  <h4 className="text-purple-300 font-semibold mb-2">Final Output</h4>
                  <p className="text-white">{workflow.result.finalOutput}</p>
                  <div className="text-slate-400 text-sm mt-2">
                    Total execution time: {workflow.result.totalTime}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {!isRunning && !isCompleted && (
              <button
                onClick={handleRun}
                disabled={!input.trim()}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                🚀 Run Workflow
              </button>
            )}
            
            {isCompleted && (
              <button
                onClick={() => window.location.reload()}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-lg hover:scale-105 transition-all shadow-lg"
              >
                🔄 Run Again
              </button>
            )}
            
            <button
              onClick={onClose}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-slate-300 rounded-lg transition-all"
            >
              {isCompleted ? 'Close' : 'Cancel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}