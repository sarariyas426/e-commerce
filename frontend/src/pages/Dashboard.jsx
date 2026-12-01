import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);

  // ========================================
  // LOAD CUSTOMER ORDERS AND BOOKINGS
  // ========================================

  const loadDashboardData = () => {
    try {
      const savedOrders = JSON.parse(
        localStorage.getItem("brewHavenOrders") || "[]"
      );

      const savedReservations = JSON.parse(
        localStorage.getItem("brewHavenReservations") || "[]"
      );

      const customerEmail = user?.email?.trim().toLowerCase();

      const allOrders = Array.isArray(savedOrders)
        ? savedOrders
        : [];

      const allReservations = Array.isArray(savedReservations)
        ? savedReservations
        : [];

      // Filter orders by logged-in customer's email.
      const customerOrders = allOrders.filter((order) => {
        const orderEmail = (
          order.email ||
          order.customer?.email ||
          ""
        ).trim().toLowerCase();

        return orderEmail === customerEmail;
      });

      // Filter bookings by logged-in customer's email.
      const customerBookings = allReservations.filter((booking) => {
        const bookingEmail = (
          booking.email ||
          booking.customer?.email ||
          ""
        ).trim().toLowerCase();

        return bookingEmail === customerEmail;
      });

      setOrders(customerOrders);
      setReservations(customerBookings);

    } catch (error) {
      console.error("Unable to load dashboard data:", error);
      setOrders([]);
      setReservations([]);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // ========================================
  // CUSTOMER INFORMATION
  // ========================================

  const customerName = user?.name || "Valued Customer";

  // ========================================
  // ORDER CALCULATIONS
  // ========================================

  const totalSpent = orders.reduce(
    (total, order) =>
      total + Number(order.total || order.grandTotal || 0),
    0
  );

  const activeOrders = orders.filter(
    (order) =>
      !["Delivered", "Cancelled"].includes(
        (order.status || "Pending").toLowerCase().replace(/^./, (c) => c.toUpperCase())
      )
  );

  const getStatus = (order) => {
    return order.status || "Pending";
  };

  const getOrderDate = (order) => {
    const date = order.createdAt || order.date;

    if (!date) return "Recently";

    return new Date(date).toLocaleDateString();
  };

  const getOrderTotal = (order) => {
    return Number(order.total || order.grandTotal || 0).toFixed(2);
  };

  const menuItems = [
    { id: "overview", icon: "⌂", label: "Overview" },
    { id: "orders", icon: "☕", label: "My Orders" },
    { id: "bookings", icon: "♧", label: "My Bookings" },
    { id: "profile", icon: "♙", label: "My Profile" },
  ];

  const trackingStatuses = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Ready",
    "Delivered",
  ];

  const getTrackingIndex = (status) => {
    const normalizedStatus = status.toLowerCase();

    const aliases = {
      "order received": "Pending",
      "accepted": "Confirmed",
      "preparing your order": "Preparing",
      "ready for pickup": "Ready",
      "completed": "Delivered",
    };

    const matchedStatus =
      aliases[normalizedStatus] || status;

    return trackingStatuses.indexOf(matchedStatus);
  };

  // ========================================
  // DASHBOARD UI
  // ========================================

  return (
    <div className="customer-dashboard">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">

        <div className="dashboard-brand">
          <span className="brand-symbol">B.</span>

          <div>
            <h2>BREW HAVEN</h2>
            <span>COFFEEHOUSE</span>
          </div>
        </div>

        <div className="sidebar-welcome">
          <span>CUSTOMER PORTAL</span>
          <h3>Welcome Back!</h3>
          <p>{customerName}</p>
        </div>

        <nav className="dashboard-nav">

          <span className="nav-heading">MENU</span>

          {menuItems.map((item) => (
            <button
              key={item.id}
              className={activeTab === item.id ? "active" : ""}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-message">
            <span>✦ A LITTLE MOMENT</span>

            <p>
              Good coffee, good company,
              and a little more comfort.
            </p>
          </div>

          <button
            className="dashboard-logout"
            onClick={handleLogout}
          >
            <span>↪</span> LOG OUT
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="dashboard-topbar">

          <div>
            <span className="topbar-label">
              BREW HAVEN / ACCOUNT
            </span>

            <h2>
              {activeTab === "overview" && "My Dashboard"}
              {activeTab === "orders" && "My Orders"}
              {activeTab === "bookings" && "My Bookings"}
              {activeTab === "profile" && "My Profile"}
            </h2>
          </div>

          <div className="topbar-user">

            <div className="user-avatar">
              {customerName.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{customerName}</strong>
              <span>Valued Member</span>
            </div>

          </div>

        </header>

        {/* ========================================
            OVERVIEW
        ======================================== */}

        {activeTab === "overview" && (

          <section className="dashboard-content">

            <div className="dashboard-hero">

              <div>
                <span>YOUR BREW HAVEN EXPERIENCE</span>

                <h1>
                  Your Corner.
                  <br />
                  Your Coffee. Your Comfort.
                </h1>

                <p>
                  Everything you love about Brew Haven,
                  all in one place.
                </p>

                <button
                  onClick={() => navigate("/menu")}
                  className="dashboard-shop-btn"
                >
                  EXPLORE OUR MENU →
                </button>
              </div>

              <div className="hero-decoration">B.</div>

            </div>

            {/* STATISTICS */}
            <div className="dashboard-stats">

              <div className="stat-card">
                <span>TOTAL ORDERS</span>
                <h2>{orders.length}</h2>
                <p>Your coffee moments</p>
              </div>

              <div className="stat-card">
                <span>ACTIVE ORDERS</span>
                <h2>{activeOrders.length}</h2>
                <p>Orders in progress</p>
              </div>

              <div className="stat-card">
                <span>MY BOOKINGS</span>
                <h2>{reservations.length}</h2>
                <p>Your reservations</p>
              </div>

              <div className="stat-card">
                <span>TOTAL SPENT</span>
                <h2>${totalSpent.toFixed(2)}</h2>
                <p>Your order history</p>
              </div>

            </div>

            {/* RECENT ORDERS */}
            <div className="dashboard-section">

              <div className="section-heading">

                <div>
                  <span>YOUR ACTIVITY</span>
                  <h2>Recent Orders</h2>
                </div>

                <button onClick={() => setActiveTab("orders")}>
                  VIEW ALL →
                </button>

              </div>

              {orders.length === 0 ? (

                <div className="dashboard-empty">

                  <span>☕</span>

                  <h3>No orders yet</h3>

                  <p>
                    Your next favourite coffee is waiting
                    to be discovered.
                  </p>

                  <button onClick={() => navigate("/menu")}>
                    ORDER NOW
                  </button>

                </div>

              ) : (

                <div className="dashboard-table-wrapper">

                  <table className="dashboard-table">

                    <thead>
                      <tr>
                        <th>ORDER</th>
                        <th>DATE</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>

                      {orders.slice(-5).reverse().map((order, index) => (

                        <tr key={order.id || order.orderNumber || index}>

                          <td>
                            #{order.orderNumber || order.id || index + 1}
                          </td>

                          <td>
                            {getOrderDate(order)}
                          </td>

                          <td>
                            ${getOrderTotal(order)}
                          </td>

                          <td>
                            <span className="order-status">
                              {getStatus(order)}
                            </span>
                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

            </div>

            {/* QUICK LINKS */}
            <div className="dashboard-quick-links">

              <button onClick={() => navigate("/menu")}>

                <span>☕</span>

                <div>
                  <h3>Order Online</h3>
                  <p>Discover your favourites</p>
                </div>

                →

              </button>

              <button onClick={() => navigate("/birthday-party")}>

                <span>✦</span>

                <div>
                  <h3>Celebration Atelier</h3>
                  <p>Plan a special celebration</p>
                </div>

                →

              </button>

            </div>

          </section>

        )}

        {/* ========================================
            MY ORDERS
        ======================================== */}

        {activeTab === "orders" && (

          <section className="dashboard-content">

            <div className="page-intro">
              <span>YOUR COFFEE JOURNEY</span>
              <h1>My Orders</h1>
              <p>All your Brew Haven orders in one place.</p>
            </div>

            {orders.length === 0 ? (

              <div className="dashboard-empty">

                <span>☕</span>

                <h3>No orders found</h3>

                <p>
                  Start your first Brew Haven order today.
                </p>

                <button onClick={() => navigate("/menu")}>
                  EXPLORE MENU
                </button>

              </div>

            ) : (

              orders.slice().reverse().map((order, index) => {

                const currentStatus = getStatus(order);
                const currentStep = getTrackingIndex(currentStatus);

                return (

                  <div
                    className="order-card"
                    key={order.id || order.orderNumber || index}
                  >

                    <div className="order-card-header">

                      <div>
                        <span>ORDER NUMBER</span>

                        <h3>
                          #{order.orderNumber || order.id || index + 1}
                        </h3>
                      </div>

                      <span className="order-status">
                        {currentStatus}
                      </span>

                    </div>

                    <div className="order-card-details">

                      <p>
                        <strong>Date:</strong> {getOrderDate(order)}
                      </p>

                      <p>
                        <strong>Amount:</strong> ${getOrderTotal(order)}
                      </p>

                      <p>
                        <strong>Payment:</strong>{" "}
                        {order.paymentMethod || "Not specified"}
                      </p>

                      <p>
                        <strong>Collection:</strong>{" "}
                        {order.deliveryType || "Not specified"}
                      </p>

                    </div>

                    <div className="order-tracking">

                      {trackingStatuses.map((status, step) => (

                        <div
                          key={status}
                          className={
                            step <= currentStep
                              ? "tracking-step completed"
                              : "tracking-step"
                          }
                        >

                          <span>{step + 1}</span>
                          <small>{status}</small>

                        </div>

                      ))}

                    </div>

                  </div>

                );

              })

            )}

          </section>

        )}

        {/* ========================================
            MY BOOKINGS
        ======================================== */}

        {activeTab === "bookings" && (

          <section className="dashboard-content">

            <div className="page-intro">
              <span>SPECIAL MOMENTS</span>
              <h1>My Bookings</h1>
              <p>
                Keep track of your reservations and celebrations.
              </p>
            </div>

            {reservations.length === 0 ? (

              <div className="dashboard-empty">

                <span>♧</span>

                <h3>No bookings yet</h3>

                <p>
                  Your special moments deserve a special place.
                </p>

                <button onClick={() => navigate("/birthday-party")}>
                  PLAN A CELEBRATION
                </button>

              </div>

            ) : (

              reservations.map((booking, index) => (

                <div
                  className="booking-card"
                  key={booking.id || index}
                >

                  <span>BOOKING #{index + 1}</span>

                  <h3>
                    {booking.occasion || booking.type || "Café Reservation"}
                  </h3>

                  <p>
                    Date: {booking.date || booking.bookingDate || "Not specified"}
                  </p>

                  <p>
                    Time: {booking.time || "Not specified"}
                  </p>

                  <span className="order-status">
                    {booking.status || "Pending"}
                  </span>

                </div>

              ))

            )}

          </section>

        )}

        {/* ========================================
            MY PROFILE
        ======================================== */}

        {activeTab === "profile" && (

          <section className="dashboard-content">

            <div className="page-intro">
              <span>YOUR ACCOUNT</span>
              <h1>My Profile</h1>
              <p>Your personal account information.</p>
            </div>

            <div className="profile-card">

              <div className="profile-avatar">
                {customerName.charAt(0).toUpperCase()}
              </div>

              <div className="profile-details">

                <span>ACCOUNT INFORMATION</span>

                <div>
                  <label>FULL NAME</label>
                  <p>{user?.name || "Not provided"}</p>
                </div>

                <div>
                  <label>EMAIL ADDRESS</label>
                  <p>{user?.email || "Not provided"}</p>
                </div>

                <div>
                  <label>PHONE NUMBER</label>
                  <p>{user?.phone || "Not provided"}</p>
                </div>

              </div>

            </div>

            <button
              className="profile-logout-btn"
              onClick={handleLogout}
            >
              LOG OUT OF YOUR ACCOUNT
            </button>

          </section>

        )}

        {/* FOOTER */}
        <footer className="dashboard-footer">

          <p>© 2026 BREW HAVEN COFFEEHOUSE.</p>

          <span>
            CRAFTED WITH CARE. SERVED WITH LOVE.
          </span>

        </footer>

      </main>

    </div>
  );
}

export default Dashboard;