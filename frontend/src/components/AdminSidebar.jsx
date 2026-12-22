import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./AdminSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("isAdminLoggedIn");
    navigate("/admin-login");
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-logo">
        <h2>Brew Haven</h2>
        <span>ADMIN PANEL</span>
      </div>

      <nav className="admin-nav">
        <p className="nav-heading">MAIN MENU</p>

        <NavLink to="/admin" end>
          <span>▦</span>Dashboard
        </NavLink>

        <NavLink to="/admin/products">
          <span>☕</span>Products
        </NavLink>

        <NavLink to="/admin/orders">
          <span>▤</span>Orders
        </NavLink>

        <NavLink to="/admin/customers">
          <span>♙</span>Customers
        </NavLink>

        <NavLink to="/admin/bookings">
          <span>▣</span>Party Bookings
        </NavLink>
      </nav>

      <div className="admin-sidebar-bottom">
        <NavLink to="/">
          <span>↗</span>View Website
        </NavLink>

        <button
          type="button"
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          <span>⇥</span>Logout
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;