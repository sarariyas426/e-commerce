import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Checkout.css";

function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [cart, setCart] = useState([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const [deliveryType, setDeliveryType] = useState("delivery");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  const [customer, setCustomer] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    postalCode: "",
    instructions: "",
    pickupTime: "",
  });

  // LOAD CART
  useEffect(() => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("brewHavenCart") || "[]"
      );

      setCart(Array.isArray(savedCart) ? savedCart : []);
    } catch (error) {
      console.error("Error loading cart:", error);
      setCart([]);
    }
  }, []);

  // FORMAT RUPEES
  const formatPrice = (price) => {
    return `Rs. ${Math.round(Number(price || 0)).toLocaleString("en-LK")}`;
  };

  // QUANTITY
  const getQuantity = (item) => {
    return Number(item.quantity || 1);
  };

  // ITEM TOTAL
  // item.price is already stored in Rupees.
  const getItemPrice = (item) => {
    return Number(item.price || 0) * getQuantity(item);
  };

  // PRICE CALCULATIONS
  const subtotal = cart.reduce(
    (sum, item) => sum + getItemPrice(item),
    0
  );

  const deliveryFee = deliveryType === "delivery" ? 250 : 0;

  const tax = Math.round(subtotal * 0.08);

  const total = subtotal + deliveryFee + tax;

  // UPDATE CUSTOMER
  const updateCustomer = (field, value) => {
    setCustomer((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // PLACE ORDER
  const handlePlaceOrder = (e) => {
    e.preventDefault();

    if (!user) {
      navigate("/login", {
        state: { from: "/checkout" },
      });
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty. Please add products first.");
      navigate("/menu");
      return;
    }

    if (
      deliveryType === "delivery" &&
      (!customer.address.trim() || !customer.city.trim())
    ) {
      alert("Please enter your delivery address and city.");
      return;
    }

    if (deliveryType === "pickup" && !customer.pickupTime) {
      alert("Please select your preferred pickup time.");
      return;
    }

    const newOrderNumber =
      "BH" + Date.now().toString().slice(-7);

    const orderCustomer = {
      ...customer,
      name: customer.name || user.name || "",
      email: user.email || customer.email,
    };

    const newOrder = {
      id: newOrderNumber,
      orderNumber: newOrderNumber,

      name: orderCustomer.name,
      email: orderCustomer.email,
      phone: orderCustomer.phone,
      customer: orderCustomer,

      deliveryType,
      paymentMethod,
      items: cart,

      currency: "LKR",

      subtotal: subtotal,
      deliveryFee: deliveryFee,
      tax: tax,
      total: total,

      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    try {
      const existingOrders = JSON.parse(
        localStorage.getItem("brewHavenOrders") || "[]"
      );

      if (!Array.isArray(existingOrders)) {
        throw new Error("Invalid order storage");
      }

      localStorage.setItem(
        "brewHavenOrders",
        JSON.stringify([...existingOrders, newOrder])
      );

      localStorage.removeItem("brewHavenCart");

      setOrderNumber(newOrderNumber);
      setOrderPlaced(true);
      setCart([]);

    } catch (error) {
      console.error("Error saving order:", error);
      alert("Unable to save your order. Please try again.");
    }
  };

  // ORDER SUCCESS
  if (orderPlaced) {
    return (
      <div className="checkout-page">

        <div className="checkout-success">

          <div className="checkout-success-icon">✓</div>

          <span className="checkout-eyebrow">
            THANK YOU FOR CHOOSING BREW HAVEN
          </span>

          <h1>Your Order Is Confirmed!</h1>

          <p>
            Thank you for your order. We're getting your
            favourite coffee and treats ready.
          </p>

          <div className="checkout-order-number">
            <span>YOUR ORDER NUMBER</span>
            <strong>{orderNumber}</strong>
          </div>

          <p className="checkout-success-note">
            Please save your order number for future reference.
          </p>

          <div className="checkout-success-actions">

            <button
              type="button"
              className="checkout-primary-button"
              onClick={() => navigate("/dashboard")}
            >
              VIEW MY DASHBOARD →
            </button>

            <Link
              to="/menu"
              className="checkout-secondary-button"
            >
              CONTINUE SHOPPING
            </Link>

          </div>

        </div>

      </div>
    );
  }

  // EMPTY CART
  if (cart.length === 0) {
    return (
      <div className="checkout-page">

        <div className="checkout-empty">

          <span>☕</span>

          <h1>Your Cart Is Empty</h1>

          <p>
            Looks like you haven't added anything to your
            coffee collection yet.
          </p>

          <Link
            to="/menu"
            className="checkout-primary-button"
          >
            EXPLORE OUR MENU
          </Link>

        </div>

      </div>
    );
  }

  return (
    <div className="checkout-page">

      {/* ANNOUNCEMENT */}
      <div className="checkout-announcement">
        FRESHLY BREWED. BEAUTIFULLY DELIVERED.
      </div>

      {/* HEADER */}
      <header className="checkout-header">

        <Link to="/" className="checkout-brand">

          <span className="checkout-brand-icon">B.</span>

          <span>
            BREW HAVEN
            <small>COFFEE HOUSE</small>
          </span>

        </Link>

        <nav className="checkout-nav">
          <Link to="/">Home</Link>
          <Link to="/menu">Menu</Link>
          <Link to="/reservation">Reservations</Link>
        </nav>

        <Link to="/cart" className="checkout-cart-link">
          ← BACK TO CART
        </Link>

      </header>

      {/* HERO */}
      <section className="checkout-hero">

        <div>

          <span className="checkout-eyebrow">
            ALMOST THERE
          </span>

          <h1>Complete Your Order.</h1>

          <p>
            A few details, and your favourite Brew Haven
            moments will be on their way.
          </p>

          <div className="checkout-breadcrumb">
            <Link to="/menu">Menu</Link>
            <span> / </span>
            <Link to="/cart">Cart</Link>
            <span> / </span>
            <strong>Checkout</strong>
          </div>

        </div>

      </section>

      {/* MAIN CHECKOUT */}
      <main className="checkout-container">

        <form
          className="checkout-form"
          onSubmit={handlePlaceOrder}
        >

          {/* DELIVERY METHOD */}
          <section className="checkout-section">

            <div className="checkout-section-heading">

              <span>01</span>

              <div>
                <h2>Delivery Method</h2>
                <p>How would you like to receive your order?</p>
              </div>

            </div>

            <div className="checkout-methods">

              <button
                type="button"
                className={`checkout-method ${
                  deliveryType === "delivery" ? "active" : ""
                }`}
                onClick={() => setDeliveryType("delivery")}
              >

                <span className="checkout-method-icon">🚗</span>

                <span className="checkout-method-text">
                  <strong>Home Delivery</strong>
                  <small>Delivered to your doorstep</small>
                </span>

                <span className="checkout-radio">
                  {deliveryType === "delivery" ? "●" : "○"}
                </span>

              </button>

              <button
                type="button"
                className={`checkout-method ${
                  deliveryType === "pickup" ? "active" : ""
                }`}
                onClick={() => setDeliveryType("pickup")}
              >

                <span className="checkout-method-icon">🛍️</span>

                <span className="checkout-method-text">
                  <strong>Store Pickup</strong>
                  <small>Collect from Brew Haven</small>
                </span>

                <span className="checkout-radio">
                  {deliveryType === "pickup" ? "●" : "○"}
                </span>

              </button>

            </div>

          </section>

          {/* CUSTOMER INFORMATION */}
          <section className="checkout-section">

            <div className="checkout-section-heading">

              <span>02</span>

              <div>
                <h2>Your Information</h2>
                <p>Your contact details.</p>
              </div>

            </div>

            <div className="checkout-input-grid">

              <label>
                Full Name *

                <input
                  type="text"
                  required
                  value={customer.name}
                  onChange={(e) =>
                    updateCustomer("name", e.target.value)
                  }
                  placeholder="Your full name"
                />

              </label>

              <label>
                Email Address *

                <input
                  type="email"
                  required
                  value={customer.email}
                  onChange={(e) =>
                    updateCustomer("email", e.target.value)
                  }
                  placeholder="you@example.com"
                />

              </label>

              <label>
                Phone Number *

                <input
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={(e) =>
                    updateCustomer("phone", e.target.value)
                  }
                  placeholder="Your phone number"
                />

              </label>

            </div>

          </section>

          {/* DELIVERY ADDRESS */}
          {deliveryType === "delivery" && (

            <section className="checkout-section">

              <div className="checkout-section-heading">

                <span>03</span>

                <div>
                  <h2>Delivery Address</h2>
                  <p>Where should we deliver?</p>
                </div>

              </div>

              <div className="checkout-input-grid">

                <label className="checkout-full-width">
                  Street Address *

                  <input
                    type="text"
                    required
                    value={customer.address}
                    onChange={(e) =>
                      updateCustomer("address", e.target.value)
                    }
                    placeholder="House number, street name"
                  />

                </label>

                <label>
                  City *

                  <input
                    type="text"
                    required
                    value={customer.city}
                    onChange={(e) =>
                      updateCustomer("city", e.target.value)
                    }
                    placeholder="Your city"
                  />

                </label>

                <label>
                  Postal Code

                  <input
                    type="text"
                    value={customer.postalCode}
                    onChange={(e) =>
                      updateCustomer("postalCode", e.target.value)
                    }
                    placeholder="Postal code"
                  />

                </label>

              </div>

            </section>

          )}

          {/* PICKUP DETAILS */}
          {deliveryType === "pickup" && (

            <section className="checkout-section">

              <div className="checkout-section-heading">

                <span>03</span>

                <div>
                  <h2>Pickup Details</h2>
                  <p>Choose your collection time.</p>
                </div>

              </div>

              <div className="checkout-pickup-box">

                <div>
                  <h3>Brew Haven Coffee House</h3>
                  <p>Collect your order from our café counter.</p>
                </div>

                <label>
                  Preferred Pickup Time *

                  <select
                    required
                    value={customer.pickupTime}
                    onChange={(e) =>
                      updateCustomer("pickupTime", e.target.value)
                    }
                  >
                    <option value="">Choose pickup time</option>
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

              </div>

            </section>

          )}

          {/* SPECIAL INSTRUCTIONS */}
          <section className="checkout-section">

            <div className="checkout-section-heading">

              <span>04</span>

              <div>
                <h2>Special Instructions</h2>
                <p>Anything our café team should know?</p>
              </div>

            </div>

            <label>
              Additional Notes

              <textarea
                value={customer.instructions}
                onChange={(e) =>
                  updateCustomer("instructions", e.target.value)
                }
                placeholder="Any special requests? Let us know..."
              />

            </label>

          </section>

          {/* PAYMENT */}
          <section className="checkout-section checkout-payment-section">

            <div className="checkout-section-heading">

              <span>05</span>

              <div>
                <h2>Payment Method</h2>
                <p>Choose how you would like to pay.</p>
              </div>

            </div>

            <div className="checkout-payment-options">

              <label
                className={`checkout-payment ${
                  paymentMethod === "cash" ? "active" : ""
                }`}
              >

                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  checked={paymentMethod === "cash"}
                  onChange={() => setPaymentMethod("cash")}
                />

                <span>💵</span>

                <div>
                  <strong>Cash</strong>
                  <small>Pay on delivery / pickup</small>
                </div>

              </label>

              <label
                className={`checkout-payment ${
                  paymentMethod === "card" ? "active" : ""
                }`}
              >

                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                />

                <span>💳</span>

                <div>
                  <strong>Card</strong>
                  <small>Demo selection</small>
                </div>

              </label>

              <label
                className={`checkout-payment ${
                  paymentMethod === "online" ? "active" : ""
                }`}
              >

                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                />

                <span>🌐</span>

                <div>
                  <strong>Online</strong>
                  <small>Demo selection</small>
                </div>

              </label>

            </div>

            <p className="checkout-payment-note">
              Card and online payment are demonstration options only.
              No real payment is processed.
            </p>

          </section>

          {/* PLACE ORDER */}
          <button
            type="submit"
            className="checkout-place-order"
          >
            PLACE YOUR ORDER <span>→</span>
          </button>

          <p className="checkout-secure-note">
            ♡ Thank you for supporting Brew Haven.
          </p>

        </form>

        {/* ORDER SUMMARY */}
        <aside className="checkout-summary">

          <div className="checkout-summary-header">

            <span>YOUR SELECTION</span>
            <h2>Order Summary</h2>
            <p>{cart.length} item(s) in your order</p>

          </div>

          <div className="checkout-summary-items">

            {cart.map((item, index) => (

              <div
                className="checkout-summary-product"
                key={item.id || index}
              >

                <div className="checkout-summary-image">

                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300"
                    }
                    alt={item.name || "Café Item"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300";
                    }}
                  />

                </div>

                <div className="checkout-summary-product-info">

                  <h4>
                    {item.name || item.productName || "Café Item"}
                  </h4>

                  <p>Qty: {getQuantity(item)}</p>

                  {Object.entries(
                    item.customization || item.selected || {}
                  ).map(([key, value]) => (

                    <small key={key}>
                      {key}:{" "}
                      {typeof value === "object"
                        ? value?.name || value?.label || JSON.stringify(value)
                        : String(value)}
                    </small>

                  ))}

                </div>

                <strong>
                  {formatPrice(getItemPrice(item))}
                </strong>

              </div>

            ))}

          </div>

          {/* PRICE CALCULATION */}
          <div className="checkout-summary-calculation">

            <div>
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div>
              <span>Delivery Fee</span>

              <strong>
                {deliveryFee === 0
                  ? "FREE"
                  : formatPrice(deliveryFee)}
              </strong>
            </div>

            <div>
              <span>Estimated Tax (8%)</span>
              <strong>{formatPrice(tax)}</strong>
            </div>

            <div className="checkout-total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

          </div>

          <div className="checkout-summary-message">

            <span>☕</span>

            <p>
              Made with love, freshly prepared and carefully
              packed just for you.
            </p>

          </div>

          <Link to="/menu" className="checkout-continue-link">
            + ADD MORE ITEMS
          </Link>

        </aside>

      </main>

      {/* FOOTER */}
      <footer className="checkout-footer">

        <div className="checkout-footer-content">

          <div>
            <h2>B. BREW HAVEN</h2>
            <p>Good coffee. Great company. Always.</p>
          </div>

          <div className="checkout-footer-links">
            <Link to="/">Home</Link>
            <Link to="/menu">Menu</Link>
            <Link to="/reservation">Reservations</Link>
          </div>

        </div>

        <div className="checkout-footer-bottom">
          © 2026 Brew Haven Coffee House. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default Checkout;