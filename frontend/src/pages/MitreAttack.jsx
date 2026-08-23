import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../App.css";

function MitreAttack() {
  const [incidents, setIncidents] = useState([]);
  const [mitreData, setMitreData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMitreData = async () => {
      try {
        setLoading(true);

        // Fetch all incidents
        const incidentsResponse = await fetch(
          "http://127.0.0.1:8000/incidents"
        );

        if (!incidentsResponse.ok) {
          throw new Error("Failed to fetch incidents");
        }

        const incidentsData = await incidentsResponse.json();

        setIncidents(incidentsData);

        // Investigate every incident
        const results = await Promise.all(
          incidentsData.map(async (incident) => {
            try {
              const response = await fetch(
                `http://127.0.0.1:8000/incidents/${incident.id}/investigate`
              );

              if (!response.ok) {
                return null;
              }

              const data = await response.json();

              return {
                incident: incident,
                mitre: data.investigation?.mitre,
                likelyAttack: data.investigation?.likely_attack,
              };
            } catch (error) {
              console.error(
                `Failed to investigate incident ${incident.id}:`,
                error
              );

              return null;
            }
          })
        );

        const validResults = results.filter(
          (item) => item !== null && item.mitre
        );

        setMitreData(validResults);

      } catch (error) {
        console.error("Failed to load MITRE data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadMitreData();
  }, []);

  const mappedTechniques = mitreData.filter(
    (item) =>
      item.mitre?.technique_id &&
      item.mitre.technique_id !== "UNKNOWN"
  ).length;

  const uniqueTactics = new Set(
    mitreData
      .map((item) => item.mitre?.tactic)
      .filter(
        (tactic) =>
          tactic &&
          tactic.toUpperCase() !== "UNKNOWN"
      )
  ).size;

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <div className="page-container">

          <header className="page-header">
            <div>
              <h1>MITRE ATT&CK</h1>
              <p>
                Map detected threats to MITRE ATT&CK techniques
              </p>
            </div>

            <div className="live-status">
              <span className="status-dot"></span>
              ATT&CK Analysis Active
            </div>
          </header>

          {/* Statistics Cards */}
          <section className="cards">

            <div className="card">
              <span>Total Incidents</span>
              <strong>{incidents.length}</strong>
              <small>Analyzed security incidents</small>
            </div>

            <div className="card critical">
              <span>Mapped Techniques</span>
              <strong>{mappedTechniques}</strong>
              <small>MITRE techniques detected</small>
            </div>

            <div className="card warning">
              <span>Unique Tactics</span>
              <strong>{uniqueTactics}</strong>
              <small>Attack tactics identified</small>
            </div>

            <div className="card success">
              <span>Analysis Status</span>
              <strong>ACTIVE</strong>
              <small>AI MITRE mapping operational</small>
            </div>

          </section>

          {/* MITRE Techniques */}
          <section className="panel">

            <div className="panel-header">
              <div>
                <h2>Detected MITRE Techniques</h2>
                <p>
                  AI-mapped techniques from security incidents
                </p>
              </div>

              <span className="live">LIVE</span>
            </div>

            {loading ? (

              <div className="empty-state">
                <div className="empty-icon">AI</div>
                <h3>Analyzing threats...</h3>
                <p>
                  Loading MITRE ATT&CK intelligence.
                </p>
              </div>

            ) : mitreData.length === 0 ? (

              <div className="empty-state">
                <div className="empty-icon">⚠</div>
                <h3>No MITRE techniques found</h3>
                <p>
                  No incidents are currently mapped to ATT&CK
                  techniques.
                </p>
              </div>

            ) : (

              <div className="incidents-list">

                {mitreData.map((item) => (

                  <div
                    className="incident-item"
                    key={item.incident.id}
                  >

                    <div className="incident-main">

                      <strong>
                        {item.incident.title}
                      </strong>

                      <span>
                        Incident ID: #{item.incident.id}
                      </span>

                    </div>

                    <div className="incident-details">

                      <span>
                        Technique ID:{" "}
                        <strong>
                          {item.mitre?.technique_id}
                        </strong>
                      </span>

                      <span>
                        Technique:{" "}
                        <strong>
                          {item.mitre?.technique_name}
                        </strong>
                      </span>

                      <span>
                        Tactic:{" "}
                        <strong>
                          {item.mitre?.tactic}
                        </strong>
                      </span>

                      <span>
                        Attack:{" "}
                        <strong>
                          {item.likelyAttack}
                        </strong>
                      </span>

                    </div>

                    <div className="incident-actions">

                      <span
                        className={`severity ${item.incident.risk_level?.toLowerCase()}`}
                      >
                        {item.incident.risk_level}
                      </span>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </section>

        </div>
      </main>
    </div>
  );
}

export default MitreAttack;