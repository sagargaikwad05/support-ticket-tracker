
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";
import "./Home.css";

function Home() {
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
  });

  const [recentTickets, setRecentTickets] = useState([]);
  const [liveLoading, setLiveLoading] = useState(true);
  const [liveMessage, setLiveMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadTicketOverview = async () => {
      const access = localStorage.getItem("access");

      if (!access) {
        if (isMounted) {
          setLiveLoading(false);
          setLiveMessage("Login to view live ticket data.");
        }
        return;
      }

      try {
        const [dashboardResponse, ticketsResponse] = await Promise.all([
          API.get("/tickets/dashboard/"),
          API.get("/tickets/"),
        ]);

        if (!isMounted) return;

        const dashboard = dashboardResponse.data;
        const ticketData = ticketsResponse.data;

        const ticketList = Array.isArray(ticketData)
          ? ticketData
          : ticketData.results || [];

        setStats({
          total: dashboard.total ?? dashboard.total_tickets ?? 0,
          resolved: dashboard.resolved ?? dashboard.resolved_tickets ?? 0,
        });

        setRecentTickets(ticketList.slice(0, 3));
        setLiveMessage("");
      } catch (error) {
        console.error("Home ticket overview error:", error);

        if (isMounted) {
          setLiveMessage("Unable to load live ticket data.");
        }
      } finally {
        if (isMounted) {
          setLiveLoading(false);
        }
      }
    };

    loadTicketOverview();

    const interval = setInterval(loadTicketOverview, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const getStatusClass = (status) => {
    const value = (status || "").toLowerCase();

    if (["resolved", "closed"].includes(value)) {
      return "status-done";
    }

    if (
      ["in_progress", "approved", "awaiting_approval"].includes(value)
    ) {
      return "status-progress";
    }

    return "status-open";
  };

  const formatStatus = (status) => {
    return (status || "Open").replaceAll("_", " ");
  };

  return (
    <div className="home-page">
      <nav className="home-navbar">
        <Link to="/" className="home-logo">
          <span>R</span> ResolveDesk
        </Link>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="nav-buttons">
          <Link to="/login" className="nav-login">
            Login
          </Link>

          <Link to="/register" className="nav-register">
            Get Started
          </Link>
        </div>
      </nav>

      <section className="hero-section" id="home">
        <div className="hero-content">
          <div className="hero-tag">SMART SUPPORT TICKET SYSTEM</div>

          <h1>
            Support Made Simple.
            <br />
            <span>Problems Solved Faster.</span>
          </h1>

          <p>
            Manage support requests, track ticket progress and
            connect with your support team — all in one place.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="primary-btn">
              Get Started →
            </Link>

            <Link to="/login" className="secondary-btn">
              Login to Dashboard
            </Link>
          </div>

          <div className="hero-note">
            ✓ Easy Ticket Management &nbsp;&nbsp; ✓ Real-time Status Tracking
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-top">
              <strong>Ticket Overview</strong>
              <span>● Live Dashboard</span>
            </div>

            <div className="visual-stats">
              <div>
                <small>Total Tickets</small>
                <h2>{liveLoading ? "..." : stats.total}</h2>
              </div>

              <div>
                <small>Resolved</small>
                <h2 className="green-text">
                  {liveLoading ? "..." : stats.resolved}
                </h2>
              </div>
            </div>

            {liveMessage && (
              <p className="overview-message">{liveMessage}</p>
            )}

            {!liveLoading && !liveMessage && recentTickets.length === 0 && (
              <p className="overview-message">
                No tickets available.
              </p>
            )}

            {recentTickets.map((ticket) => (
              <div className="visual-ticket" key={ticket.id}>
                <div>
                  <strong>#{ticket.id}</strong>
                  <p>{ticket.subject}</p>
                </div>

                <span className={getStatusClass(ticket.status)}>
                  {formatStatus(ticket.status)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <span>OUR FEATURES</span>
          <h2>Everything You Need to Manage Support</h2>
          <p>Simple tools to make support management easier.</p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">🎫</div>
            <h3>Ticket Management</h3>
            <p>
              Create and manage support tickets easily from one place.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Team Management</h3>
            <p>
              Admins can manage users and assign tickets to agents.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Track Progress</h3>
            <p>
              Monitor ticket status and see the latest updates.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔐</div>
            <h3>Role Based Access</h3>
            <p>
              Separate access for Admin, Agent and User accounts.
            </p>
          </div>
        </div>
      </section>

      <section className="workflow-section" id="how-it-works">
        <div className="section-heading">
          <span>HOW IT WORKS</span>
          <h2>Get Support in Three Simple Steps</h2>
        </div>

        <div className="workflow-grid">
          <div>
            <span className="step-number">01</span>
            <h3>Create an Account</h3>
            <p>Register and access your support workspace.</p>
          </div>

          <div>
            <span className="step-number">02</span>
            <h3>Submit a Ticket</h3>
            <p>Describe your issue and submit a support request.</p>
          </div>

          <div>
            <span className="step-number">03</span>
            <h3>Track Resolution</h3>
            <p>Follow ticket progress until your issue is resolved.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Simplify Your Support?</h2>
        <p>Start managing your support tickets with ResolveDesk.</p>

        <Link to="/register" className="primary-btn">
          Create Free Account →
        </Link>
      </section>

      <footer className="home-footer">
        <Link to="/" className="home-logo">
          <span>R</span> ResolveDesk
        </Link>

        <p>© 2026 ResolveDesk. All rights reserved.</p>
        <p>Smart Support. Simple Solutions.</p>
      </footer>
    </div>
  );
}

export default Home;
