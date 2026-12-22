import React, { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./AdminOrders.css";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [updatingPaymentId, setUpdatingPaymentId] = useState(null);

  // FETCH ORDERS FROM MONGODB
  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const data = await apiRequest("/admin/orders", { token });

      setOrders(data.orders || []);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UPDATE ORDER STATUS IN MONGODB
  const updateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);

      const token = localStorage.getItem("adminToken");

      const data = await apiRequest(`/admin/orders/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
        token,
      });

      setOrders((prev) =>
        prev.map((order) =>
          order._id === id ? data.order : order
        )
      );

    } catch (error) {
      alert(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const updatePaymentStatus = async (id, paymentStatus) => {
    try {
      setUpdatingPaymentId(id);
      const data = await apiRequest(
        `/admin/orders/${id}/payment-status`,
        {
          method: "PUT",
          token: localStorage.getItem("adminToken"),
          body: JSON.stringify({ paymentStatus }),
        }
      );
      setOrders((previous) =>
        previous.map((order) => order._id === id ? data.order : order)
      );
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  // FILTER AND SEARCH
  const filteredOrders = orders.filter((order) => {
    const status = order.status || "Pending";

    const orderNumber = order.orderId || order._id;

    const matchesFilter =
      filter === "All" || status === filter;

    const matchesSearch =
      `${orderNumber} ${order.customer} ${order.email}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // SUMMARY
  const totalRevenue = orders
    .filter((order) => order.paymentStatus === "Paid")
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <section className="admin-orders">

      <div className="orders-page-heading">
        <div>
          <span className="orders-eyebrow">STORE MANAGEMENT</span>
          <h1>Orders</h1>
          <p>View and manage customer orders.</p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="orders-summary-grid">

        <div className="orders-summary-card">
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </div>

        <div className="orders-summary-card">
          <span>Completed</span>
          <h2>
            {orders.filter((o) => o.status === "Completed").length}
          </h2>
        </div>

        <div className="orders-summary-card">
          <span>Pending</span>
          <h2>
            {orders.filter((o) => o.status === "Pending").length}
          </h2>
        </div>

        <div className="orders-summary-card">
          <span>Paid Revenue</span>
          <h2>
            LKR {totalRevenue.toLocaleString("en-LK")}
          </h2>
        </div>

      </div>

      {/* ORDERS TABLE */}
      <div className="orders-list-panel">

        <div className="orders-list-heading">
          <div>
            <h3>All Orders</h3>
            <p>Manage and update your customer orders.</p>
          </div>

          <input
            type="text"
            className="orders-search"
            placeholder="Search order or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* FILTER BUTTONS */}
        <div className="orders-filter-buttons">
          {["All", "Pending", "Processing", "Completed", "Cancelled"].map(
            (status) => (
              <button
                key={status}
                className={filter === status ? "active" : ""}
                onClick={() => setFilter(status)}
              >
                {status}
              </button>
            )
          )}
        </div>

        <div className="orders-admin-table-wrapper">

          <table className="orders-admin-table">

            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>DATE</th>
                <th>ITEMS</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>ORDER STATUS</th>
                <th>PAYMENT</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="8" className="no-orders">
                    Loading orders...
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (

                  <tr key={order._id}>

                    <td className="admin-order-id">
                      {order.orderId || `#${order._id.slice(-6).toUpperCase()}`}
                    </td>

                    <td>
                      {order.customer || "Unknown"}
                    </td>

                    <td>
                      {formatDate(order.createdAt)}
                    </td>

                    <td>
                      {order.items?.length ? (
                        order.items.map((item, index) => {
                          const customizations = Object.values(
                            item.customization || {}
                          )
                            .flat()
                            .filter(Boolean)
                            .join(", ");
                          return (
                            <div key={`${item.name}-${index}`}>
                              <span>{item.name || "Product"} x{item.quantity || 1}</span>
                              {customizations && <small> · {customizations}</small>}
                              {item.instructions && <small> · Note: {item.instructions}</small>}
                            </div>
                          );
                        })
                      ) : "No items"}
                    </td>

                    <td className="admin-order-amount">
                      LKR {Number(order.totalAmount || 0).toLocaleString("en-LK")}
                    </td>

                    <td>
                      <span
                        className={`admin-order-status ${(order.status || "Pending").toLowerCase()}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <select
                        className="order-status-select"
                        value={order.status || "Pending"}
                        disabled={updatingId === order._id}
                        onChange={(e) =>
                          updateStatus(order._id, e.target.value)
                        }
                      >
                        <option>Pending</option>
                        <option>Processing</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <select
                        className="order-status-select"
                        value={order.paymentStatus || "Pending"}
                        disabled={updatingPaymentId === order._id}
                        onChange={(e) =>
                          updatePaymentStatus(order._id, e.target.value)
                        }
                      >
                        <option>Pending</option>
                        <option>Paid</option>
                        <option>Failed</option>
                      </select>
                    </td>

                  </tr>

                ))
              )}

              {!loading && filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="8" className="no-orders">
                    No orders found.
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

export default AdminOrders;