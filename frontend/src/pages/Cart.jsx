import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);

  const deliveryFee = 250;
  const taxRate = 0.08;

  useEffect(() => {
    loadCart();

    window.addEventListener("storage", loadCart);

    return () => window.removeEventListener("storage", loadCart);
  }, []);

  const loadCart = () => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("brewHavenCart") || "[]"
      );

      setCartItems(Array.isArray(savedCart) ? savedCart : []);
    } catch (error) {
      console.error("Error loading cart:", error);
      setCartItems([]);
    }
  };

  const saveCart = (updatedCart) => {
    localStorage.setItem(
      "brewHavenCart",
      JSON.stringify(updatedCart)
    );

    setCartItems(updatedCart);
  };

  const formatPrice = (price) => {
    return `Rs. ${Math.round(Number(price || 0)).toLocaleString("en-LK")}`;
  };

  const increaseQuantity = (index) => {
    const updatedCart = [...cartItems];

    updatedCart[index] = {
      ...updatedCart[index],
      quantity: Number(updatedCart[index].quantity || 1) + 1,
    };

    saveCart(updatedCart);
  };

  const decreaseQuantity = (index) => {
    const updatedCart = [...cartItems];

    const currentQuantity = Number(
      updatedCart[index].quantity || 1
    );

    if (currentQuantity > 1) {
      updatedCart[index] = {
        ...updatedCart[index],
        quantity: currentQuantity - 1,
      };

      saveCart(updatedCart);
    }
  };

  const removeItem = (index) => {
    const updatedCart = cartItems.filter(
      (_, itemIndex) => itemIndex !== index
    );

    saveCart(updatedCart);
  };

  // PRODUCT PRICES ARE ALREADY SAVED IN RUPEES
  const subtotal = cartItems.reduce((total, item) => {
    return (
      total +
      Number(item.price || 0) *
        Number(item.quantity || 1)
    );
  }, 0);

  const tax = Math.round(subtotal * taxRate);

  const shipping = cartItems.length > 0 ? deliveryFee : 0;

  const grandTotal = subtotal + tax + shipping;

  const handleCheckout = () => {
    if (cartItems.length === 0) return;

    navigate("/checkout", {
      state: {
        subtotal,
        tax,
        deliveryFee: shipping,
        total: grandTotal,
      },
    });
  };

  return (
    <div className="cart-page">

      {/* ANNOUNCEMENT */}
      <div className="cart-announcement">
        FRESHLY BREWED HAPPINESS · DELIVERED TO YOUR DOOR
      </div>

      {/* HEADER */}
      <header className="cart-header">

        <Link to="/" className="cart-brand">
          <span className="cart-brand-icon">B</span>

          <div>
            <h2>BREW HAVEN</h2>
            <small>COFFEE · COMFORT · COMMUNITY</small>
          </div>
        </Link>

        <nav className="cart-navigation">
          <Link to="/">Home</Link>
          <Link to="/menu">Our Menu</Link>
          <Link to="/about">Our Story</Link>
          <Link to="/reservation">Reservations</Link>
        </nav>

        <Link to="/menu" className="cart-header-button">
          CONTINUE SHOPPING
        </Link>

      </header>

      {/* PAGE HERO */}
      <section className="cart-hero">

        <div className="cart-hero-content">
          <span>YOUR BREW HAVEN EXPERIENCE</span>

          <h1>
            Your Shopping <em>Bag.</em>
          </h1>

          <p>
            Your favourites are just a few steps away.
            Take a moment and make your order perfect.
          </p>
        </div>

      </section>

      {/* BREADCRUMB */}
      <div className="cart-breadcrumb">
        <Link to="/">HOME</Link>
        <span>/</span>
        <Link to="/menu">MENU</Link>
        <span>/</span>
        <strong>YOUR CART</strong>
      </div>

      {/* CART CONTENT */}
      <main className="cart-container">

        <div className="cart-heading">

          <div>
            <span>YOUR SELECTION</span>
            <h2>Shopping Cart</h2>
          </div>

          <p>
            {cartItems.length}{" "}
            {cartItems.length === 1 ? "ITEM" : "ITEMS"}
          </p>

        </div>

        {cartItems.length === 0 ? (

          <div className="cart-empty">

            <div className="empty-cart-icon">♧</div>

            <h2>Your cart is waiting.</h2>

            <p>
              Looks like you haven't added anything delicious yet.
              Explore our menu and discover your favourites.
            </p>

            <Link to="/menu" className="cart-shop-button">
              EXPLORE OUR MENU →
            </Link>

          </div>

        ) : (

          <div className="cart-layout">

            {/* CART ITEMS */}
            <section className="cart-items-section">

              <div className="cart-items-header">
                <span>PRODUCT</span>
                <span>QUANTITY</span>
                <span>TOTAL</span>
              </div>

              {cartItems.map((item, index) => {

                const itemPrice = Number(item.price || 0);
                const quantity = Number(item.quantity || 1);

                const customization =
                  item.customization || item.selected || {};

                return (

                  <div className="cart-item" key={item.id || index}>

                    <div className="cart-item-product">

                      <img
                        src={
                          item.image ||
                          "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400"
                        }
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            "https://placehold.co/200x200/f7f3eb/35231c?text=Brew+Haven";
                        }}
                      />

                      <div className="cart-item-details">

                        <span className="cart-item-category">
                          BREW HAVEN COLLECTION
                        </span>

                        <h3>{item.name}</h3>

                        <p>{formatPrice(itemPrice)} each</p>

                        {Object.entries(customization).map(
                          ([key, value]) => (
                            <small key={key}>
                              {key}:{" "}
                              {typeof value === "object"
                                ? value?.name || value?.label || JSON.stringify(value)
                                : String(value)}
                            </small>
                          )
                        )}

                        {item.instructions && (
                          <small>
                            Note: {item.instructions}
                          </small>
                        )}

                        <button
                          type="button"
                          className="cart-remove"
                          onClick={() => removeItem(index)}
                        >
                          REMOVE ITEM
                        </button>

                      </div>

                    </div>

                    {/* QUANTITY */}
                    <div className="cart-quantity">

                      <button
                        type="button"
                        onClick={() => decreaseQuantity(index)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>

                      <span>{quantity}</span>

                      <button
                        type="button"
                        onClick={() => increaseQuantity(index)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>

                    </div>

                    {/* ITEM TOTAL */}
                    <div className="cart-item-total">
                      {formatPrice(itemPrice * quantity)}
                    </div>

                  </div>

                );
              })}

              <Link to="/menu" className="cart-continue-link">
                ← CONTINUE SHOPPING
              </Link>

            </section>

            {/* ORDER SUMMARY */}
            <aside className="cart-summary">

              <span className="summary-eyebrow">
                YOUR ORDER
              </span>

              <h2>Order Summary</h2>

              <div className="summary-line">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <div className="summary-line">
                <span>Tax (8%)</span>
                <strong>{formatPrice(tax)}</strong>
              </div>

              <div className="summary-line">
                <span>Delivery Fee</span>
                <strong>{formatPrice(shipping)}</strong>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>Estimated Total</span>
                <strong>{formatPrice(grandTotal)}</strong>
              </div>

              <button
                type="button"
                className="cart-checkout-button"
                onClick={handleCheckout}
              >
                PROCEED TO CHECKOUT →
              </button>

              <div className="cart-secure-note">
                <span>✦</span>

                <p>
                  Freshly prepared with care.
                  Your order is almost ready!
                </p>
              </div>

              <div className="cart-payment-note">
                SECURE CHECKOUT · EASY ORDERING
              </div>

            </aside>

          </div>

        )}

      </main>

      {/* PROMISE SECTION */}
      <section className="cart-promise">

        <div>
          <span>✦</span>
          <h3>Freshly Prepared</h3>
          <p>Every order made with love and care.</p>
        </div>

        <div>
          <span>♡</span>
          <h3>Quality Ingredients</h3>
          <p>Only the finest ingredients make the cut.</p>
        </div>

        <div>
          <span>☕</span>
          <h3>Made for You</h3>
          <p>Your daily coffee ritual, delivered.</p>
        </div>

      </section>

      {/* FOOTER */}
      <footer className="cart-footer">

        <div className="cart-footer-top">

          <div className="cart-footer-brand">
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
            <h4>NEED HELP?</h4>
            <Link to="/menu">Continue Shopping</Link>
            <Link to="/reservation">Book a Table</Link>
          </div>

        </div>

        <div className="cart-footer-bottom">
          <p>© 2026 BREW HAVEN. ALL RIGHTS RESERVED.</p>
          <p>MADE WITH LOVE & COFFEE.</p>
        </div>

      </footer>

    </div>
  );
}

export default Cart;