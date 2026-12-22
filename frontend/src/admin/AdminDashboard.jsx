

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [adminName] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("adminData") || "{}").name || "Admin";
    } catch (parseError) {
      console.error("Unable to read admin profile:", parseError);
      return "Admin";
    }
  });
  const [todayLabel] = useState(() =>
    new Date().toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
  );

  const fetchDashboard = async () => {
    try {
      setError("");
      setRefreshing(true);
      const data = await apiRequest("/admin/dashboard", {
        token: localStorage.getItem("adminToken"),
      });
      setDashboardData(data);
      setLastUpdated(new Date());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = [
    {
      title: "Total Revenue",
      value: `LKR ${Number(
        dashboardData?.statistics?.totalRevenue || 0
      ).toLocaleString("en-US")}`,
      change: "Live data",
      icon: "↗",
    },
    {
      title: "Total Orders",
      value: dashboardData?.statistics?.totalOrders || 0,
      change: "Total orders",
      icon: "▤",
    },
    {
      title: "Total Products",
      value: dashboardData?.statistics?.totalProducts || 0,
      change: "Listed products",
      icon: "☕",
    },
    {
      title: "Total Customers",
      value: dashboardData?.statistics?.totalCustomers || 0,
      change: "Registered users",
      icon: "♙",
    },
  ];

  const recentOrders = dashboardData?.recentOrders || [];

  const weeklySales = dashboardData?.weeklySales || [];
  const maxSales = Math.max(...weeklySales.map((item) => item.amount), 1);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <section className="admin-dashboard">
        <h2>Loading Dashboard...</h2>
      </section>
    );
  }

  if (error) {
    return (
      <section className="admin-dashboard">
        <h2>Dashboard Error</h2>
        <p>{error}</p>
        <button type="button" className="dashboard-refresh" onClick={fetchDashboard} disabled={refreshing}>
          {refreshing ? "Refreshing..." : "Try again"}
        </button>
      </section>
    );
  }

  return (
    <section className="admin-dashboard">

      {/* Welcome Section */}
      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h1>Welcome back, {adminName}!</h1>
          <p>Here's what's happening at Brew Haven today.</p>
        </div>

        <div className="dashboard-actions">
          <div className="dashboard-date">
            <span>✦</span> {todayLabel}
          </div>
          <button type="button" className="dashboard-refresh" onClick={fetchDashboard} disabled={refreshing}>
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>
          {lastUpdated && (
            <small className="dashboard-updated">
              Updated {lastUpdated.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
            </small>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="admin-stat-grid">
        {stats.map((item, index) => (
          <div className="admin-stat-card" key={index}>
            <div className="stat-card-top">
              <span>{item.title}</span>
              <div className="stat-icon">{item.icon}</div>
            </div>

            <h2>{item.value}</h2>

            <p>
              <span className="stat-change">{item.change}</span>
            </p>
          </div>
        ))}
      </div>

      {/* Sales and Activity */}
      <div className="dashboard-lower-grid">

        <div className="dashboard-panel sales-panel">
          <div className="panel-heading">
            <div>
              <h3>Weekly Sales</h3>
              <p>Sales performance preview</p>
            </div>

            <span className="panel-label">PAID SALES · 7 DAYS</span>
          </div>

          <div className="sales-chart">
            {weeklySales.map((item, index) => (
              <div className="sales-bar-item" key={index}>
                <div className="sales-bar-area">
                  <div
                    className="sales-bar"
                    title={`${item.day}: LKR ${Number(item.amount).toLocaleString("en-LK")}`}
                    style={{
                      height: `${Math.max((item.amount / maxSales) * 100, item.amount ? 5 : 0)}%`,
                    }}
                  ></div>
                </div>

                <span>{item.day}</span>
              </div>
            ))}
          </div>
          {!weeklySales.some((item) => item.amount > 0) && (
            <p className="sales-empty">No paid sales recorded in this period.</p>
          )}
        </div>

        <div className="dashboard-panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Quick Overview</h3>
              <p>Your store at a glance</p>
            </div>
          </div>

          <div className="overview-item">
            <div className="overview-icon">☕</div>

            <div>
              <h4>Products</h4>
              <p>Products listed</p>
            </div>

            <strong>
              {dashboardData?.statistics?.totalProducts || 0}
            </strong>
          </div>

          <div className="overview-item">
            <div className="overview-icon">◷</div>

            <div>
              <h4>Awaiting Payment</h4>
              <p>Orders not yet marked paid</p>
            </div>

            <strong>
              {dashboardData?.statistics?.unpaidOrders || 0}
            </strong>
          </div>

          <div className="overview-item">
            <div className="overview-icon">▤</div>

            <div>
              <h4>New Orders</h4>
              <p>Orders waiting for processing</p>
            </div>

            <strong>
              {dashboardData?.statistics?.pendingOrders || 0}
            </strong>
          </div>

          <div className="overview-item">
            <div className="overview-icon">♙</div>

            <div>
              <h4>Party Bookings</h4>
              <p>Upcoming celebrations</p>
            </div>

            <strong>
              {dashboardData?.statistics?.upcomingBookings || 0}
            </strong>
          </div>
        </div>

      </div>

      {/* Recent Orders */}
      <div className="dashboard-panel recent-orders-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Orders</h3>
            <p>Latest customer orders from your store</p>
          </div>

          <Link to="/admin/orders" className="view-all-text">VIEW ALL ORDERS ↗</Link>
        </div>

        <div className="orders-table-wrapper">
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.length > 0 ? (
                recentOrders.map((order, index) => (
                  <tr key={order._id || index}>
                    <td className="order-id">
                      {order.orderId || order._id}
                    </td>

                    <td>{order.customer}</td>

                    <td>{formatDate(order.createdAt)}</td>

                    <td className="order-amount">
                      LKR {Number(order.totalAmount || 0).toLocaleString("en-US")}
                    </td>

                    <td>
                      <span
                        className={`order-status ${(order.status || "pending").toLowerCase()}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center" }}>
                    No orders available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </section>
  );
}

export default AdminDashboard;
