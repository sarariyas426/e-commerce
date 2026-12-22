import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api";
import "./Reservation.css";

function Reservation() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    date: "",
    time: "",
    guests: "2",
    seating: "Indoor Seating",
    occasion: "",
    requests: "",
  });

  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSaving(true);
    try {
      const data = await apiRequest("/bookings", {
        method: "POST",
        token: localStorage.getItem("brewHavenToken"),
        body: JSON.stringify({
          customerName: formData.name,
          email: formData.email,
          phone: formData.phone,
          bookingDate: formData.date,
          bookingTime: formData.time,
          guests: formData.guests,
          occasion: formData.occasion,
          bookingType: "reservation",
          seating: formData.seating,
          specialRequests: formData.requests,
        }),
      });
      setConfirmation({ ...formData, id: data.booking._id });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toLocaleDateString("en-CA");

  return (
    <div className="reservation-page">

      {/* ANNOUNCEMENT */}
      <div className="reservation-announcement">
        YOUR TABLE IS WAITING · RESERVE YOUR BREW HAVEN EXPERIENCE
      </div>

      {/* HEADER */}
      <header className="reservation-header">

        <Link to="/" className="reservation-brand">
          <span className="reservation-logo">B</span>

          <div>
            <h2>BREW HAVEN</h2>
            <small>COFFEE · COMFORT · COMMUNITY</small>
          </div>
        </Link>

        <nav className="reservation-navigation">
          <Link to="/">Home</Link>
          <Link to="/menu">Our Menu</Link>
          <Link to="/about">Our Story</Link>
          <Link to="/reservation" className="reservation-active">
            Reservations
          </Link>
        </nav>

        <Link to="/menu" className="reservation-order-button">
          ORDER ONLINE
        </Link>

      </header>

      {/* HERO */}
      <section className="reservation-hero">

        <div className="reservation-hero-overlay"></div>

        <div className="reservation-hero-content">

          <span>AN INVITATION TO SLOW DOWN</span>

          <h1>
            A Table for <em>Good Times.</em>
          </h1>

          <p>
            Great coffee, beautiful conversations and moments
            worth remembering. Your favourite corner is waiting.
          </p>

          <a href="#reservation-form" className="reservation-hero-button">
            RESERVE YOUR TABLE ↓
          </a>

        </div>

        <div className="reservation-hero-note">
          BREW HAVEN · EST. WITH LOVE
        </div>

      </section>

      {/* INTRO */}
      <section className="reservation-intro">

        <span>THE BREW HAVEN EXPERIENCE</span>

        <h2>
          Make Room for <em>Something Special.</em>
        </h2>

        <p>
          Whether it's a slow morning coffee, a catch-up with friends
          or a special celebration, we'd love to save you a seat.
        </p>

        <div className="reservation-decoration">✦</div>

      </section>

      {/* RESERVATION CONTENT */}
      <section className="reservation-main" id="reservation-form">

        <div className="reservation-image-side">

          <img
            src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1000"
            alt="Elegant Brew Haven style cafe interior"
          />

          <div className="reservation-image-caption">
            <span>YOUR CORNER OF COMFORT</span>
            <h3>Come for the Coffee. Stay for the Moments.</h3>
          </div>

        </div>

        <div className="reservation-form-side">

          {!confirmation ? (

            <>

              <span className="reservation-form-eyebrow">
                BOOK YOUR EXPERIENCE
              </span>

              <h2>Reserve a Table</h2>

              <p className="reservation-form-description">
                Tell us a little about your visit.
                We'll take care of the rest.
              </p>

              <form onSubmit={handleSubmit}>

                <div className="reservation-field">
                  <label>FULL NAME *</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="reservation-form-row">

                  <div className="reservation-field">
                    <label>EMAIL ADDRESS *</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="reservation-field">
                    <label>PHONE NUMBER *</label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Your phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                </div>

                <div className="reservation-form-row">

                  <div className="reservation-field">
                    <label>RESERVATION DATE *</label>
                    <input
                      type="date"
                      name="date"
                      min={today}
                      value={formData.date}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="reservation-field">
                    <label>PREFERRED TIME *</label>
                    <select
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select time</option>
                      <option value="08:00 AM">08:00 AM</option>
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="12:00 PM">12:00 PM</option>
                      <option value="01:00 PM">01:00 PM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="03:00 PM">03:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                      <option value="06:00 PM">06:00 PM</option>
                      <option value="07:00 PM">07:00 PM</option>
                      <option value="08:00 PM">08:00 PM</option>
                      <option value="09:00 PM">09:00 PM</option>
                    </select>
                  </div>

                </div>

                <div className="reservation-form-row">

                  <div className="reservation-field">
                    <label>NUMBER OF GUESTS *</label>
                    <select
                      name="guests"
                      value={formData.guests}
                      onChange={handleChange}
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="5">5 Guests</option>
                      <option value="6">6 Guests</option>
                      <option value="7">7 Guests</option>
                      <option value="8">8 Guests</option>
                    </select>
                  </div>

                  <div className="reservation-field">
                    <label>SEATING PREFERENCE *</label>
                    <select
                      name="seating"
                      value={formData.seating}
                      onChange={handleChange}
                    >
                      <option>Indoor Seating</option>
                      <option>Outdoor Seating</option>
                      <option>Window Seating</option>
                    </select>
                  </div>

                </div>

                <div className="reservation-field">
                  <label>SPECIAL OCCASION</label>
                  <select
                    name="occasion"
                    value={formData.occasion}
                    onChange={handleChange}
                  >
                    <option value="">Select an occasion</option>
                    <option>Birthday</option>
                    <option>Anniversary</option>
                    <option>Business Meeting</option>
                    <option>Friends Gathering</option>
                    <option>Casual Visit</option>
                  </select>
                </div>

                <div className="reservation-field">
                  <label>SPECIAL REQUESTS</label>
                  <textarea
                    name="requests"
                    placeholder="Any special requests? Let us know..."
                    value={formData.requests}
                    onChange={handleChange}
                    rows="4"
                  />
                </div>

                {error && <p className="reservation-form-note" role="alert">{error}</p>}

                <button
                  type="submit"
                  className="reservation-submit-button"
                  disabled={saving}
                >
                  {saving ? "SENDING REQUEST..." : "CONFIRM RESERVATION →"}
                </button>

                <p className="reservation-form-note">
                  ✦ Your reservation request will be saved for confirmation.
                </p>

              </form>

            </>

          ) : (

            <div className="reservation-success">

              <div className="reservation-success-icon">✓</div>

              <span>THANK YOU FOR CHOOSING BREW HAVEN</span>

              <h2>Your Table Request is Received!</h2>

              <p>
                Thank you, {confirmation.name}.
                We've received your reservation request.
              </p>

              <div className="reservation-confirmation-details">

                <p>
                  <strong>Booking Reference:</strong>
                  BH-{confirmation.id}
                </p>

                <p>
                  <strong>Date:</strong> {confirmation.date}
                </p>

                <p>
                  <strong>Time:</strong> {confirmation.time}
                </p>

                <p>
                  <strong>Guests:</strong> {confirmation.guests}
                </p>

                <p>
                  <strong>Seating:</strong> {confirmation.seating}
                </p>

                <p>
                  <strong>Status:</strong> Pending confirmation
                </p>

              </div>

              <p className="reservation-pending-note">
                Your booking is a request, not a confirmed table.
                The café will need to confirm availability.
              </p>

              <Link to="/" className="reservation-home-button">
                BACK TO HOMEPAGE
              </Link>

            </div>

          )}

        </div>

      </section>

      {/* EXPERIENCE */}
      <section className="reservation-experience">

        <div className="reservation-experience-heading">
          <span>MORE THAN A COFFEE SHOP</span>

          <h2>
            A Place for Every <em>Little Moment.</em>
          </h2>
        </div>

        <div className="reservation-experience-grid">

          <div>
            <span>01</span>
            <h3>Slow Mornings</h3>
            <p>
              Start your day with fresh coffee and
              something delicious from our bakery.
            </p>
          </div>

          <div>
            <span>02</span>
            <h3>Good Company</h3>
            <p>
              Catch up with friends, share stories
              and enjoy the comfort of good food.
            </p>
          </div>

          <div>
            <span>03</span>
            <h3>Special Moments</h3>
            <p>
              Celebrate birthdays, anniversaries
              and life's little milestones with us.
            </p>
          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="reservation-footer">

        <div className="reservation-footer-top">

          <div>
            <h2>BREW HAVEN</h2>
            <span>COFFEE · COMFORT · COMMUNITY</span>

            <p>
              A little corner of comfort, where every cup
              tells a story and every visit feels like home.
            </p>
          </div>

          <div>
            <h4>EXPLORE</h4>
            <Link to="/">Home</Link>
            <Link to="/menu">Our Menu</Link>
            <Link to="/about">Our Story</Link>
          </div>

          <div>
            <h4>VISIT US</h4>
            <p>Monday – Sunday</p>
            <p>8:00 AM – 10:00 PM</p>
            <p>Fresh coffee, every day.</p>
          </div>

          <div>
            <h4>EXPERIENCE</h4>
            <Link to="/reservation">Reserve a Table</Link>
            <Link to="/menu">Order Online</Link>
          </div>

        </div>

        <div className="reservation-footer-bottom">
          <p>© 2026 BREW HAVEN. ALL RIGHTS RESERVED.</p>
          <p>MADE WITH LOVE & COFFEE.</p>
        </div>

      </footer>

    </div>
  );
}

export default Reservation;