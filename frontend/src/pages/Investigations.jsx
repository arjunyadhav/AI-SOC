import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../App.css";

function Investigations() {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [investigation, setInvestigation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [investigating, setInvestigating] = useState(false);

  // Fetch all incidents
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

        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch incidents:", error);
        setLoading(false);
      });
  }, []);

  // Fetch AI investigation when selected incident changes
  useEffect(() => {
    if (!selectedIncident) return;

    setInvestigation(null);
    setInvestigating(true);

    fetch(
      `http://127.0.0.1:8000/incidents/${selectedIncident.id}/investigate`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Investigation failed");
        }

        return response.json();
      })
      .then((data) => {
        setInvestigation(data.investigation);
        setInvestigating(false);
      })
      .catch((error) => {
        console.error("Investigation failed:", error);
        setInvestigating(false);
      });
  }, [selectedIncident]);

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <div className="page-container">
          <header className="page-header">
            <div>
              <h1>AI Investigations</h1>
              <p>Automated security incident analysis</p>
            </div>

            <div className="live-status">
              <span className="status-dot"></span>
              AI Analyst Online
            </div>
          </header>

          <section className="dashboard-grid">
            {/* Incident Selector */}
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2>Select Incident</h2>
                  <p>Choose an incident for AI investigation</p>
                </div>

                <span className="live">LIVE</span>
              </div>

              <div className="incidents-list">
                {loading ? (
                  <div className="empty-state">
                    <div className="empty-icon">⌁</div>
                    <h3>Loading incidents...</h3>
                    <p>Retrieving security incidents.</p>
                  </div>
                ) : incidents.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">⚠</div>
                    <h3>No incidents available</h3>
                    <p>No security incidents have been detected.</p>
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

                        <span>
                          Incident #{incident.id}
                        </span>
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
            </div>

            {/* Investigation Result */}
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2>AI Investigation Result</h2>
                  <p>Automated threat analysis</p>
                </div>

                {investigating && (
                  <span className="live">
                    ANALYZING
                  </span>
                )}
              </div>

              {!selectedIncident ? (
                <div className="empty-state">
                  <div className="empty-icon">AI</div>

                  <h3>Select an incident</h3>

                  <p>
                    Choose an incident to start the AI investigation.
                  </p>
                </div>
              ) : investigating ? (
                <div className="empty-state">
                  <div className="empty-icon">AI</div>

                  <h3>Analyzing incident...</h3>

                  <p>
                    AI Analyst is investigating the selected security incident.
                  </p>
                </div>
              ) : investigation ? (
                <div className="investigation-result">
                  <div className="investigation-item">
                    <span>Analyzed Incident</span>

                    <strong>
                      {selectedIncident.title}
                    </strong>
                  </div>

                  <div className="investigation-item">
                    <span>Likely Attack</span>

                    <strong>
                      {investigation.likely_attack}
                    </strong>
                  </div>

                  <div className="investigation-item">
                    <span>Risk Score</span>

                    <strong>
                      {investigation.risk_score}/100
                    </strong>
                  </div>

                  <div className="investigation-item">
                    <span>Risk Level</span>

                    <strong
                      className={`severity ${investigation.risk_level?.toLowerCase()}`}
                    >
                      {investigation.risk_level}
                    </strong>
                  </div>

                  <div className="investigation-item">
                    <span>AI Threat Assessment</span>

                    <p>
                      {investigation.summary}
                    </p>
                  </div>

                  <div className="investigation-item">
                    <span>Recommended Response</span>

                    <p>
                      {investigation.recommendation}
                    </p>
                  </div>

                  <div className="investigation-item">
                    <span>MITRE ATT&CK Mapping</span>

                    <p>
                      <strong>
                        {investigation.mitre?.technique_id ||
                          "UNKNOWN"}
                      </strong>

                      {" — "}

                      {investigation.mitre?.technique_name ||
                        "Unknown Technique"}
                    </p>

                    <small>
                      Tactic:{" "}
                      {investigation.mitre?.tactic ||
                        "Unknown"}
                    </small>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">AI</div>

                  <h3>Investigation unavailable</h3>

                  <p>
                    AI analysis could not be completed for this incident.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Investigations;