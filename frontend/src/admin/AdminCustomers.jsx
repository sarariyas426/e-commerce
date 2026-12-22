import React, { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./AdminCustomers.css";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/admin/customers", {
      token: localStorage.getItem("adminToken"),
    })
      .then((data) => setCustomers(data.customers || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.email} ${customer.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalSpent = customers.reduce(
    (total, customer) => total + customer.spent,
    0
  );
  const totalOrders = customers.reduce(
    (total, customer) => total + customer.orders,
    0
  );
  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  return (
    <section className="admin-customers">

      {/* Heading */}
      <div className="customers-page-heading">
        <div>
          <span className="customers-eyebrow">STORE MANAGEMENT</span>
          <h1>Customers</h1>
          <p>View and manage your Brew Haven customers.</p>
        </div>
      </div>

      {/* Summary */}
      <div className="customers-summary-grid">
        <div className="customers-summary-card">
          <span>Total Customers</span>
          <h2>{customers.length}</h2>
        </div>

        <div className="customers-summary-card">
          <span>Total Orders</span>
          <h2>
            {totalOrders}
          </h2>
        </div>

        <div className="customers-summary-card">
          <span>Total Customer Spending</span>
          <h2>LKR {totalSpent.toLocaleString("en-LK")}</h2>
        </div>
      </div>

      {/* Customer Table */}
      <div className="customers-list-panel">

        <div className="customers-list-heading">
          <div>
            <h3>All Customers</h3>
            <p>Customer details and purchase history.</p>
          </div>

          <input
            type="text"
            className="customers-search"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="customers-table-wrapper">
          <table className="customers-table">
            <thead>
              <tr>
                <th>CUSTOMER</th>
                <th>PHONE</th>
                <th>ORDERS</th>
                <th>TOTAL SPENT</th>
                <th>JOINED DATE</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="no-customers">Loading customers...</td></tr>
              ) : error ? (
                <tr><td colSpan="6" className="no-customers">{error}</td></tr>
              ) : filteredCustomers.map((customer) => (
                <tr key={customer._id}>
                  <td>
                    <div className="customer-info">
                      <div className="customer-avatar">
                        {customer.name?.charAt(0) || "C"}
                      </div>

                      <div>
                        <strong>{customer.name}</strong>
                        <span>{customer.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>{customer.phone || "—"}</td>

                  <td>{customer.orders}</td>

                  <td className="customer-spent">
                    LKR {customer.spent.toLocaleString("en-LK")}
                  </td>

                  <td>{formatDate(customer.createdAt)}</td>

                  <td>
                    <button
                      className="customer-view-btn"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && !error && filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan="6" className="no-customers">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="customer-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="customer-modal-close"
              onClick={() => setSelectedCustomer(null)}
            >
              ×
            </button>

            <div className="customer-modal-avatar">
              {selectedCustomer.name?.charAt(0) || "C"}
            </div>

            <span className="customer-modal-label">CUSTOMER PROFILE</span>

            <h2>{selectedCustomer.name}</h2>

            <div className="customer-detail-list">
              <div>
                <span>Email</span>
                <strong>{selectedCustomer.email}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>{selectedCustomer.phone || "Not provided"}</strong>
              </div>

              <div>
                <span>Total Orders</span>
                <strong>{selectedCustomer.orders}</strong>
              </div>

              <div>
                <span>Total Spent</span>
                <strong>
                  LKR {selectedCustomer.spent.toLocaleString("en-LK")}
                </strong>
              </div>

              <div>
                <span>Joined Date</span>
                <strong>{formatDate(selectedCustomer.createdAt)}</strong>
              </div>
            </div>

            <button
              className="customer-modal-done"
              onClick={() => setSelectedCustomer(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </section>
  );
}

export default AdminCustomers;