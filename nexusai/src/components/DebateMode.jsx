import { useState, useEffect } from 'react';

export default function DebateMode({ messages }) {
  const [visibleMessages, setVisibleMessages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    const timer = setInterval(() => {
      if (currentIndex < messages.length) {
        setVisibleMessages(prev => [...prev, messages[currentIndex]]);
        setCurrentIndex(prev => prev + 1);
      } else {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [messages, currentIndex]);

  const getSpeakerColor = (speaker) => {
    switch (speaker.toLowerCase()) {
      case 'gemini': return 'bg-blue-500/20 border-blue-500/40 text-blue-300';
      case 'llama': return 'bg-green-500/20 border-green-500/40 text-green-300';
      case 'judge': return 'bg-purple-500/20 border-purple-500/40 text-purple-300';
      default: return 'bg-gray-500/20 border-gray-500/40 text-gray-300';
    }
  };

  const getSpeakerIcon = (speaker) => {
    switch (speaker.toLowerCase()) {
      case 'gemini': return '🤖';
      case 'llama': return '🦙';
      case 'judge': return '⚖️';
      default: return '💬';
    }
  };

  if (!messages || messages.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-2xl p-6 mt-6">
      <h3 className="text-purple-400 font-bold text-xl mb-6 flex items-center gap-2">
        <span className="text-2xl">🎭</span> Live Debate Mode
      </h3>
      
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {visibleMessages.map((message, idx) => (
          <div 
            key={idx}
            className={`${getSpeakerColor(message.speaker)} border rounded-lg p-4 animate-fade-in`}
            style={{animationDelay: `${idx * 0.1}s`}}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{getSpeakerIcon(message.speaker)}</span>
                <span className="font-bold">{message.speaker}</span>
              </div>
              <span className="text-sm opacity-70">{message.timestamp}</span>
            </div>
            <p className="text-white">{message.message}</p>
          </div>
        ))}
        
        {currentIndex < messages.length && (
          <div className="flex items-center gap-2 text-slate-400 animate-pulse">
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            <span className="ml-2">AI is typing...</span>
          </div>
        )}
      </div>
      
      {currentIndex >= messages.length && (
        <div className="mt-4 bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-center">
          <p className="text-green-400 font-semibold">✅ Debate Complete</p>
        </div>
      )}
    </div>
  );
}