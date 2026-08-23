import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import Investigations from "./pages/Investigations";
import ThreatIntelligence from "./pages/ThreatIntelligence";
import MitreAttack from "./pages/MitreAttack";
import AIAnalyst from "./pages/AIAnalyst";
import ModelPerformance from "./pages/ModelPerformance";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/investigations" element={<Investigations />} />
        <Route path="/threat-intelligence" element={<ThreatIntelligence />} />
        <Route path="/mitre" element={<MitreAttack />} />
        <Route path="/ai-analyst" element={<AIAnalyst />} />
        <Route path="/model-performance" element={<ModelPerformance />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;