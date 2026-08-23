import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../App.css";

function ModelPerformance() {
  const [incidents, setIncidents] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerformanceData = () => {
      Promise.all([
        fetch("http://127.0.0.1:8000/incidents").then((response) => {
          if (!response.ok) {
            throw new Error("Failed to fetch incidents");
          }
          return response.json();
        }),

        fetch("http://127.0.0.1:8000/events").then((response) => {
          if (!response.ok) {
            throw new Error("Failed to fetch events");
          }
          return response.json();
        }),
      ])
        .then(([incidentData, eventData]) => {
          setIncidents(incidentData);
          setEvents(eventData);
          setLoading(false);
        })
        .catch((error) => {
          console.error(
            "Failed to load model performance data:",
            error
          );
          setLoading(false);
        });
    };

    fetchPerformanceData();

    const interval = setInterval(
      fetchPerformanceData,
      5000
    );

    return () => clearInterval(interval);
  }, []);

  // Total incidents
  const totalIncidents = incidents.length;

  // Critical incidents
  const criticalIncidents = incidents.filter(
    (incident) =>
      incident.risk_level?.toUpperCase() === "CRITICAL"
  ).length;

  // High-risk incidents
  const highRiskIncidents = incidents.filter(
    (incident) =>
      incident.risk_level?.toUpperCase() === "HIGH"
  ).length;

  // Closed incidents
  const closedIncidents = incidents.filter(
    (incident) =>
      incident.status?.toUpperCase() === "CLOSED"
  ).length;

  // Open or investigating incidents
  const openIncidents = incidents.filter(
    (incident) =>
      incident.status?.toUpperCase() === "OPEN" ||
      incident.status?.toUpperCase() === "INVESTIGATING"
  ).length;

  // Detection rate
  const detectionRate =
    totalIncidents > 0
      ? Math.round(
          ((criticalIncidents + highRiskIncidents) /
            totalIncidents) *
            100
        )
      : 0;

  // Resolution rate
  const resolutionRate =
    totalIncidents > 0
      ? Math.round(
          (closedIncidents / totalIncidents) * 100
        )
      : 0;

  // Average risk score
  const averageRiskScore =
    totalIncidents > 0
      ? Math.round(
          incidents.reduce(
            (total, incident) =>
              total + (Number(incident.risk_score) || 0),
            0
          ) / totalIncidents
        )
      : 0;

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        {/* PAGE HEADER */}

        <header className="topbar">
          <div>
            <h1>Model Performance</h1>

            <p>
              Monitor AI detection and incident analysis
              performance
            </p>
          </div>

          <div className="backend">
            <span className="status-dot"></span>
            AI Model Active
          </div>
        </header>

        {/* PERFORMANCE CARDS */}

        <section className="cards">
          <div className="card">
            <span>Detection Rate</span>

            <strong>{detectionRate}%</strong>

            <small>
              High-risk threat detection
            </small>
          </div>

          <div className="card critical">
            <span>Average Risk Score</span>

            <strong>{averageRiskScore}</strong>

            <small>
              AI-generated incident risk
            </small>
          </div>

          <div className="card warning">
            <span>Resolution Rate</span>

            <strong>{resolutionRate}%</strong>

            <small>
              {closedIncidents} of {totalIncidents} incidents
              closed
            </small>
          </div>

          <div className="card success">
            <span>Events Processed</span>

            <strong>{events.length}</strong>

            <small>
              Security events analyzed
            </small>
          </div>
        </section>

        {/* PERFORMANCE METRICS */}

        <section className="dashboard-grid">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>AI Detection Performance</h2>

                <p>
                  Current performance of the threat
                  detection model
                </p>
              </div>

              <span className="live">LIVE</span>
            </div>

            {loading ? (
              <div className="empty-state">
                <div className="empty-icon">
                  AI
                </div>

                <h3>Loading model data...</h3>

                <p>
                  Retrieving AI performance information.
                </p>
              </div>
            ) : (
              <div className="performance-metrics">
                
                {/* DETECTION RATE */}

                <div className="performance-metric">
                  <div className="metric-header">
                    <span>
                      AI Threat Detection Rate
                    </span>

                    <strong>
                      {detectionRate}%
                    </strong>
                  </div>

                  <div className="performance-bar">
                    <div
                      className="performance-fill critical"
                      style={{
                        width: `${detectionRate}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* RESOLUTION RATE */}

                <div className="performance-metric">
                  <div className="metric-header">
                    <span>
                      Incident Resolution Rate
                    </span>

                    <strong>
                      {resolutionRate}%
                    </strong>
                  </div>

                  <div className="performance-bar">
                    <div
                      className="performance-fill success"
                      style={{
                        width: `${resolutionRate}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* RISK SCORE */}

                <div className="performance-metric">
                  <div className="metric-header">
                    <span>
                      Average AI Risk Score
                    </span>

                    <strong>
                      {averageRiskScore}/100
                    </strong>
                  </div>

                  <div className="performance-bar">
                    <div
                      className="performance-fill warning"
                      style={{
                        width: `${averageRiskScore}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* MODEL AVAILABILITY */}

                <div className="performance-metric">
                  <div className="metric-header">
                    <span>
                      AI Model Availability
                    </span>

                    <strong>
                      100%
                    </strong>
                  </div>

                  <div className="performance-bar">
                    <div
                      className="performance-fill success"
                      style={{
                        width: "100%",
                      }}
                    ></div>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* MODEL STATUS */}

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Model Status</h2>

                <p>
                  AI security analysis service health
                </p>
              </div>
            </div>

            <div className="investigation-result">
              <div className="investigation-item">
                <span>
                  Threat Detection Model
                </span>

                <strong className="model-status-active">
                  ACTIVE
                </strong>
              </div>

              <div className="investigation-item">
                <span>
                  Incident Investigation
                </span>

                <strong className="model-status-active">
                  OPERATIONAL
                </strong>
              </div>

              <div className="investigation-item">
                <span>
                  MITRE ATT&CK Mapping
                </span>

                <strong className="model-status-active">
                  ACTIVE
                </strong>
              </div>

              <div className="investigation-item">
                <span>
                  Analysis Engine
                </span>

                <strong className="model-status-active">
                  ONLINE
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* PERFORMANCE SUMMARY */}

        <section className="panel incidents-panel">
          <div className="panel-header">
            <div>
              <h2>Performance Summary</h2>

              <p>
                Overview of AI-SOC security analysis results
              </p>
            </div>
          </div>

          <div className="investigation-result">
            <div className="investigation-item">
              <span>
                Security Events Processed
              </span>

              <strong>
                {events.length}
              </strong>
            </div>

            <div className="investigation-item">
              <span>
                Incidents Detected
              </span>

              <strong>
                {totalIncidents}
              </strong>
            </div>

            <div className="investigation-item">
              <span>
                Critical Incidents
              </span>

              <strong>
                {criticalIncidents}
              </strong>
            </div>

            <div className="investigation-item">
              <span>
                High Risk Incidents
              </span>

              <strong>
                {highRiskIncidents}
              </strong>
            </div>

            <div className="investigation-item">
              <span>
                Open Investigations
              </span>

              <strong>
                {openIncidents}
              </strong>
            </div>

            <div className="investigation-item">
              <span>
                Resolved Incidents
              </span>

              <strong>
                {closedIncidents}
              </strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ModelPerformance;