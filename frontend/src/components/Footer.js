
import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="main-footer">
      <h3>ResolveDesk</h3>

      <p>Smart Support Ticket Management System</p>

      <div className="footer-credit">
        Designed & Developed by
        <strong> Sagar Raju Gaikwad</strong>
      </div>

      <div className="footer-copy">
        © {new Date().getFullYear()} ResolveDesk. All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;
