
import React, {
  useEffect,
  useState,
  useCallback,
  useRef
} from "react";

import { useNavigate } from "react-router-dom";
import API from "../api/api";

function Dashboard() {
  const navigate = useNavigate();

  const [user] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const isFetching = useRef(false);
  const filtersRef = useRef(null);
  const requestId = useRef(0);

  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0,
    rejected: 0
  });

  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedAgents, setSelectedAgents] = useState({});
  const [assigningTicketId, setAssigningTicketId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: "",
    category: "",
    priority: "",
    status: ""
  });

  filtersRef.current = filters;

  const [form, setForm] = useState({
    subject: "",
    description: "",
    category: "",
    priority: "MEDIUM"
  });

  const loadData = useCallback(async (showLoader = false, force = false) => {
    if (isFetching.current && !force) return;

    isFetching.current = true;
    const currentRequestId = ++requestId.current;

    try {
      if (showLoader) {
        setLoading(true);
      }

      const activeFilters = filtersRef.current || {};

      const params = Object.fromEntries(
        Object.entries(activeFilters).filter(
          ([, value]) => value.trim() !== ""
        )
      );

      const [dashboardResponse, ticketResponse] = await Promise.all([
        API.get("/tickets/dashboard/"),
        API.get("/tickets/", { params })
      ]);

      if (currentRequestId !== requestId.current) return;

      setStats(dashboardResponse.data);

      const ticketData = ticketResponse.data;
      const ticketList = Array.isArray(ticketData)
        ? ticketData
        : ticketData.results || [];

      setTickets(ticketList);

      setSelectedAgents((previous) => {
        const updated = { ...previous };

        ticketList.forEach((ticket) => {
          if (ticket.assigned_to) {
            updated[ticket.id] = String(ticket.assigned_to);
          }
        });

        return updated;
      });

    } catch (error) {
      if (currentRequestId === requestId.current) {
        console.error("Dashboard data error:", error);
        setMessage("Unable to load dashboard data.");
      }
    } finally {
      if (currentRequestId === requestId.current) {
        isFetching.current = false;
        setLoading(false);
      }
    }
  }, []);

  const loadAgents = useCallback(async () => {
    try {
      const response = await API.get("/tickets/agents/");
      setAgents(response.data);
    } catch (error) {
      console.error("Agent loading error:", error);
      setMessage("Unable to load agents.");
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("access") || !user) {
      navigate("/login");
      return;
    }

    if (user.role === "ADMIN") {
      loadAgents();
    }
  }, [navigate, loadAgents, user]);

  useEffect(() => {
    if (!localStorage.getItem("access") || !user) return;

    const timer = setTimeout(() => {
      loadData(true, true);
    }, 350);

    return () => clearTimeout(timer);
  }, [filters, loadData, user]);

  useEffect(() => {
    if (!localStorage.getItem("access") || !user) return;

    const interval = setInterval(() => {
      loadData(false);
    }, 30000);

    return () => clearInterval(interval);
  }, [loadData, user]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      category: "",
      priority: "",
      status: ""
    });
  };

  const openCreateTicket = () => {
    setShowForm(true);

    setTimeout(() => {
      document.getElementById("create-ticket-section")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 100);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const ticketPayload = {
        ...form,
        subject: form.subject.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        priority: form.priority.trim().toUpperCase()
      };

      await API.post("/tickets/create/", ticketPayload);

      setMessage("Ticket created successfully!");

      setForm({
        subject: "",
        description: "",
        category: "",
        priority: "MEDIUM"
      });

      setShowForm(false);

      await loadData(true, true);

    } catch (error) {
      console.error("Create ticket error:", error.response?.data);

      setMessage(
        JSON.stringify(
          error.response?.data || "Ticket creation failed"
        )
      );
    }
  };

  const assignTicket = async (ticketId) => {
    const agentId = selectedAgents[ticketId];

    if (!agentId) {
      setMessage("Please select an agent first.");
      return;
    }

    try {
      setAssigningTicketId(ticketId);
      setMessage("");

      await API.post(`/tickets/${ticketId}/assign/`, {
        assigned_to_id: agentId
      });

      setMessage("Ticket assigned successfully!");

      await loadData(true, true);

    } catch (error) {
      console.error("Ticket assignment error:", error.response?.data);

      setMessage(
        error.response?.data?.error || "Ticket assignment failed."
      );
    } finally {
      setAssigningTicketId(null);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await API.patch(`/tickets/${id}/status/`, {
        status: newStatus.toUpperCase()
      });

      setMessage("Ticket status updated successfully!");

      await loadData(true, true);

    } catch (error) {
      setMessage(
        JSON.stringify(error.response?.data || "Update failed")
      );

      await loadData(true, true);
    }
  };

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");

    navigate("/login");
  };

  if (!user) return null;

  const statusOptions =
    user.role === "AGENT"
      ? [
          { value: "IN_PROGRESS", label: "In Progress" },
          { value: "RESOLVED", label: "Resolved" }
        ]
      : [
          { value: "OPEN", label: "Open" },
          { value: "AWAITING_APPROVAL", label: "Awaiting Approval" },
          { value: "APPROVED", label: "Approved" },
          { value: "IN_PROGRESS", label: "In Progress" },
          { value: "RESOLVED", label: "Resolved" },
          { value: "CLOSED", label: "Closed" },
          { value: "REJECTED", label: "Rejected" }
        ];

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>ResolveDesk</h2>

        <button
          type="button"
          className="side-link active"
          onClick={() => navigate("/dashboard")}
        >
          Dashboard
        </button>

        {user.role === "USER" && (
          <>
            <button
              type="button"
              className="side-link"
              onClick={openCreateTicket}
            >
              ＋ Create Ticket
            </button>

            <button
              type="button"
              className="side-link"
              onClick={() => navigate("/my-tickets")}
            >
              My Tickets
            </button>
          </>
        )}

        {user.role === "ADMIN" && (
          <button
            onClick={() => navigate("/admin/users")}
            className="sidebar-link"
          >
            👥 Manage Users
          </button>
        )}

        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>
              Welcome back, {user.first_name || user.username}
            </p>
          </div>

          <div className="user-info">
            {user.username} · {user.role}
          </div>

          <div className="live-indicator">
            <span className="live-dot"></span>
            LIVE DATA
          </div>
        </header>

        {message && (
          <div className="notice">
            {message}
          </div>
        )}

        <div className="section-header">
          <div>
            <h2>Ticket Overview</h2>
            <p>Your latest ticket statistics</p>
          </div>

          <button
            type="button"
            onClick={() => loadData(true, true)}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        <div className="stats-grid">
          {[
            ["Total Tickets", stats.total],
            ["Open", stats.open],
            ["In Progress", stats.in_progress],
            ["Resolved", stats.resolved],
            ["Closed", stats.closed]
          ].map(([title, value]) => (
            <div className="stat-card" key={title}>
              <p>{title}</p>
              <h2>{value ?? 0}</h2>
            </div>
          ))}
        </div>

        <div className="section-header">
          <div>
            <h2>Support Tickets</h2>
            <p>Manage your support requests</p>
          </div>

          {user.role === "USER" && (
            <button onClick={() => setShowForm(!showForm)}>
              {showForm ? "Cancel" : "+ Create Ticket"}
            </button>
          )}
        </div>

        {showForm && (
          <form
            id="create-ticket-section"
            className="ticket-form"
            onSubmit={handleCreate}
          >
            <h3>Create New Ticket</h3>

            <input
              type="text"
              placeholder="Ticket Subject"
              value={form.subject}
              onChange={(e) =>
                setForm({
                  ...form,
                  subject: e.target.value
                })
              }
              required
            />

            <textarea
              placeholder="Describe your issue"
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value
                })
              }
              required
            />

            <input
              type="text"
              placeholder="Enter Category (e.g. Hardware, Network, Technical)"
              value={form.category}
              onChange={(e) =>
                setForm({
                  ...form,
                  category: e.target.value
                })
              }
              required
            />

            <select
              value={form.priority}
              onChange={(e) =>
                setForm({
                  ...form,
                  priority: e.target.value
                })
              }
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>

            <button type="submit">
              Submit Ticket
            </button>
          </form>
        )}

        <div
          className="ticket-filters"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
            padding: "18px",
            marginBottom: "20px",
            background: "#ffffff",
            borderRadius: "12px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
          }}
        >
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search ID, subject, description..."
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #d1d5db",
              borderRadius: "8px"
            }}
          />

          <input
            type="text"
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            placeholder="Filter by category"
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #d1d5db",
              borderRadius: "8px"
            }}
          />

          <select
            name="priority"
            value={filters.priority}
            onChange={handleFilterChange}
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #d1d5db",
              borderRadius: "8px"
            }}
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>

          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #d1d5db",
              borderRadius: "8px"
            }}
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="AWAITING_APPROVAL">Awaiting Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            style={{
              padding: "12px",
              border: "none",
              borderRadius: "8px",
              background: "#172554",
              color: "#ffffff",
              cursor: "pointer"
            }}
          >
            Clear Filters
          </button>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px",
            flexWrap: "wrap",
            gap: "8px"
          }}
        >
          <p>
            Showing {tickets.length} ticket{tickets.length !== 1 ? "s" : ""}
          </p>
          {loading && <p>Searching tickets...</p>}
        </div>

        <div className="ticket-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Subject</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Assigned Agent</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>#{ticket.id}</td>
                  <td>{ticket.subject}</td>
                  <td>{ticket.category}</td>
                  <td>{ticket.priority}</td>

                  <td>
                    {user.role === "ADMIN" ? (
                      <select
                        value={selectedAgents[ticket.id] || ""}
                        onChange={(e) =>
                          setSelectedAgents({
                            ...selectedAgents,
                            [ticket.id]: e.target.value
                          })
                        }
                      >
                        <option value="">Select Agent</option>

                        {agents.map((agent) => (
                          <option
                            key={agent.id}
                            value={agent.id}
                          >
                            {agent.first_name || agent.username}
                            {agent.last_name ? ` ${agent.last_name}` : ""}
                          </option>
                        ))}
                      </select>
                    ) : (
                      ticket.assigned_to_name || "Not Assigned"
                    )}
                  </td>

                  <td>
                    <span className="status">
                      {ticket.status?.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>
                    {user.role === "ADMIN" && (
                      <button
                        type="button"
                        className="assign-btn"
                        onClick={() => assignTicket(ticket.id)}
                        disabled={
                          !selectedAgents[ticket.id] ||
                          assigningTicketId === ticket.id
                        }
                      >
                        {assigningTicketId === ticket.id
                          ? "Assigning..."
                          : ticket.assigned_to
                            ? "Reassign"
                            : "Assign"}
                      </button>
                    )}

                    {(user.role === "ADMIN" ||
                      user.role === "AGENT") && (
                      <select
                        value={ticket.status}
                        onChange={(e) =>
                          updateStatus(ticket.id, e.target.value)
                        }
                      >
                        {!statusOptions.some(
                          (option) => option.value === ticket.status
                        ) && (
                          <option value={ticket.status}>
                            {ticket.status}
                          </option>
                        )}

                        {statusOptions.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}

              {tickets.length === 0 && !loading && (
                <tr>
                  <td colSpan="7">
                    No tickets found. Try changing your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {loading && <p>Loading dashboard...</p>}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
