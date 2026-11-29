import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-content">
        <a href="#home" className="logo">
          <div className="logo-icon">✦</div>
          <div>
            CC<span>EMS</span>
          </div>
        </a>

        <p>
          © {new Date().getFullYear()} CCEMS. All rights reserved.
        </p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#events">Events</a>
          <Link to="/login">Login</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;