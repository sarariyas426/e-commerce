import React from "react";
import { useLocation } from "react-router-dom";
import "./AdminHeader.css";

function AdminHeader() {
  const location = useLocation();

  const pageTitles = {
    "/admin": "Dashboard",
    "/admin/products": "Products Management",
    "/admin/orders": "Orders Management",
    "/admin/customers": "Customers Management",
    "/admin/bookings": "Party Bookings",
  };

  const title = pageTitles[location.pathname] || "Admin Panel";

  return (
    <header className="admin-header">
      <div className="admin-header-title">
        <span>BREW HAVEN / ADMIN</span>
        <h2>{title}</h2>
      </div>

      <div className="admin-header-right">
        <span className="admin-status">
          <span className="status-dot"></span>
          Admin
        </span>

        <div className="admin-avatar">A</div>
      </div>
    </header>
  );
}

export default AdminHeader;