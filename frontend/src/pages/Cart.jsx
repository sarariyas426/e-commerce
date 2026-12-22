import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";

const FALLBACK_IMG = "https://placehold.co/240x240/ead4b3/4a2f21?text=Brew+Haven";

function Cart() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const loadCart = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("brewHavenCart") || "[]");
        setCartItems(Array.isArray(saved) ? saved : []);
      } catch (error) {
        console.error("Unable to load cart:", error);
        setCartItems([]);
      }
    };
    loadCart();
    window.addEventListener("storage", loadCart);
    return () => window.removeEventListener("storage", loadCart);
  }, []);

  const saveCart = (updated) => {
    setCartItems(updated);
    localStorage.setItem("brewHavenCart", JSON.stringify(updated));
  };

  const formatPrice = (price) =>
    `Rs. ${Math.round(Number(price) || 0).toLocaleString("en-LK")}`;

  const getQuantity = (item) => {
    const q = Number(item.quantity || 1);
    return Number.isFinite(q) && q > 0 ? q : 1;
  };

  const getUnitPrice = (item) => {
    const p = Number(item.price || 0);
    return Number.isFinite(p) && p >= 0 ? p : 0;
  };

  const changeQuantity = (index, delta) => {
    saveCart(
      cartItems.map((item, i) =>
        i === index
          ? { ...item, quantity: Math.max(1, getQuantity(item) + delta) }
          : item
      )
    );
  };

  const removeItem = (index) => {
    saveCart(cartItems.filter((_, i) => i !== index));
  };

  const formatCustomValue = (value) => {
    if (value === null || value === undefined || value === "") return "";
    if (Array.isArray(value)) return value.filter(Boolean).join(", ");
    if (typeof value === "object") {
      return Object.entries(value)
        .filter(([, v]) => v !== null && v !== "")
        .map(([k, v]) => `${k}: ${v}`)
        .join(" · ");
    }
    return String(value);
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + getUnitPrice(item) * getQuantity(item),
    0
  );
  const tax = Math.round(subtotal * 0.08);
  const deliveryFee = cartItems.length > 0 ? 250 : 0;
  const grandTotal = subtotal + tax + deliveryFee;
  const itemCount = cartItems.reduce((n, item) => n + getQuantity(item), 0);

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    navigate("/checkout", {
      state: { subtotal, tax, deliveryFee, total: grandTotal },
    });
  };

  return (
    <div className="ct-page">
      {/* ================= HERO ================= */}
      <section className="ct-hero">
        <div className="ct-hero-bg"></div>

        <div className="ct-hero-in">
          <div className="ct-hero-text">
            <span className="ct-eyebrow">A LITTLE MOMENT OF JOY</span>
            <h1>Your <em>sweet</em> bag</h1>
            <p>Every good day deserves something delicious.</p>
          </div>

          <div className="ct-quote">
            <span className="ct-quote-mark">❝</span>
            <p>Good things brew here.</p>
            <small>☕ BREW HAVEN</small>
          </div>
        </div>
      </section>

      {/* ================= MAIN ================= */}
      <main className="ct-main">
        {cartItems.length === 0 ? (
          <section className="ct-empty">
            <div className="ct-empty-icon">☕</div>
            <span className="ct-eyebrow dark">NOTHING IN YOUR BAG YET</span>
            <h2>Your cart is <em>empty</em></h2>
            <p>
              Your next favourite coffee or freshly baked treat is waiting to be
              discovered. Explore our menu and find something lovely.
            </p>
            <Link to="/menu" className="ct-btn solid">EXPLORE OUR MENU →</Link>
          </section>
        ) : (
          <>
            {/* LEFT : items */}
            <section className="ct-list">
              <div className="ct-list-head">
                <h2>Shopping bag</h2>
                <span className="ct-count">
                  {itemCount} {itemCount === 1 ? "ITEM" : "ITEMS"}
                </span>
              </div>

              <div className="ct-cards">
                {cartItems.map((item, index) => {
                  const quantity = getQuantity(item);
                  const itemTotal = getUnitPrice(item) * quantity;
                  const customization = formatCustomValue(item.customization);

                  return (
                    <article
                      className="ct-card"
                      key={item.id || `${item.productId || item.name || "item"}-${index}`}
                    >
                      <img
                        src={item.image || FALLBACK_IMG}
                        alt={item.name || "Brew Haven product"}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />

                      <div className="ct-card-info">
                        <span className="ct-cat">
                          {item.category || "BREW HAVEN FAVOURITE"}
                        </span>
                        <h3>{item.name || "Coffee delight"}</h3>
                        <p>{formatPrice(getUnitPrice(item))} each</p>

                        {customization && (
                          <small className="ct-tag">{customization}</small>
                        )}
                        {item.instructions && (
                          <small className="ct-note-line">Note: {item.instructions}</small>
                        )}

                        <button
                          type="button"
                          className="ct-remove"
                          onClick={() => removeItem(index)}
                        >
                          REMOVE ×
                        </button>
                      </div>

                      <div className="ct-card-side">
                        <strong className="ct-line-total">{formatPrice(itemTotal)}</strong>

                        <div className="ct-qty" aria-label="Change quantity">
                          <button
                            type="button"
                            onClick={() => changeQuantity(index, -1)}
                            disabled={quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            onClick={() => changeQuantity(index, 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="ct-list-foot">
                <Link to="/menu" className="ct-continue">← CONTINUE SHOPPING</Link>
                <span>
                  Bag subtotal: <strong>{formatPrice(subtotal)}</strong>
                </span>
              </div>
            </section>

            {/* RIGHT : summary */}
            <aside className="ct-summary">
              <span className="ct-eyebrow">A LITTLE BREAKDOWN</span>
              <h2>Order summary</h2>

              <div className="ct-calc">
                <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
                <div><span>Tax (8%)</span><strong>{formatPrice(tax)}</strong></div>
                <div><span>Delivery</span><strong>{formatPrice(deliveryFee)}</strong></div>

                <div className="ct-total">
                  <span>Total</span>
                  <strong>{formatPrice(grandTotal)}</strong>
                </div>
              </div>

              <button type="button" className="ct-place" onClick={handleCheckout}>
                PROCEED TO CHECKOUT <span>→</span>
              </button>

              <p className="ct-hint">🛍️ Choose pickup at checkout and delivery is free.</p>

              <div className="ct-perks">
                <div><span>☕</span><small>FRESHLY<br />BREWED</small></div>
                <div><span>✦</span><small>MADE WITH<br />LOVE</small></div>
                <div><span>♡</span><small>EVERY<br />BITE</small></div>
              </div>
            </aside>
          </>
        )}
      </main>
    </div>
  );
}

export default Cart;