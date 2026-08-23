import { useEffect, useState } from "react";
import "../App.css";
import Sidebar from "../components/Sidebar";

function AIAnalyst() {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load incidents
  useEffect(() => {
    fetch("http://127.0.0.1:8000/incidents")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch incidents");
        }

        return response.json();
      })
      .then((data) => {
        setIncidents(data);

        if (data.length > 0) {
          setSelectedIncident(data[0]);
        }
      })
      .catch((error) => {
        console.error("Failed to load incidents:", error);
      });
  }, []);

  // Run AI analysis when selected incident changes
  useEffect(() => {
    if (!selectedIncident) return;

    setLoading(true);
    setAnalysis(null);

    fetch(
      `http://127.0.0.1:8000/incidents/${selectedIncident.id}/investigate`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("AI investigation failed");
        }

        return response.json();
      })
      .then((data) => {
        setAnalysis(data.investigation);
        setLoading(false);
      })
      .catch((error) => {
        console.error("AI analysis failed:", error);
        setLoading(false);
      });
  }, [selectedIncident]);

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <div className="page-container">
          <header className="page-header">
            <div>
              <h1>AI Security Analyst</h1>
              <p>
                AI-powered investigation and threat intelligence analysis
              </p>
            </div>

            <div className="live-status">
              <span className="status-dot"></span>
              AI Analyst Online
            </div>
          </header>

          {/* INCIDENT SELECTION */}
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>Select Incident</h2>
                <p>Choose a security incident for AI analysis</p>
              </div>
            </div>

            <div className="incident-selector">
              {incidents.length === 0 ? (
                <div className="empty-state compact">
                  <h3>No incidents available</h3>
                  <p>AI Analyst is waiting for security incidents.</p>
                </div>
              ) : (
                incidents.map((incident) => (
                  <button
                    key={incident.id}
                    className={`incident-select-button ${
                      selectedIncident?.id === incident.id
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => setSelectedIncident(incident)}
                  >
                    <div>
                      <strong>{incident.title}</strong>
                      <span>Incident #{incident.id}</span>
                    </div>

                    <span
                      className={`severity ${incident.risk_level?.toLowerCase()}`}
                    >
                      {incident.risk_level}
                    </span>
                  </button>
                ))
              )}
            </div>
          </section>

          {/* AI ANALYSIS */}
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>AI Analysis</h2>
                <p>Automated threat investigation results</p>
              </div>

              {loading && <span className="live">ANALYZING</span>}
            </div>

            {loading ? (
              <div className="empty-state">
                <div className="empty-icon">AI</div>

                <h3>AI is analyzing the incident...</h3>

                <p>
                  Examining risk level, attack patterns and threat
                  intelligence.
                </p>
              </div>
            ) : analysis ? (
              <div className="investigation-result">
                <div className="investigation-item">
                  <span>Analyzed Incident</span>
                  <strong>{selectedIncident?.title}</strong>
                </div>

                <div className="investigation-item">
                  <span>Likely Attack</span>
                  <strong>{analysis.likely_attack}</strong>
                </div>

                <div className="investigation-item">
                  <span>Risk Score</span>
                  <strong>{analysis.risk_score}/100</strong>
                </div>

                <div className="investigation-item">
                  <span>Risk Level</span>

                  <strong
                    className={`severity ${analysis.risk_level?.toLowerCase()}`}
                  >
                    {analysis.risk_level}
                  </strong>
                </div>

                <div className="investigation-item">
                  <span>AI Threat Assessment</span>
                  <p>{analysis.summary}</p>
                </div>

                <div className="investigation-item">
                  <span>Recommended Response</span>
                  <p>{analysis.recommendation}</p>
                </div>

                <div className="investigation-item">
                  <span>MITRE ATT&CK Mapping</span>

                  <p>
                    <strong>
                      {analysis.mitre?.technique_id || "UNKNOWN"}
                    </strong>
                    {" — "}
                    {analysis.mitre?.technique_name ||
                      "Unknown Technique"}
                  </p>

                  <small>
                    Tactic:{" "}
                    {analysis.mitre?.tactic || "Unknown"}
                  </small>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">AI</div>

                <h3>Waiting for AI analysis</h3>

                <p>Select an incident to begin investigation.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default AIAnalyst;