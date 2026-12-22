import React, { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./AdminBookings.css";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/admin/bookings", {
      token: localStorage.getItem("adminToken"),
    })
      .then((data) => setBookings(data.bookings || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      const data = await apiRequest(`/admin/bookings/${id}/status`, {
        method: "PUT",
        token: localStorage.getItem("adminToken"),
        body: JSON.stringify({ status: newStatus }),
      });
      setBookings((previous) =>
        previous.map((booking) => booking._id === id ? data.booking : booking)
      );
      setSelectedBooking((previous) =>
        previous?._id === id ? data.booking : previous
      );
    } catch (requestError) {
      alert(requestError.message);
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      `${booking.customerName} ${booking._id} ${booking.occasion}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter = filter === "All" || booking.status === filter;

    return matchesSearch && matchesFilter;
  });

  const [today] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  });
  const upcomingBookings = bookings.filter(
    (booking) =>
      new Date(booking.bookingDate) >= today &&
      booking.status !== "Cancelled" &&
      booking.status !== "Completed"
  ).length;
  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";
  const bookingDetails = selectedBooking?.details
    ? Object.entries(selectedBooking.details).filter(
        ([, value]) => value !== null && value !== "" && value !== undefined
      )
    : [];

  return (
    <div className="bookings-page">
      <div className="bookings-heading">
        <div>
          <span className="admin-eyebrow">EVENT MANAGEMENT</span>
          <h1>Party Bookings</h1>
          <p>Manage customer celebrations and event reservations.</p>
        </div>
      </div>

      <div className="booking-stats">
        <div className="booking-stat-card">
          <span>Total Bookings</span>
          <h2>{bookings.length}</h2>
          <small>All reservations</small>
        </div>

        <div className="booking-stat-card">
          <span>Pending</span>
          <h2>{bookings.filter((b) => b.status === "Pending").length}</h2>
          <small>Awaiting confirmation</small>
        </div>

        <div className="booking-stat-card">
          <span>Confirmed</span>
          <h2>{bookings.filter((b) => b.status === "Confirmed").length}</h2>
          <small>Approved bookings</small>
        </div>

        <div className="booking-stat-card">
          <span>Upcoming</span>
          <h2>{upcomingBookings}</h2>
          <small>Future events</small>
        </div>
      </div>

      <div className="bookings-table-card">
        <div className="bookings-toolbar">
          <div>
            <h3>All Reservations</h3>
            <p>View and manage party bookings.</p>
          </div>

          <div className="booking-controls">
            <input
              type="text"
              placeholder="Search bookings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="bookings-table-wrapper">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>BOOKING ID</th>
                <th>CUSTOMER</th>
                <th>EVENT TYPE</th>
                <th>EVENT DATE</th>
                <th>GUESTS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="booking-empty">Loading bookings...</td></tr>
              ) : error ? (
                <tr><td colSpan="7" className="booking-empty">{error}</td></tr>
              ) : filteredBookings.length > 0 ? (
                filteredBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td className="booking-id">#{booking._id.slice(-6).toUpperCase()}</td>

                    <td>
                      <strong>{booking.customerName}</strong>
                      <small>{booking.phone || booking.email}</small>
                    </td>

                    <td>{booking.occasion || (booking.bookingType === "party" ? "Party" : "Table reservation")}</td>
                    <td>{formatDate(booking.bookingDate)}{booking.bookingTime ? ` · ${booking.bookingTime}` : ""}</td>
                    <td>{booking.guests} Guests</td>

                    <td>
                      <select
                        className={`booking-status ${booking.status.toLowerCase()}`}
                        value={booking.status}
                        onChange={(e) =>
                          updateStatus(booking._id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td>
                      <button
                        className="booking-view-btn"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="booking-empty">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="booking-table-footer">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </div>
      </div>

      {selectedBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="booking-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="booking-modal-close"
              onClick={() => setSelectedBooking(null)}
            >
              ×
            </button>

            <span className="admin-eyebrow">BOOKING DETAILS</span>
            <h2>{selectedBooking.customerName}</h2>
            <p className="booking-modal-id">#{selectedBooking._id}</p>

            <div className="booking-detail-grid">
              <div>
                <span>Event Type</span>
                <strong>{selectedBooking.occasion || (selectedBooking.bookingType === "party" ? "Party" : "Table reservation")}</strong>
              </div>
              <div>
                <span>Event Date</span>
                <strong>{formatDate(selectedBooking.bookingDate)} {selectedBooking.bookingTime}</strong>
              </div>
              <div>
                <span>Guests</span>
                <strong>{selectedBooking.guests}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{selectedBooking.status}</strong>
              </div>
              <div>
                <span>Phone</span>
                <strong>{selectedBooking.phone || "—"}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{selectedBooking.email}</strong>
              </div>
            </div>

            <div className="booking-notes">
              <span>Special Notes</span>
              <p>{selectedBooking.specialRequests || "No special requests."}</p>
              {selectedBooking.estimatedTotal > 0 && (
                <p>Estimated total: LKR {selectedBooking.estimatedTotal.toLocaleString("en-LK")}</p>
              )}
            </div>

            {bookingDetails.length > 0 && (
              <div className="booking-notes">
                <span>Celebration selections</span>
                {bookingDetails.map(([key, value]) => (
                  <p key={key}>
                    <strong>{key.replace(/([A-Z])/g, " $1")}: </strong>
                    {typeof value === "object" ? JSON.stringify(value) : value}
                  </p>
                ))}
              </div>
            )}

            <button
              className="booking-modal-done"
              onClick={() => setSelectedBooking(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminBookings;