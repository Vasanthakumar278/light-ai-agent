import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ManualMode from './pages/ManualMode';
import AutomaticMode from './pages/AutomaticMode';
import Analytics from './pages/Analytics';
import DemoSimulation from './pages/DemoSimulation';
import TrendHub from './pages/TrendHub';
import About from './pages/About';
import PosterScheduler from './pages/PosterScheduler';
import InteractiveMode from './pages/InteractiveMode';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/*" element={
          <div className="app-layout">
            <Sidebar />
            <main className="app-main">
              <Routes>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="manual" element={<ManualMode />} />
                <Route path="automatic" element={<AutomaticMode />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="demo" element={<DemoSimulation />} />
                <Route path="trends" element={<TrendHub />} />
                <Route path="about" element={<About />} />
                <Route path="poster-scheduler" element={<PosterScheduler />} />
                <Route path="interactive" element={<InteractiveMode />} />
              </Routes>
            </main>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
