import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend unavailable");
        }
        return response.json();
      })
      .then((data) => {
        setBackendStatus(data.status);
      })
      .catch(() => {
        setBackendStatus("offline");
      });
  }, []);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">A</div>
          <div>
            <h2>AI-SOC</h2>
            <span>Security Intelligence</span>
          </div>
        </div>

        <nav>
          <a className="active">Dashboard</a>
          <a>Incidents</a>
          <a>Investigations</a>
          <a>Threat Intelligence</a>
          <a>MITRE ATT&CK</a>
          <a>AI Analyst</a>
          <a>Model Performance</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            System Online
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>Security Operations Center</h1>
            <p>AI-powered threat monitoring and investigation</p>
          </div>

          <div className="backend">
            <span className="status-dot"></span>
            API: {backendStatus}
          </div>
        </header>

        <section className="cards">
          <div className="card">
            <span>Total Incidents</span>
            <strong>0</strong>
            <small>Awaiting security logs</small>
          </div>

          <div className="card critical">
            <span>Critical Threats</span>
            <strong>0</strong>
            <small>No critical incidents</small>
          </div>

          <div className="card warning">
            <span>Investigations</span>
            <strong>0</strong>
            <small>AI investigations pending</small>
          </div>

          <div className="card success">
            <span>System Status</span>
            <strong>ONLINE</strong>
            <small>All core services operational</small>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Threat Activity</h2>
                <p>Real-time security event monitoring</p>
              </div>
              <span className="live">LIVE</span>
            </div>

            <div className="empty-state">
              <div className="empty-icon">⌁</div>
              <h3>No security events yet</h3>
              <p>
                Security events will appear here once the log ingestion
                system is connected.
              </p>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>AI Investigation</h2>
                <p>Automated incident analysis</p>
              </div>
            </div>

            <div className="empty-state">
              <div className="empty-icon">AI</div>
              <h3>AI Analyst Ready</h3>
              <p>
                The investigation agent will analyze suspicious incidents
                and provide evidence-based explanations.
              </p>
            </div>
          </div>
        </section>

        <section className="panel incidents-panel">
          <div className="panel-header">
            <div>
              <h2>Recent Incidents</h2>
              <p>Latest detected security incidents</p>
            </div>
          </div>

          <div className="empty-state compact">
            <h3>No incidents detected</h3>
            <p>
              Connect the security log engine to begin monitoring.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;