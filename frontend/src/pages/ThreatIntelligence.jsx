import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "../App.css";

function ThreatIntelligence() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = () => {
      fetch("http://127.0.0.1:8000/events")
        .then((response) => {
          if (!response.ok) {
            throw new Error("Failed to fetch threat data");
          }

          return response.json();
        })
        .then((data) => {
          setEvents(data);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Failed to fetch events:", error);
          setLoading(false);
        });
    };

    fetchEvents();

    const interval = setInterval(fetchEvents, 5000);

    return () => clearInterval(interval);
  }, []);

  const criticalCount = events.filter(
    (event) => event.severity?.toUpperCase() === "CRITICAL"
  ).length;

  const highCount = events.filter(
    (event) => event.severity?.toUpperCase() === "HIGH"
  ).length;

  const mediumCount = events.filter(
    (event) => event.severity?.toUpperCase() === "MEDIUM"
  ).length;

  const uniqueIPs = [
    ...new Set(
      events
        .map((event) => event.source_ip)
        .filter((ip) => ip)
    ),
  ];

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <header className="topbar">
          <div>
            <h1>Threat Intelligence</h1>
            <p>Analyze security threats and suspicious activity</p>
          </div>

          <div className="backend">
            <span className="status-dot"></span>
            Threat Feed Active
          </div>
        </header>

        <section className="cards">
          <div className="card">
            <span>Total Threat Events</span>
            <strong>{events.length}</strong>
            <small>Security events detected</small>
          </div>

          <div className="card critical">
            <span>Critical Threats</span>
            <strong>{criticalCount}</strong>
            <small>Immediate attention required</small>
          </div>

          <div className="card warning">
            <span>High Severity</span>
            <strong>{highCount}</strong>
            <small>Potential security threats</small>
          </div>

          <div className="card success">
            <span>Suspicious IPs</span>
            <strong>{uniqueIPs.length}</strong>
            <small>Unique sources detected</small>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Threat Events</h2>
                <p>
                  Latest security activity from the monitoring system
                </p>
              </div>

              <span className="live">LIVE</span>
            </div>

            <div className="events-list">
              {loading ? (
                <div className="empty-state">
                  <h3>Loading threat intelligence...</h3>
                  <p>Retrieving security events.</p>
                </div>
              ) : events.length === 0 ? (
                <div className="empty-state">
                  <h3>No threats detected</h3>
                  <p>No suspicious activity has been detected.</p>
                </div>
              ) : (
                events.map((event) => (
                  <div className="event-item" key={event.id}>
                    <div className="event-main">
                      <strong>{event.event_type}</strong>
                      <span>{event.message}</span>
                    </div>

                    <div className="event-details">
                      <span>IP: {event.source_ip}</span>

                      <span>User: {event.username}</span>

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

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Threat Summary</h2>
                <p>Severity distribution and suspicious sources</p>
              </div>
            </div>

            <div className="investigation-result">
              <div className="investigation-item">
                <span>Critical Threats</span>
                <strong>{criticalCount}</strong>
              </div>

              <div className="investigation-item">
                <span>High Severity Threats</span>
                <strong>{highCount}</strong>
              </div>

              <div className="investigation-item">
                <span>Medium Severity Threats</span>
                <strong>{mediumCount}</strong>
              </div>

              <div className="investigation-item">
                <span>Suspicious IP Addresses</span>

                {uniqueIPs.length === 0 ? (
                  <p>No suspicious IP addresses detected.</p>
                ) : (
                  <div className="threat-ip-list">
                    {uniqueIPs.map((ip) => (
                      <p key={ip}>{ip}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ThreatIntelligence;