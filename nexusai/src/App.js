import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ConsensusPage from './pages/ConsensusPage';
import WorkflowsPage from './pages/WorkflowsPage';
import DashboardPage from './pages/DashboardPage';
import HallOfFamePage from './pages/HallOfFamePage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/consensus" element={<ConsensusPage />} />
        <Route path="/workflows" element={<WorkflowsPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/hall-of-fame" element={<HallOfFamePage />} />
      </Routes>
    </Router>
  );
}

export default App;