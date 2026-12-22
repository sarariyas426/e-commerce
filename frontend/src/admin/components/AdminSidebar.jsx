import React from "react";
import { NavLink } from "react-router-dom";
import "./AdminSidebar.css";

function AdminSidebar() {
  return (
    <aside className="admin-sidebar">

      <div className="admin-logo">
        <h2>Brew Haven</h2>
        <span>ADMIN PANEL</span>
      </div>

      <nav className="admin-nav">

        <p className="nav-heading">MAIN MENU</p>

        <NavLink to="/admin" end>
          <span>▦</span>
          Dashboard
        </NavLink>

        <NavLink to="/admin/products">
          <span>☕</span>
          Products
        </NavLink>

        <NavLink to="/admin/orders">
          <span>▤</span>
          Orders
        </NavLink>

        <NavLink to="/admin/customers">
          <span>♙</span>
          Customers
        </NavLink>

        <NavLink to="/admin/bookings">
          <span>▣</span>
          Party Bookings
        </NavLink>

        <NavLink to="/admin/payment-settings">
          <span>💳</span>
          Payment Settings
        </NavLink>

      </nav>

      <div className="admin-sidebar-bottom">
        <NavLink to="/">
          <span>↗</span>
          View Website
        </NavLink>

        <NavLink
          to="/admin-login"
          onClick={() => {
            localStorage.removeItem("adminToken");
            localStorage.removeItem("adminData");
          }}
        >
          <span>⇥</span>
          Logout
        </NavLink>
      </div>

    </aside>
  );
}

export default AdminSidebar;