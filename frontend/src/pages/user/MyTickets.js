
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/api";
import HomeButton from "../../components/HomeButton";

function MyTickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await API.get("/tickets/");
      const data = response.data;

      setTickets(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (error) {
      console.error("My tickets error:", error);
      setMessage("Unable to load your tickets.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    loadTickets();
  }, [navigate, loadTickets]);

  return (
    <div className="main-content">
      <header className="topbar">
        <div>
          <h2>My Tickets</h2>
          <p>All tickets created by you</p>
        </div>

        <HomeButton />
      </header>

      <div className="section-header">
        <div>
          <h2>Your Support Tickets</h2>
          <p>Total Tickets: {tickets.length}</p>
        </div>

        <button
          type="button"
          onClick={loadTickets}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {message && <div className="notice">{message}</div>}

      <div className="ticket-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Subject</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created At</th>
            </tr>
          </thead>

          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td>#{ticket.id}</td>
                <td>{ticket.subject}</td>
                <td>{ticket.category}</td>
                <td>{ticket.priority}</td>
                <td>{ticket.status?.replaceAll("_", " ")}</td>
                <td>
                  {ticket.created_at
                    ? new Date(ticket.created_at).toLocaleDateString()
                    : "-"}
                </td>
              </tr>
            ))}

            {!loading && tickets.length === 0 && (
              <tr>
                <td colSpan="6">You have not created any tickets yet.</td>
              </tr>
            )}
          </tbody>
        </table>

        {loading && <p>Loading your tickets...</p>}
      </div>
    </div>
  );
}

export default MyTickets;
