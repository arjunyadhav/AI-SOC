import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../App.css";

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchIncidents = () => {
    fetch("http://127.0.0.1:8000/incidents")
      .then((response) => response.json())
      .then((data) => {
        setIncidents(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch incidents:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchIncidents();

    const interval = setInterval(fetchIncidents, 5000);

    return () => clearInterval(interval);
  }, []);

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
        fetchIncidents();
      })
      .catch((error) => {
        console.error("Status update failed:", error);
      });
  };

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <header className="topbar">
          <div>
            <h1>Security Incidents</h1>
            <p>Monitor and manage detected security incidents</p>
          </div>

          <div className="backend">
            <span className="status-dot"></span>
            Live Monitoring
          </div>
        </header>

        <section className="panel incidents-panel">
          <div className="panel-header">
            <div>
              <h2>All Incidents</h2>
              <p>
                {incidents.length} incident
                {incidents.length !== 1 ? "s" : ""} detected
              </p>
            </div>
          </div>

          <div className="incidents-list">
            {loading ? (
              <div className="empty-state">
                <h3>Loading incidents...</h3>
                <p>Please wait while security data is retrieved.</p>
              </div>
            ) : incidents.length === 0 ? (
              <div className="empty-state">
                <h3>No incidents detected</h3>
                <p>No security incidents have been detected yet.</p>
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
                        updateIncidentStatus(
                          incident.id,
                          "OPEN"
                        )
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
                        updateIncidentStatus(
                          incident.id,
                          "CLOSED"
                        )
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
      </main>
    </div>
  );
}

export default Incidents;