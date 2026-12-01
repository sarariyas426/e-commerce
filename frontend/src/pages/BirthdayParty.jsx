import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./BirthdayParty.css";

const cakes = [
  {
    id: 1,
    name: "Chocolate Truffle",
    price: 45,
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800",
    description: "Rich chocolate layers with silky ganache.",
  },
  {
    id: 2,
    name: "Red Velvet",
    price: 48,
    image:
      "https://images.unsplash.com/photo-1586788680434-30d324b2d6d6?w=800",
    description: "Classic red velvet with cream cheese frosting.",
  },
  {
    id: 3,
    name: "Vanilla Dream",
    price: 38,
    image:
      "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=800",
    description: "Soft vanilla sponge with fresh cream.",
  },
  {
    id: 4,
    name: "Strawberry Bliss",
    price: 50,
    image:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800",
    description: "Fresh strawberries and creamy layers.",
  },
  {
    id: 5,
    name: "Black Forest",
    price: 46,
    image:
      "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=800",
    description: "Chocolate, cherries and whipped cream.",
  },
  {
    id: 6,
    name: "Custom Celebration Cake",
    price: 65,
    image:
      "https://images.unsplash.com/photo-1535254973040-607b95d80b9b?w=800",
    description: "A beautiful cake created for your celebration.",
  },
];

const decorations = [
  {
    name: "Classic Celebration",
    price: 35,
    description: "Balloons, birthday banner & table styling",
  },
  {
    name: "Elegant Moments",
    price: 65,
    description: "Flowers, candles & elegant table decor",
  },
  {
    name: "Luxury Surprise",
    price: 110,
    description: "Premium backdrop, balloons & floral styling",
  },
  {
    name: "Dream Celebration",
    price: 150,
    description: "Full celebration styling with photo backdrop",
  },
];

const extras = [
  { name: "Flower Bouquet", price: 25 },
  { name: "Surprise Gift Box", price: 20 },
  { name: "Birthday Photo Frame", price: 15 },
  { name: "Birthday Music", price: 10 },
  { name: "Personal Message Card", price: 5 },
  { name: "Extra Candles", price: 5 },
];

const foodItems = [
  { name: "Mini Sandwich Platter", price: 30 },
  { name: "Brownie Box", price: 18 },
  { name: "Cupcake Box", price: 24 },
  { name: "Cookie Platter", price: 20 },
  { name: "Coffee Platter", price: 25 },
  { name: "Mocktail Pitcher", price: 22 },
];

const themes = [
  "Pink & Gold",
  "Rose Gold",
  "Black & Gold",
  "Burgundy & Gold",
  "White & Silver",
  "Blue & White",
];

