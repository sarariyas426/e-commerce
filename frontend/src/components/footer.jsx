
import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <>
      <footer className="footer" id="contact">

        <div>
          <h3>Brew Haven</h3>
          <p>Colombo, Sri Lanka</p>
        </div>

        <div>
          <p>Open Daily · 8:00 AM – 10:00 PM</p>
          <p>+94 77 123 4567 · hello@brewhaven.com</p>
        </div>

        <div className="footer-links">
          <Link to="/menu">Order Online</Link>
          <Link to="/reservation">Reservations</Link>
          <Link to="/cart">Your Cart</Link>
          <a href="#contact">Instagram ↗</a>
          <Link to="/admin-login">Admin Login</Link>
        </div>

      </footer>

      <div className="copyright">
        © 2026 BREW HAVEN. MADE WITH ♡ AND COFFEE.
      </div>
    </>
  );
}

export default Footer;
