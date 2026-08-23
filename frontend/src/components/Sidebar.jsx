import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/" },
    { name: "Incidents", path: "/incidents" },
    { name: "Investigations", path: "/investigations" },
    { name: "Threat Intelligence", path: "/threat-intelligence" },
    { name: "MITRE ATT&CK", path: "/mitre" },
    { name: "AI Analyst", path: "/ai-analyst" },
    { name: "Model Performance", path: "/model-performance" },
  ];

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-top">
        <div className="logo">
          <div className="logo-icon">A</div>

          {!collapsed && (
            <div>
              <h2>AI-SOC</h2>
              <span>Security Intelligence</span>
            </div>
          )}
        </div>

        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "☰" : "✕"}
        </button>
      </div>

      <nav>
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={location.pathname === item.path ? "active" : ""}
            title={collapsed ? item.name : ""}
          >
            {collapsed ? item.name.charAt(0) : item.name}
          </Link>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="system-status">
          <span className="status-dot"></span>
          {!collapsed && "System Online"}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;