import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  return (
    <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center relative z-50">
      <Link to="/" className="text-2xl font-black bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
        NexusAI
      </Link>
      
      <div className="hidden md:flex gap-8 text-slate-300">
        <Link 
          to="/consensus" 
          className={`hover:text-cyan-300 transition-colors ${isActive('/consensus') ? 'text-cyan-300' : ''}`}
        >
          Consensus Engine
        </Link>
        <Link 
          to="/workflows" 
          className={`hover:text-cyan-300 transition-colors ${isActive('/workflows') ? 'text-cyan-300' : ''}`}
        >
          Workflows
        </Link>
        <Link 
          to="/dashboard" 
          className={`hover:text-cyan-300 transition-colors ${isActive('/dashboard') ? 'text-cyan-300' : ''}`}
        >
          Dashboard
        </Link>
        <Link 
          to="/hall-of-fame" 
          className={`hover:text-cyan-300 transition-colors ${isActive('/hall-of-fame') ? 'text-cyan-300' : ''}`}
        >
          Hall of Fame
        </Link>
      </div>
      
      <Link
        to="/consensus"
        className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold rounded-lg hover:scale-105 transition-all"
      >
        Try Demo
      </Link>
    </nav>
  );
}