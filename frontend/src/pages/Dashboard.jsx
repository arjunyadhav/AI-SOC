import Sidebar from "../components/Sidebar";
import { useEffect, useState } from "react";
import "../App.css";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

function Dashboard() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [incidents, setIncidents] = useState([]);
  const [events, setEvents] = useState([]);
  const [investigation, setInvestigation] = useState(null);

  const totalIncidents = incidents.length;

  // THREAT SEVERITY DATA
  const severityData = [
    {
      name: "Critical",
      value: events.filter(
        (event) => event.severity?.toUpperCase() === "CRITICAL"
      ).length,
      color: "#ef4444",
    },
    {
      name: "High",
      value: events.filter(
        (event) => event.severity?.toUpperCase() === "HIGH"
      ).length,
      color: "#f97316",
    },
    {
      name: "Medium",
      value: events.filter(
        (event) => event.severity?.toUpperCase() === "MEDIUM"
      ).length,
      color: "#eab308",
    },
    {
      name: "Low",
      value: events.filter(
        (event) => event.severity?.toUpperCase() === "LOW"
      ).length,
      color: "#22c55e",
    },
  ];

  // SECURITY EVENTS TREND DATA
  const eventTrendData = events
    .slice()
    .reverse()
    .map((event, index) => ({
      name: `Event ${index + 1}`,
      events: index + 1,
    }));

  // INCIDENT STATUS DATA
  const incidentStatusData = [
    {
      name: "Open",
      value: incidents.filter(
        (incident) => incident.status?.toUpperCase() === "OPEN"
      ).length,
      color: "#22c55e",
    },
    {
      name: "Investigating",
      value: incidents.filter(
        (incident) =>
          incident.status?.toUpperCase() === "INVESTIGATING"
      ).length,
      color: "#f59e0b",
    },
    {
      name: "Closed",
      value: incidents.filter(
        (incident) => incident.status?.toUpperCase() === "CLOSED"
      ).length,
      color: "#3b82f6",
    },
  ];

  const criticalThreats = incidents.filter(
    (incident) =>
      incident.risk_level?.toUpperCase() === "CRITICAL"
  ).length;

  const totalInvestigations = incidents.filter(
    (incident) =>
      incident.status?.toUpperCase() === "OPEN" ||
      incident.status?.toUpperCase() === "INVESTIGATING"
  ).length;

  // UPDATE INCIDENT STATUS
  const updateIncidentStatus = (incidentId, newStatus) => {
    fetch(
      `http://127.0.0.1:8000/incidents/${incidentId}/status?status=${newStatus}`,
      {
        method: "PUT",
      }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to update incident status");
        }

        return response.json();
      })
      .then(() => {
        setIncidents((currentIncidents) =>
          currentIncidents.map((incident) =>
            incident.id === incidentId
              ? { ...incident, status: newStatus }
              : incident
          )
        );
      })
      .catch((error) => {
        console.error("Status update failed:", error);
      });
  };

  // FETCH DATA
  useEffect(() => {
    const fetchDashboardData = () => {
      // BACKEND HEALTH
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

      // INCIDENTS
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
            const latestIncident = data[0];

            fetch(
              `http://127.0.0.1:8000/incidents/${latestIncident.id}/investigate`
            )
              .then((response) => {
                if (!response.ok) {
                  throw new Error("Investigation failed");
                }

                return response.json();
              })
              .then((result) => {
                setInvestigation(result.investigation);
              })
              .catch((error) => {
                console.error("Investigation failed:", error);
              });
          } else {
            setInvestigation(null);
          }
        })
        .catch((error) => {
          console.error("Failed to fetch incidents:", error);
          setIncidents([]);
          setInvestigation(null);
        });

      // SECURITY EVENTS
      fetch("http://127.0.0.1:8000/events")
        .then((response) => {
          if (!response.ok) {
            throw new Error("Events unavailable");
          }

          return response.json();
        })
        .then((data) => {
          setEvents(data);
        })
        .catch((error) => {
          console.error("Failed to fetch events:", error);
          setEvents([]);
        });
    };

    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        {/* HEADER */}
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

        {/* SUMMARY CARDS */}
        <section className="cards">
          <div className="card">
            <span>Total Incidents</span>
            <strong>{totalIncidents}</strong>
            <small>Awaiting security logs</small>
          </div>

          <div className="card critical">
            <span>Critical Threats</span>
            <strong>{criticalThreats}</strong>

            <small>
              {criticalThreats === 0
                ? "No critical incidents"
                : `${criticalThreats} critical incident${
                    criticalThreats > 1 ? "s" : ""
                  } detected`}
            </small>
          </div>

          <div className="card warning">
            <span>Investigations</span>
            <strong>{totalInvestigations}</strong>
            <small>AI investigations available</small>
          </div>

          <div className="card success">
            <span>System Status</span>
            <strong>ONLINE</strong>
            <small>All core services operational</small>
          </div>
        </section>

        {/* THREAT ACTIVITY + AI INVESTIGATION */}
        <section className="dashboard-grid">
          {/* THREAT ACTIVITY */}
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Threat Activity</h2>
                <p>Real-time security event monitoring</p>
              </div>

              <span className="live">LIVE</span>
            </div>

            <div className="events-list">
              {events.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">⌁</div>
                  <h3>No security events yet</h3>
                  <p>No security events have been detected.</p>
                </div>
              ) : (
                events.map((event) => (
                  <div className="event-item" key={event.id}>
                    <div className="event-main">
                      <strong>{event.event_type}</strong>
                      <span>{event.message}</span>
                    </div>

                    <div className="event-details">
                      <span>{event.source_ip}</span>
                      <span>{event.username}</span>

                      <span
                        className={`severity ${event.severity?.toLowerCase()}`}
                      >
                        {event.severity}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* AI INVESTIGATION */}
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>AI Investigation</h2>
                <p>Automated incident analysis</p>
              </div>
            </div>

            {investigation ? (
              <div className="investigation-result">
                <div className="investigation-item">
                  <span>Likely Attack</span>
                  <strong>{investigation.likely_attack}</strong>
                </div>

                <div className="investigation-item">
                  <span>Risk Score</span>
                  <strong>{investigation.risk_score}</strong>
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
                  <span>AI Summary</span>
                  <p>{investigation.summary}</p>
                </div>

                <div className="investigation-item">
                  <span>Recommended Action</span>
                  <p>{investigation.recommendation}</p>
                </div>

                <div className="investigation-item">
                  <span>MITRE ATT&CK Technique</span>

                  <p>
                    <strong>
                      {investigation.mitre?.technique_id}
                    </strong>
                    {" — "}
                    {investigation.mitre?.technique_name}
                  </p>

                  <small>
                    Tactic: {investigation.mitre?.tactic}
                  </small>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">AI</div>
                <h3>Analyzing incidents...</h3>
                <p>AI Analyst is waiting for investigation data.</p>
              </div>
            )}
          </div>
        </section>

        {/* RECENT INCIDENTS */}
        <section className="panel incidents-panel">
          <div className="panel-header">
            <div>
              <h2>Recent Incidents</h2>
              <p>Latest detected security incidents</p>
            </div>
          </div>

          <div className="incidents-list">
            {incidents.length === 0 ? (
              <div className="empty-state compact">
                <h3>No incidents detected</h3>
                <p>No security incidents have been detected.</p>
              </div>
            ) : (
              incidents.map((incident) => (
                <div className="incident-item" key={incident.id}>
                  <div className="incident-main">
                    <strong>{incident.title}</strong>
                    <span>Incident ID: #{incident.id}</span>
                  </div>

                  <div className="incident-details">
                    <span>
                      Risk Score: {incident.risk_score}
                    </span>

                    <span
                      className={`severity ${incident.risk_level?.toLowerCase()}`}
                    >
                      {incident.risk_level}
                    </span>

                    <span>
                      Status:{" "}
                      <strong
                        className={`incident-status ${incident.status?.toLowerCase()}`}
                      >
                        {incident.status}
                      </strong>
                    </span>
                  </div>

                  <div className="incident-actions">
                    <button
                      className="status-button open"
                      onClick={() =>
                        updateIncidentStatus(incident.id, "OPEN")
                      }
                    >
                      Open
                    </button>

                    <button
                      className="status-button investigating"
                      onClick={() =>
                        updateIncidentStatus(
                          incident.id,
                          "INVESTIGATING"
                        )
                      }
                    >
                      Investigate
                    </button>

                    <button
                      className="status-button closed"
                      onClick={() =>
                        updateIncidentStatus(incident.id, "CLOSED")
                      }
                    >
                      Close
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* THREAT SEVERITY DISTRIBUTION */}
        <section className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h2>Threat Severity Distribution</h2>
              <p>
                Distribution of detected security events by severity
              </p>
            </div>

            <span className="live">LIVE</span>
          </div>

          <div className="chart-container">
            {events.length === 0 ? (
              <div className="empty-state">
                <h3>No threat data available</h3>
                <p>Security events will appear here when detected.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={severityData.filter(
                      (item) => item.value > 0
                    )}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={110}
                    label
                  >
                    {severityData
                      .filter((item) => item.value > 0)
                      .map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* SECURITY EVENTS OVER TIME */}
        <section className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h2>Security Events Over Time</h2>
              <p>Trend of detected security events</p>
            </div>

            <span className="live">LIVE</span>
          </div>

          <div className="chart-container">
            {eventTrendData.length === 0 ? (
              <div className="empty-state">
                <h3>No event data available</h3>
                <p>
                  Security event trends will appear here.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart
                  data={eventTrendData}
                  margin={{
                    top: 20,
                    right: 30,
                    left: 20,
                    bottom: 20,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="name" />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="events"
                    name="Total Events"
                    stroke="#60a5fa"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* INCIDENT STATUS DISTRIBUTION */}
        <section className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h2>Incident Status Distribution</h2>
              <p>
                Current status of detected security incidents
              </p>
            </div>

            <span className="live">LIVE</span>
          </div>

          <div className="chart-container">
            {incidents.length === 0 ? (
              <div className="empty-state">
                <h3>No incident data available</h3>
                <p>
                  Incident status information will appear here.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={incidentStatusData.filter(
                      (item) => item.value > 0
                    )}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={110}
                    label
                  >
                    {incidentStatusData
                      .filter((item) => item.value > 0)
                      .map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;