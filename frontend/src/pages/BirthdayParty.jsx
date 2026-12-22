import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api";
import "./BirthdayParty.css";

/* ================= DATA (prices in Rs.) ================= */

const cakes = [
  { id: 1, name: "Chocolate Truffle", price: 4500, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300" },
  { id: 2, name: "Red Velvet", price: 4800, image: "https://images.unsplash.com/photo-1586788680434-30d324b2d6d6?w=300" },
  { id: 3, name: "Vanilla Dream", price: 3800, image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=300" },
  { id: 4, name: "Strawberry Bliss", price: 5000, image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=300" },
  { id: 5, name: "Black Forest", price: 4600, image: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=300" },
  { id: 6, name: "Custom Cake", price: 6500, image: "https://images.unsplash.com/photo-1535254973040-607b95d80b9b?w=300" },
];

const cakeSizePrices = { "0.5 kg": 0, "1 kg": 1500, "2 kg": 3000, "3 kg": 5000 };

const decorations = [
  { id: 1, name: "Classic Table", price: 3500, note: "Balloons, banner & table styling", image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500" },
  { id: 2, name: "Elegant Moments", price: 6500, note: "Flowers, candles & table decor", image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=500" },
  { id: 3, name: "Luxury Surprise", price: 11000, note: "Backdrop, balloons & florals", image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=500" },
  { id: 4, name: "Dream Setup", price: 15000, note: "Full styling + photo backdrop", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=500" },
];

const themes = ["Pink & Gold", "Rose Gold", "Black & Gold", "Burgundy & Gold", "White & Silver", "Blue & White"];

const foodItems = [
  { id: 1, name: "Sandwich Platter", price: 3000 },
  { id: 2, name: "Brownie Box", price: 1800 },
  { id: 3, name: "Cupcake Box", price: 2400 },
  { id: 4, name: "Cookie Platter", price: 2000 },
  { id: 5, name: "Coffee Platter", price: 2500 },
  { id: 6, name: "Mocktail Pitcher", price: 2200 },
];

const extras = [
  { id: 1, name: "Flower Bouquet", price: 2500 },
  { id: 2, name: "Surprise Gift Box", price: 2000 },
  { id: 3, name: "Photo Frame", price: 1500 },
  { id: 4, name: "Birthday Music", price: 1000 },
  { id: 5, name: "Message Card", price: 500 },
  { id: 6, name: "Extra Candles", price: 500 },
];

const times = [
  "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM",
  "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM",
];

const formatPrice = (n) => `Rs. ${Math.round(Number(n) || 0).toLocaleString("en-LK")}`;

/* ================= COMPONENT ================= */

function BirthdayParty() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [bookingId, setBookingId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [party, setParty] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    occasion: "Birthday",
    date: "",
    time: "",
    guests: 2,
    duration: "2 Hours",
    specialRequests: "",
  });

  const [selectedCake, setSelectedCake] = useState(null);
  const [cakeSize, setCakeSize] = useState("1 kg");
  const [cakeMessage, setCakeMessage] = useState("");
  const [decoration, setDecoration] = useState(null);
  const [theme, setTheme] = useState("Pink & Gold");
  const [selectedFood, setSelectedFood] = useState({});
  const [selectedExtras, setSelectedExtras] = useState({});

  /* ---------- totals ---------- */
  const foodTotal = Object.entries(selectedFood).reduce((sum, [id, qty]) => {
    const item = foodItems.find((f) => f.id === Number(id));
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const extrasTotal = Object.entries(selectedExtras).reduce((sum, [id, on]) => {
    const item = extras.find((x) => x.id === Number(id));
    return sum + (on && item ? item.price : 0);
  }, 0);

  const cakeTotal = selectedCake ? selectedCake.price + (cakeSizePrices[cakeSize] || 0) : 0;
  const total = cakeTotal + (decoration?.price || 0) + foodTotal + extrasTotal;

  /* ---------- handlers ---------- */
  const updateParty = (field, value) => setParty((p) => ({ ...p, [field]: value }));

  const changeFood = (id, qty) =>
    setSelectedFood((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });

  const toggleExtra = (id) => setSelectedExtras((p) => ({ ...p, [id]: !p[id] }));

  const goToStep2 = (e) => {
    e.preventDefault();
    setError("");
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitBooking = async () => {
    if (!selectedCake || !decoration) {
      setError("Please choose a cake and a table setup to continue.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const data = await apiRequest("/bookings", {
        method: "POST",
        token: localStorage.getItem("brewHavenToken"),
        body: JSON.stringify({
          customerName: party.name,
          email: party.email,
          phone: party.phone,
          bookingDate: party.date,
          bookingTime: party.time,
          guests: party.guests,
          occasion: party.occasion,
          bookingType: "party",
          duration: party.duration,
          specialRequests: party.specialRequests,
          estimatedTotal: total,
          details: {
            cake: selectedCake.name,
            cakeSize,
            cakeMessage,
            decoration: decoration.name,
            theme,
            food: selectedFood,
            extras: selectedExtras,
          },
        }),
      });
      setBookingId(data.booking._id);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  /* ---------- success ---------- */
  if (bookingId) {
    return (
      <div className="bp-page bp-center">
        <div className="bp-result">
          <div className="bp-result-icon">🎂</div>
          <span className="bp-eyebrow dark">REQUEST RECEIVED</span>
          <h1>See you at the <em>café!</em></h1>
          <p>
            Our team will confirm your celebration shortly and get your table
            ready with all the little details.
          </p>

          <div className="bp-booking-no">
            <span>YOUR BOOKING ID</span>
            <strong>{bookingId}</strong>
          </div>

          <div className="bp-result-actions">
            <Link to="/" className="bp-btn solid">BACK TO HOME</Link>
            <Link to="/dashboard" className="bp-btn ghost">my dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  const foodLines = Object.entries(selectedFood)
    .map(([id, qty]) => ({ item: foodItems.find((f) => f.id === Number(id)), qty }))
    .filter((l) => l.item);

  const extraLines = Object.entries(selectedExtras)
    .filter(([, on]) => on)
    .map(([id]) => extras.find((x) => x.id === Number(id)))
    .filter(Boolean);

  return (
    <div className="bp-page">
      {/* ================= HERO ================= */}
      <section className="bp-hero">
        <div className="bp-hero-bg"></div>

        <header className="bp-nav">
          <Link to="/" className="bp-brand"><span>☕</span> Brew Haven</Link>

          <ol className="bp-steps">
            <li className={step === 1 ? "now" : "done"}><b>{step === 1 ? "1" : "✓"}</b> Your day</li>
            <li className={step === 2 ? "now" : ""}><b>2</b> Your table</li>
          </ol>

          <Link to="/" className="bp-back">← Home</Link>
        </header>

        <div className="bp-hero-in">
          <div className="bp-hero-text">
            <span className="bp-eyebrow">LITTLE MOMENTS, BIG MEMORIES</span>
            <h1>Celebrate <em>with us</em></h1>
            <p>Tell us the occasion – we'll set up a pretty table at the café.</p>
          </div>

          <div className="bp-polaroids" aria-hidden="true">
            <img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300" alt="" />
            <img src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=300" alt="" />
            <img src="https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=300" alt="" />
          </div>
        </div>
      </section>

      {/* ================= MAIN ================= */}
      <main className={`bp-main step-${step}`}>
        {/* LEFT PHOTOS (step 1 only) */}
        {step === 1 && (
          <aside className="bp-side">
            <div className="bp-photo">
              <img src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=500" alt="Birthday table setup" loading="lazy" />
              <span className="bp-chip">🎀 Pretty Tables</span>
            </div>
            <div className="bp-photo">
              <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500" alt="Cozy café corner" loading="lazy" />
              <span className="bp-chip">☕ Cozy Corners</span>
            </div>
          </aside>
        )}

        {/* ---------- STEP 1 : DETAILS ---------- */}
        {step === 1 && (
          <form id="party-form" className="bp-card" onSubmit={goToStep2}>
            <div className="bp-card-head">
              <h2>Your day</h2>
              <p>STEP 1 OF 2</p>
            </div>

            <div className="bp-grid">
              <label className="c3">
                Full Name *
                <input type="text" required value={party.name} placeholder="Your name"
                  onChange={(e) => updateParty("name", e.target.value)} />
              </label>

              <label className="c3">
                Phone *
                <input type="tel" required value={party.phone} placeholder="Contact number"
                  onChange={(e) => updateParty("phone", e.target.value)} />
              </label>

              <label className="c4">
                Email *
                <input type="email" required value={party.email} placeholder="you@example.com"
                  onChange={(e) => updateParty("email", e.target.value)} />
              </label>

              <label className="c2">
                Occasion
                <select value={party.occasion} onChange={(e) => updateParty("occasion", e.target.value)}>
                  <option>Birthday</option>
                  <option>Surprise Party</option>
                  <option>Anniversary</option>
                  <option>Graduation</option>
                  <option>Baby Shower</option>
                  <option>Other</option>
                </select>
              </label>

              <label className="c2">
                Date *
                <input type="date" required value={party.date}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => updateParty("date", e.target.value)} />
              </label>

              <label className="c2">
                Time *
                <select required value={party.time} onChange={(e) => updateParty("time", e.target.value)}>
                  <option value="">Choose time</option>
                  {times.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>

              <label className="c1">
                Guests
                <input type="number" min="1" max="100" value={party.guests}
                  onChange={(e) => updateParty("guests", e.target.value)} />
              </label>

              <label className="c3">
                Duration
                <select value={party.duration} onChange={(e) => updateParty("duration", e.target.value)}>
                  <option>1 Hour</option>
                  <option>2 Hours</option>
                  <option>3 Hours</option>
                  <option>4 Hours</option>
                  <option>Full Day</option>
                </select>
              </label>

              <label className="c6">
                Anything special?
                <textarea value={party.specialRequests} placeholder="Tell us about your dream celebration..."
                  onChange={(e) => updateParty("specialRequests", e.target.value)} />
              </label>
            </div>

            <p className="bp-note">🎈 No payment now – we'll confirm everything with you first.</p>
          </form>
        )}

        {/* ---------- STEP 2 : STYLE ---------- */}
        {step === 2 && (
          <section className="bp-card bp-style">
            <div className="bp-card-head">
              <h2>Your table</h2>
              <p>STEP 2 OF 2</p>
            </div>

            {/* CAKE */}
            <div className="bp-block">
              <span className="bp-label">🎂 CHOOSE A CAKE</span>
              <div className="bp-cakes">
                {cakes.map((cake) => (
                  <button
                    type="button"
                    key={cake.id}
                    className={`bp-cake ${selectedCake?.id === cake.id ? "on" : ""}`}
                    onClick={() => setSelectedCake(cake)}
                  >
                    <img src={cake.image} alt={cake.name} loading="lazy" />
                    <span>
                      <b>{cake.name}</b>
                      <small>{formatPrice(cake.price)}</small>
                    </span>
                  </button>
                ))}
              </div>

              <div className="bp-row">
                <label>
                  Size
                  <select value={cakeSize} onChange={(e) => setCakeSize(e.target.value)}>
                    <option value="0.5 kg">0.5 kg – included</option>
                    <option value="1 kg">1 kg – +Rs. 1,500</option>
                    <option value="2 kg">2 kg – +Rs. 3,000</option>
                    <option value="3 kg">3 kg – +Rs. 5,000</option>
                  </select>
                </label>
                <label>
                  Message on cake
                  <input type="text" value={cakeMessage} placeholder="Happy Birthday..."
                    onChange={(e) => setCakeMessage(e.target.value)} />
                </label>
              </div>
            </div>

            {/* TABLE SETUP */}
            <div className="bp-block">
              <span className="bp-label">🎀 PICK YOUR TABLE SETUP</span>
              <div className="bp-decor">
                {decorations.map((d) => (
                  <button
                    type="button"
                    key={d.id}
                    className={`bp-decor-card ${decoration?.id === d.id ? "on" : ""}`}
                    onClick={() => setDecoration(d)}
                  >
                    <img src={d.image} alt={d.name} loading="lazy" />
                    <span className="bp-decor-info">
                      <b>{d.name}</b>
                      <small>{d.note}</small>
                      <em>{formatPrice(d.price)}</em>
                    </span>
                    {decoration?.id === d.id && <i className="bp-tick">✓</i>}
                  </button>
                ))}
              </div>

              <div className="bp-pills">
                {themes.map((t) => (
                  <button
                    type="button"
                    key={t}
                    className={`bp-pill ${theme === t ? "on" : ""}`}
                    onClick={() => setTheme(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* TREATS + EXTRAS */}
            <div className="bp-two">
              <div className="bp-block">
                <span className="bp-label">🍰 TREATS &amp; DRINKS</span>
                <div className="bp-treats">
                  {foodItems.map((item) => (
                    <div className="bp-treat" key={item.id}>
                      <span>
                        <b>{item.name}</b>
                        <small>{formatPrice(item.price)}</small>
                      </span>
                      <div className="bp-qty">
                        <button type="button" onClick={() => changeFood(item.id, (selectedFood[item.id] || 0) - 1)}>−</button>
                        <span>{selectedFood[item.id] || 0}</span>
                        <button type="button" onClick={() => changeFood(item.id, (selectedFood[item.id] || 0) + 1)}>+</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bp-block">
                <span className="bp-label">✿ LITTLE EXTRAS</span>
                <div className="bp-extras">
                  {extras.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={`bp-extra ${selectedExtras[item.id] ? "on" : ""}`}
                      onClick={() => toggleExtra(item.id)}
                    >
                      <span>{selectedExtras[item.id] ? "✓" : "+"}</span>
                      <b>{item.name}</b>
                      <small>{formatPrice(item.price)}</small>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && <p className="bp-error">{error}</p>}
          </section>
        )}

        {/* ---------- SUMMARY ---------- */}
        <aside className="bp-summary">
          <span className="bp-eyebrow">YOUR CELEBRATION</span>
          <h2>Summary</h2>

          <div className="bp-facts">
            <div><span>Occasion</span><strong>{party.occasion}</strong></div>
            <div><span>When</span><strong>{party.date ? `${party.date}${party.time ? ` · ${party.time}` : ""}` : "—"}</strong></div>
            <div><span>Guests</span><strong>{party.guests || "—"}</strong></div>
          </div>

          <div className="bp-lines">
            {selectedCake && (
              <div><span>{selectedCake.name} ({cakeSize})</span><strong>{formatPrice(cakeTotal)}</strong></div>
            )}
            {decoration && (
              <div><span>{decoration.name} · {theme}</span><strong>{formatPrice(decoration.price)}</strong></div>
            )}
            {foodLines.map(({ item, qty }) => (
              <div key={item.id}><span>{item.name} × {qty}</span><strong>{formatPrice(item.price * qty)}</strong></div>
            ))}
            {extraLines.map((item) => (
              <div key={item.id}><span>{item.name}</span><strong>{formatPrice(item.price)}</strong></div>
            ))}
            {!selectedCake && !decoration && foodLines.length === 0 && extraLines.length === 0 && (
              <p className="bp-empty">Your choices will appear here ☕</p>
            )}
          </div>

          <div className="bp-total">
            <span>Estimated total</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          {step === 1 ? (
            <button type="submit" form="party-form" className="bp-place">
              CONTINUE <span>→</span>
            </button>
          ) : (
            <>
              <button type="button" className="bp-place" onClick={submitBooking} disabled={saving}>
                {saving ? "SENDING REQUEST..." : <>REQUEST BOOKING <span>♡</span></>}
              </button>
              <button type="button" className="bp-more" onClick={() => setStep(1)}>
                ← EDIT MY DETAILS
              </button>
            </>
          )}
        </aside>
      </main>

      <footer className="bp-footer">
        <span>☕ Brew Haven</span>
        <p>Good coffee. Great company. Always.</p>
        <small>© {new Date().getFullYear()} Brew Haven Coffee House</small>
      </footer>
    </div>
  );
}

export default BirthdayParty;