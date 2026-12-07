
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/api";
import HomeButton from "../../components/HomeButton";
import "./ManageUsers.css";

function ManageUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [active, setActive] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    phone_number: "",
    role: "USER",
  });

  const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (!data) return "Something went wrong. Please try again.";
    if (typeof data === "string") return data;

    return Object.entries(data)
      .map(([field, value]) => {
        const detail = Array.isArray(value) ? value.join(", ") : value;
        return `${field}: ${detail}`;
      })
      .join(" | ");
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (search.trim()) params.search = search.trim();
      if (role) params.role = role;
      if (active) params.is_active = active;

      const response = await API.get("/accounts/users/", { params });

      const data = response.data;
      setUsers(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const access = localStorage.getItem("access");
    const currentUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    if (!access || !currentUser) {
      navigate("/login");
      return;
    }

    if (currentUser.role !== "ADMIN") {
      navigate("/dashboard");
      return;
    }

    loadUsers();
  }, [navigate]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadUsers();
  };

  const handleFormChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await API.post("/accounts/users/create/", form);

      setMessage("User created successfully!");
      setForm({
        username: "",
        email: "",
        password: "",
        first_name: "",
        last_name: "",
        phone_number: "",
        role: "USER",
      });

      setShowForm(false);
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleUserStatus = async (user) => {
    try {
      setError("");
      setMessage("");

      await API.patch(`/accounts/users/${user.id}/`, {
        is_active: !user.is_active,
      });

      setMessage(
        `${user.username} status updated successfully.`
      );

      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteUser = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.username}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await API.delete(`/accounts/users/${user.id}/`);

      setMessage("User deleted successfully.");
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="manage-users-page">
      <div className="users-topbar">
        <div>
          <h1>User Management</h1>
          <p>Manage all users, agents and administrators.</p>
        </div>

        <div className="users-top-actions">
          <HomeButton />
          <button
            className="users-dashboard-btn"
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>
        </div>
      </div>

      <div className="users-summary">
        <div className="users-summary-card">
          <span>Total Users</span>
          <h2>{users.length}</h2>
        </div>

        <div className="users-summary-card">
          <span>Admins</span>
          <h2>
            {users.filter((u) => u.role === "ADMIN").length}
          </h2>
        </div>

        <div className="users-summary-card">
          <span>Agents</span>
          <h2>
            {users.filter((u) => u.role === "AGENT").length}
          </h2>
        </div>

        <div className="users-summary-card">
          <span>Customers</span>
          <h2>
            {users.filter((u) => u.role === "USER").length}
          </h2>
        </div>
      </div>

      <div className="users-panel">
        <div className="users-panel-heading">
          <div>
            <h2>All Users</h2>
            <p>Search, filter and manage user accounts.</p>
          </div>

          <button
            className="add-user-btn"
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setMessage("");
            }}
          >
            {showForm ? "Close Form" : "+ Add New User"}
          </button>
        </div>

        {message && <div className="users-success">{message}</div>}
        {error && <div className="users-error">{error}</div>}

        {showForm && (
          <form className="add-user-form" onSubmit={handleCreateUser}>
            <h3>Create New Account</h3>

            <div className="users-form-grid">
              <input
                name="first_name"
                placeholder="First Name"
                value={form.first_name}
                onChange={handleFormChange}
                required
              />

              <input
                name="last_name"
                placeholder="Last Name"
                value={form.last_name}
                onChange={handleFormChange}
                required
              />

              <input
                name="username"
                placeholder="Username"
                value={form.username}
                onChange={handleFormChange}
                minLength={4}
                required
              />

              <input
                name="email"
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleFormChange}
                required
              />

              <input
                name="phone_number"
                placeholder="10 Digit Phone Number"
                value={form.phone_number}
                onChange={handleFormChange}
                maxLength={10}
              />

              <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleFormChange}
                minLength={8}
                required
              />

              <select
                name="role"
                value={form.role}
                onChange={handleFormChange}
              >
                <option value="USER">USER</option>
                <option value="AGENT">AGENT</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <button
              type="submit"
              className="create-user-btn"
              disabled={saving}
            >
              {saving ? "Creating..." : "Create User"}
            </button>
          </form>
        )}

        <form className="users-filters" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search name, username, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="USER">USER</option>
            <option value="AGENT">AGENT</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <select
            value={active}
            onChange={(e) => setActive(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <button type="submit">Search</button>
          <button
            type="button"
            className="reset-filter-btn"
            onClick={() => {
              setSearch("");
              setRole("");
              setActive("");
              setTimeout(() => {
                API.get("/accounts/users/")
                  .then((res) => {
                    const data = res.data;
                    setUsers(
                      Array.isArray(data) ? data : data.results || []
                    );
                  })
                  .catch((err) => setError(getErrorMessage(err)));
              }, 0);
            }}
          >
            Reset
          </button>
        </form>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User Details</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="users-empty">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="7" className="users-empty">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>#{user.id}</td>

                    <td>
                      <strong>
                        {user.first_name} {user.last_name}
                      </strong>
                      <small>{user.username}</small>
                      <small>{user.email}</small>
                    </td>

                    <td>{user.phone_number || "Not provided"}</td>

                    <td>
                      <span className={`user-role ${user.role?.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          user.is_active
                            ? "user-status active"
                            : "user-status inactive"
                        }
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {user.date_joined
                        ? new Date(user.date_joined).toLocaleDateString()
                        : "-"}
                    </td>

                    <td>
                      <div className="user-actions">
                        <button
                          className="status-action-btn"
                          onClick={() => toggleUserStatus(user)}
                        >
                          {user.is_active ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          className="delete-user-btn"
                          onClick={() => deleteUser(user)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="users-footer">
          Showing {users.length} users
          <button onClick={loadUsers}>↻ Refresh</button>
        </div>
      </div>
    </div>
  );
}

export default ManageUsers;