function BirthdayParty() {
  const [step, setStep] = useState(1);

  const [party, setParty] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    guests: 2,
    duration: "2 Hours",
    occasion: "Birthday",
    specialRequests: "",
  });

  const [selectedCake, setSelectedCake] = useState(null);
  const [cakeSize, setCakeSize] = useState("1 kg");
  const [cakeMessage, setCakeMessage] = useState("");
  const [decoration, setDecoration] = useState(null);
  const [theme, setTheme] = useState("Pink & Gold");
  const [selectedFood, setSelectedFood] = useState({});
  const [selectedExtras, setSelectedExtras] = useState({});

  const cakeSizePrices = {
    "0.5 kg": 0,
    "1 kg": 15,
    "2 kg": 30,
    "3 kg": 50,
  };

  const total =
    (selectedCake ? selectedCake.price + cakeSizePrices[cakeSize] : 0) +
    (decoration ? decoration.price : 0) +
    foodItems.reduce(
      (sum, item) =>
        sum + (selectedFood[item.name] ? item.price * selectedFood[item.name] : 0),
      0
    ) +
    extras.reduce(
      (sum, item) => sum + (selectedExtras[item.name] ? item.price : 0),
      0
    );

  const updateParty = (field, value) => {
    setParty((prev) => ({ ...prev, [field]: value }));
  };

  const toggleFood = (name) => {
    setSelectedFood((prev) => ({
      ...prev,
      [name]: prev[name] ? 0 : 1,
    }));
  };

  const changeFoodQuantity = (name, amount) => {
    setSelectedFood((prev) => ({
      ...prev,
      [name]: Math.max(0, (prev[name] || 0) + amount),
    }));
  };

  const toggleExtra = (name) => {
    setSelectedExtras((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const submitBooking = (e) => {
    e.preventDefault();

    if (!selectedCake) {
      alert("Please select a birthday cake.");
      return;
    }

    if (!decoration) {
      alert("Please select a decoration package.");
      return;
    }

    const booking = {
      id: "BH-" + Date.now().toString().slice(-6),
      customer: party,
      cake: selectedCake.name,
      cakeSize,
      cakeMessage,
      decoration: decoration.name,
      theme,
      food: selectedFood,
      extras: selectedExtras,
      estimatedTotal: total,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const existingBookings =
      JSON.parse(localStorage.getItem("brewHavenBirthdayBookings")) || [];

    localStorage.setItem(
      "brewHavenBirthdayBookings",
      JSON.stringify([...existingBookings, booking])
    );

    alert(
      "Your birthday celebration request has been submitted! Booking ID: " +
        booking.id
    );

    window.location.href = "/";
  };

  return (
    <div className="birthday-page">
      {/* Announcement */}
      <div className="birthday-announcement">
        CELEBRATE THE SWEETEST MOMENTS AT BREW HAVEN
      </div>

      {/* Header */}
      <header className="birthday-header">
        <Link to="/" className="birthday-logo">
          <span className="birthday-logo-icon">B.</span>
          <span>
            BREW HAVEN
            <small>COFFEE · CAKES · CELEBRATIONS</small>
          </span>
        </Link>

        <nav className="birthday-nav">
          <Link to="/">Home</Link>
          <Link to="/menu">Our Menu</Link>
          
          <Link to="/birthday-party" className="birthday-nav-active">
            Celebrations
          </Link>
        </nav>

        <Link to="/menu" className="birthday-header-button">
          Order Online
        </Link>
      </header>

      {/* Hero */}
      <section className="birthday-hero">
        <div className="birthday-hero-overlay">
          <span className="birthday-eyebrow">
            THE ART OF CELEBRATING
          </span>

          <h1>
            Your Moments.
            <br />
            Our Magic.
          </h1>

          <p>
            A little cake, a little sparkle, and a whole lot of love.
            Let us create a birthday celebration worth remembering.
          </p>

          <button
            className="birthday-hero-button"
            onClick={() =>
              document
                .getElementById("birthday-planner")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            PLAN YOUR CELEBRATION
          </button>
        </div>
      </section>

      {/* Introduction */}
      <section className="birthday-intro">
        <span className="birthday-eyebrow">A SPECIAL DAY, BEAUTIFULLY DONE</span>

        <h2>Make It A Little More Magical.</h2>

        <p>
          From dreamy birthday cakes to beautiful decorations, thoughtful
          surprises and delicious treats, create your own celebration
          experience at Brew Haven.
        </p>
      </section>

      {/* Booking Planner */}
      <section className="birthday-planner" id="birthday-planner">
        <div className="birthday-planner-heading">
          <span className="birthday-eyebrow">YOUR CELEBRATION, YOUR WAY</span>
          <h2>Plan Your Birthday Party</h2>
          <p>Every little detail matters. Let's make yours unforgettable.</p>
        </div>

        {/* Progress */}
        <div className="birthday-progress">
          {[
            "Details",
            "Cake",
            "Decor",
            "Treats",
            "Review",
          ].map((label, index) => (
            <div
              key={label}
              className={`birthday-progress-item ${
                step === index + 1 ? "active" : ""
              } ${step > index + 1 ? "completed" : ""}`}
            >
              <div className="birthday-progress-circle">
                {step > index + 1 ? "✓" : index + 1}
              </div>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <form onSubmit={submitBooking}>
          {/* STEP 1 */}
          {step === 1 && (
            <div className="birthday-step">
              <div className="birthday-step-title">
                <span>STEP 01</span>
                <h3>Tell Us About Your Celebration</h3>
                <p>Let's start with the details of your special day.</p>
              </div>

              <div className="birthday-form-grid">
                <label>
                  Your Name *
                  <input
                    type="text"
                    required
                    value={party.name}
                    onChange={(e) => updateParty("name", e.target.value)}
                    placeholder="Your full name"
                  />
                </label>

                <label>
                  Email Address *
                  <input
                    type="email"
                    required
                    value={party.email}
                    onChange={(e) => updateParty("email", e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>

                <label>
                  Phone Number *
                  <input
                    type="tel"
                    required
                    value={party.phone}
                    onChange={(e) => updateParty("phone", e.target.value)}
                    placeholder="Your phone number"
                  />
                </label>

                <label>
                  Celebration Type
                  <select
                    value={party.occasion}
                    onChange={(e) => updateParty("occasion", e.target.value)}
                  >
                    <option>Birthday</option>
                    <option>Surprise Birthday</option>
                    <option>Anniversary</option>
                    <option>Graduation</option>
                    <option>Baby Shower</option>
                    <option>Other Celebration</option>
                  </select>
                </label>

                <label>
                  Celebration Date *
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={party.date}
                    onChange={(e) => updateParty("date", e.target.value)}
                  />
                </label>

                <label>
                  Preferred Time *
                  <select
                    required
                    value={party.time}
                    onChange={(e) => updateParty("time", e.target.value)}
                  >
                    <option value="">Choose a time</option>
                    <option>10:00 AM</option>
                    <option>11:00 AM</option>
                    <option>12:00 PM</option>
                    <option>1:00 PM</option>
                    <option>2:00 PM</option>
                    <option>3:00 PM</option>
                    <option>4:00 PM</option>
                    <option>5:00 PM</option>
                    <option>6:00 PM</option>
                    <option>7:00 PM</option>
                    <option>8:00 PM</option>
                  </select>
                </label>

                <label>
                  Number of Guests
                  <select
                    value={party.guests}
                    onChange={(e) => updateParty("guests", e.target.value)}
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20].map((num) => (
                      <option key={num} value={num}>
                        {num} Guests
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Party Duration
                  <select
                    value={party.duration}
                    onChange={(e) => updateParty("duration", e.target.value)}
                  >
                    <option>1 Hour</option>
                    <option>2 Hours</option>
                    <option>3 Hours</option>
                    <option>4 Hours</option>
                  </select>
                </label>
              </div>

              <label className="birthday-full-label">
                Special Instructions
                <textarea
                  value={party.specialRequests}
                  onChange={(e) =>
                    updateParty("specialRequests", e.target.value)
                  }
                  placeholder="Tell us about the surprise or any special requests..."
                />
              </label>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="birthday-step">
              <div className="birthday-step-title">
                <span>STEP 02</span>
                <h3>Choose Your Celebration Cake</h3>
                <p>Because every birthday deserves a beautiful cake.</p>
              </div>

              <div className="birthday-cake-grid">
                {cakes.map((cake) => (
                  <button
                    type="button"
                    key={cake.id}
                    className={`birthday-cake-card ${
                      selectedCake?.id === cake.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedCake(cake)}
                  >
                    <div className="birthday-cake-image">
                      <img
                        src={cake.image}
                        alt={cake.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800";
                        }}
                      />
                      {selectedCake?.id === cake.id && (
                        <span className="birthday-selected-badge">
                          SELECTED ✓
                        </span>
                      )}
                    </div>

                    <div className="birthday-cake-content">
                      <h4>{cake.name}</h4>
                      <p>{cake.description}</p>
                      <strong>${cake.price.toFixed(2)}</strong>
                    </div>
                  </button>
                ))}
              </div>

              <div className="birthday-customization">
                <label>
                  Cake Size
                  <select
                    value={cakeSize}
                    onChange={(e) => setCakeSize(e.target.value)}
                  >
                    <option>0.5 kg</option>
                    <option>1 kg</option>
                    <option>2 kg</option>
                    <option>3 kg</option>
                  </select>
                </label>

                <label>
                  Birthday Cake Message
                  <input
                    type="text"
                    maxLength={50}
                    value={cakeMessage}
                    onChange={(e) => setCakeMessage(e.target.value)}
                    placeholder="Happy Birthday, Sarah!"
                  />
                </label>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="birthday-step">
              <div className="birthday-step-title">
                <span>STEP 03</span>
                <h3>Style Your Celebration</h3>
                <p>Choose the atmosphere you've always dreamed of.</p>
              </div>

              <div className="birthday-decoration-grid">
                {decorations.map((item, index) => (
                  <button
                    type="button"
                    key={item.name}
                    className={`birthday-decoration-card ${
                      decoration?.name === item.name ? "selected" : ""
                    }`}
                    onClick={() => setDecoration(item)}
                  >
                    <div className="birthday-decoration-icon">
                      {["🎈", "🌸", "✨", "🎊"][index]}
                    </div>

                    <h4>{item.name}</h4>
                    <p>{item.description}</p>
                    <strong>${item.price.toFixed(2)}</strong>

                    {decoration?.name === item.name && (
                      <span className="birthday-decoration-check">✓</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="birthday-theme-section">
                <h4>Choose Your Colour Theme</h4>

                <div className="birthday-theme-grid">
                  {themes.map((item, index) => (
                    <button
                      type="button"
                      key={item}
                      className={`birthday-theme ${
                        theme === item ? "selected" : ""
                      }`}
                      onClick={() => setTheme(item)}
                    >
                      <span
                        className={`birthday-theme-dot theme-dot-${index}`}
                      ></span>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="birthday-step">
              <div className="birthday-step-title">
                <span>STEP 04</span>
                <h3>Add Something Delicious</h3>
                <p>Complete your celebration with delicious café favourites.</p>
              </div>

              <div className="birthday-food-grid">
                {foodItems.map((item) => (
                  <div className="birthday-food-card" key={item.name}>
                    <div>
                      <h4>{item.name}</h4>
                      <strong>${item.price.toFixed(2)}</strong>
                    </div>

                    <div className="birthday-food-controls">
                      <button
                        type="button"
                        onClick={() => changeFoodQuantity(item.name, -1)}
                      >
                        −
                      </button>

                      <span>{selectedFood[item.name] || 0}</span>

                      <button
                        type="button"
                        onClick={() => changeFoodQuantity(item.name, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="birthday-extras-section">
                <h4>Surprise Extras</h4>

                <div className="birthday-extras-grid">
                  {extras.map((item) => (
                    <button
                      type="button"
                      key={item.name}
                      className={`birthday-extra-card ${
                        selectedExtras[item.name] ? "selected" : ""
                      }`}
                      onClick={() => toggleExtra(item.name)}
                    >
                      <span>
                        {selectedExtras[item.name] ? "✓" : "+"}
                      </span>

                      <div>
                        <strong>{item.name}</strong>
                        <small>${item.price.toFixed(2)}</small>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="birthday-step">
              <div className="birthday-step-title">
                <span>STEP 05</span>
                <h3>Your Celebration Summary</h3>
                <p>Review everything before sending your booking request.</p>
              </div>

              <div className="birthday-summary">
                <div className="birthday-summary-section">
                  <h4>Celebration Details</h4>
                  <p>
                    <strong>Name:</strong> {party.name}
                  </p>
                  <p>
                    <strong>Occasion:</strong> {party.occasion}
                  </p>
                  <p>
                    <strong>Date:</strong> {party.date}
                  </p>
                  <p>
                    <strong>Time:</strong> {party.time}
                  </p>
                  <p>
                    <strong>Guests:</strong> {party.guests}
                  </p>
                  <p>
                    <strong>Duration:</strong> {party.duration}
                  </p>
                </div>

                <div className="birthday-summary-section">
                  <h4>Cake</h4>
                  <p>
                    {selectedCake?.name} — ${selectedCake?.price.toFixed(2)}
                  </p>
                  <p>
                    Size: {cakeSize} (+$
                    {cakeSizePrices[cakeSize].toFixed(2)})
                  </p>
                  <p>Message: {cakeMessage || "No message"}</p>
                </div>

                <div className="birthday-summary-section">
                  <h4>Decoration</h4>
                  <p>
                    {decoration?.name} — ${decoration?.price.toFixed(2)}
                  </p>
                  <p>Theme: {theme}</p>
                </div>

                <div className="birthday-summary-section">
                  <h4>Food & Drinks</h4>

                  {foodItems
                    .filter((item) => selectedFood[item.name])
                    .map((item) => (
                      <p key={item.name}>
                        {item.name} × {selectedFood[item.name]} — $
                        {(item.price * selectedFood[item.name]).toFixed(2)}
                      </p>
                    ))}

                  {!foodItems.some((item) => selectedFood[item.name]) && (
                    <p>No additional food selected.</p>
                  )}
                </div>

                <div className="birthday-summary-section">
                  <h4>Surprise Extras</h4>

                  {extras
                    .filter((item) => selectedExtras[item.name])
                    .map((item) => (
                      <p key={item.name}>
                        {item.name} — ${item.price.toFixed(2)}
                      </p>
                    ))}

                  {!extras.some((item) => selectedExtras[item.name]) && (
                    <p>No extras selected.</p>
                  )}
                </div>

                <div className="birthday-summary-total">
                  <span>Estimated Celebration Total</span>
                  <strong>${total.toFixed(2)}</strong>
                </div>
              </div>

              <div className="birthday-confirmation-note">
                Your request will be reviewed by the café team. The date,
                time, availability and final pricing will be confirmed
                separately.
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="birthday-step-navigation">
            {step > 1 && (
              <button
                type="button"
                className="birthday-back-button"
                onClick={() => setStep(step - 1)}
              >
                ← BACK
              </button>
            )}

            <div className="birthday-step-price">
              Estimated Total
              <strong>${total.toFixed(2)}</strong>
            </div>

            {step < 5 ? (
              <button
                type="button"
                className="birthday-next-button"
                onClick={() => {
                  if (step === 1) {
                    if (
                      !party.name ||
                      !party.email ||
                      !party.phone ||
                      !party.date ||
                      !party.time
                    ) {
                      alert("Please complete all required celebration details.");
                      return;
                    }
                  }

                  if (step === 2 && !selectedCake) {
                    alert("Please select your cake.");
                    return;
                  }

                  if (step === 3 && !decoration) {
                    alert("Please select a decoration package.");
                    return;
                  }

                  setStep(step + 1);
                }}
              >
                CONTINUE →
              </button>
            ) : (
              <button
                type="button"
                className="birthday-next-button"
                onClick={submitBooking}
              >
                REQUEST BOOKING →
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Celebration Inspiration */}
      <section className="birthday-inspiration">
        <div className="birthday-inspiration-content">
          <span className="birthday-eyebrow">MEMORIES MADE HERE</span>
          <h2>Good Coffee. Good Cake. Good Memories.</h2>
          <p>
            The best celebrations aren't just about the decorations.
            They're about the people, the laughter and those moments
            you wish could last a little longer.
          </p>
          <Link to="/menu">EXPLORE OUR MENU →</Link>
        </div>

        <div className="birthday-inspiration-image">
          <img
            src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200"
            alt="Beautiful celebration"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="birthday-footer">
        <div className="birthday-footer-top">
          <div>
            <h2>B. BREW HAVEN</h2>
            <p>Good coffee. Great company. Beautiful celebrations.</p>
          </div>

          <div className="birthday-footer-links">
            <Link to="/">Home</Link>
            <Link to="/menu">Menu</Link>
            <Link to="/reservation">Reservations</Link>
            <Link to="/birthday-party">Celebrations</Link>
          </div>
        </div>

        <div className="birthday-footer-bottom">
          © 2026 Brew Haven Coffee House. Made with love & coffee.
        </div>
      </footer>
    </div>
  );
}

export default BirthdayParty;