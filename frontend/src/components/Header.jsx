import React from "react";
import { Link } from "react-router-dom";
import Logo from "./logo";

import "./Header.css";
function Header() {
  return (
    <header className="header">
      <Logo />

      <nav className="navigation">
        <Link to="/">Home</Link>
        <Link to="/menu">Menu</Link>
        <Link to="/#story">About Us</Link>
        <Link to="/birthday-party">Celebrations</Link>
        <Link to="/#contact">Contact</Link>
      </nav>

      <Link to="/menu" className="signin">
        Order ↗
      </Link>
    </header>
  );
}

export default Header;