import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HomeButton from "../../components/HomeButton";
import api from "../../api/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/accounts/register/", form);

      alert("Registration successful! Please login.");

      navigate("/login");

    } catch (err) {
      console.error(
        "Registration Error:",
        err.response?.data || err.message
      );

      const data = err.response?.data;

      if (data && typeof data === "object") {
        const message = Object.entries(data)
          .map(([key, value]) => {
            const details = Array.isArray(value)
              ? value.join(", ")
              : typeof value === "object"
              ? JSON.stringify(value)
              : String(value);

            return `${key}: ${details}`;
          })
          .join(" | ");

        setError(message || "Registration failed");
      } else {
        setError(
          err.message || "Registration failed. Check backend server."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
        
      <div className="auth-card">

        <div className="brand">ResolveDesk  &nbsp; &nbsp;<HomeButton /></div>

        <h2>Create Account</h2>

        <p>Join our support management system.</p>

        {error && (
          <div className="error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Username</label>
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Enter username"
            minLength="4"
            required
          />

          <label>First Name</label>
          <input
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
            placeholder="Enter first name"
            required
          />

          <label>Last Name</label>
          <input
            name="last_name"
            value={form.last_name}
            onChange={handleChange}
            placeholder="Enter last name"
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter email"
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone_number"
            value={form.phone_number}
            onChange={handleChange}
            placeholder="Enter 10 digit phone number"
            maxLength="10"
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
            minLength="8"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="auth-bottom">
          Already registered?{" "}
          <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  );
}

export default Register;