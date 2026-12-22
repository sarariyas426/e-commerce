import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api";
import "./Checkout.css";

const FALLBACK_IMG = "https://placehold.co/200x200/ead4b3/4a2f21?text=Brew+Haven";

function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [cart, setCart] = useState([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [payhereCheckout, setPayhereCheckout] = useState(null);
  const [pendingPaymentOrderId, setPendingPaymentOrderId] = useState("");
  const [paymentConfigLoading, setPaymentConfigLoading] = useState(true);
  const [paymentConfigError, setPaymentConfigError] = useState("");
  const [paymentSetupMessage, setPaymentSetupMessage] = useState("");
  const [onlinePaymentAvailable, setOnlinePaymentAvailable] = useState(false);
  const [orderError, setOrderError] = useState("");
  const payhereForm = useRef(null);

  const [deliveryType, setDeliveryType] = useState("delivery");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [billingDetails, setBillingDetails] = useState({
    address: "",
    city: "",
  });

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
      const savedCart = JSON.parse(localStorage.getItem("brewHavenCart") || "[]");
      setCart(Array.isArray(savedCart) ? savedCart : []);
    } catch (error) {
      console.error("Error loading cart:", error);
      setCart([]);
    }
  }, []);

  useEffect(() => {
    apiRequest("/orders/payhere/status")
      .then((data) => {
        setOnlinePaymentAvailable(data.configured);
        setPaymentSetupMessage(data.setupMessage || "");
      })
      .catch((error) => setPaymentConfigError(error.message))
      .finally(() => setPaymentConfigLoading(false));
  }, []);

  useEffect(() => {
    if (payhereCheckout && payhereForm.current) {
      payhereForm.current.submit();
    }
  }, [payhereCheckout]);

  const formatPrice = (price) =>
    `Rs. ${Math.round(Number(price || 0)).toLocaleString("en-LK")}`;

  const getQuantity = (item) => Number(item.quantity || 1);

  // item.price is already stored in Rupees.
  const getItemPrice = (item) => Number(item.price || 0) * getQuantity(item);

  // PRICE CALCULATIONS
  const subtotal = cart.reduce((sum, item) => sum + getItemPrice(item), 0);
  const deliveryFee = deliveryType === "delivery" ? 250 : 0;
  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + deliveryFee + tax;
  const itemCount = cart.reduce((n, item) => n + getQuantity(item), 0);

  const updateCustomer = (field, value) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
  };

  const finishOrder = (order) => {
    localStorage.removeItem("brewHavenCart");
    setOrderNumber(order.orderId || order._id);
    setOrderPlaced(true);
    setCart([]);
  };

  // PLACE ORDER
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!user) {
      navigate("/login", { state: { from: "/checkout" } });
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

    if (paymentMethod === "online" && paymentConfigLoading) {
      setOrderError("Please wait while PayHere availability is checked.");
      return;
    }

    if (paymentMethod === "online" && !onlinePaymentAvailable) {
      setOrderError(
        paymentConfigError
          ? `Unable to check PayHere availability: ${paymentConfigError}`
          : paymentSetupMessage ||
            "PayHere sandbox is not configured yet. Ask an admin to configure it in Payment Settings."
      );
      return;
    }

    const orderDetails = {
      items: cart.map((item) => ({
        productId: item.productId,
        quantity: getQuantity(item),
        customization: item.customization || {},
        instructions: item.instructions || "",
      })),
      fulfillment: deliveryType,
      paymentMethod,
      customerName: customer.name.trim(),
      customerEmail: customer.email.trim(),
      phone: customer.phone,
      deliveryAddress: customer.address,
      deliveryCity: customer.city,
      billingAddress:
        deliveryType === "delivery" ? customer.address : billingDetails.address,
      billingCity:
        deliveryType === "delivery" ? customer.city : billingDetails.city,
      customerNote: customer.instructions,
    };

    try {
      setSavingOrder(true);
      setOrderError("");
      if (paymentMethod === "online") {
        let onlineOrderId = pendingPaymentOrderId;
        if (!onlineOrderId) {
          const data = await apiRequest("/orders", {
            method: "POST",
            token: localStorage.getItem("brewHavenToken"),
            body: JSON.stringify(orderDetails),
          });
          onlineOrderId = data.order._id;
          setPendingPaymentOrderId(onlineOrderId);
        }

        const checkout = await apiRequest(
          `/orders/${onlineOrderId}/payhere-checkout`,
          {
            method: "POST",
            token: localStorage.getItem("brewHavenToken"),
          }
        );
        setPayhereCheckout(checkout.payment);
        setPendingPaymentOrderId("");
      } else {
        const data = await apiRequest("/orders", {
          method: "POST",
          token: localStorage.getItem("brewHavenToken"),
          body: JSON.stringify(orderDetails),
        });
        finishOrder(data.order);
      }
    } catch (error) {
      setOrderError(error.message);
    } finally {
      setSavingOrder(false);
    }
  };

  if (payhereCheckout) {
    return (
      <div className="cx-page cx-center">
        <div className="cx-result cx-result-dark">
          <div className="cx-result-icon">↗</div>
          <span className="cx-eyebrow">BREW HAVEN · PAYHERE SANDBOX</span>
          <h1>Connecting to <em>PayHere</em></h1>
          <p>
            You are being securely redirected to PayHere to complete your payment.
            If the redirect does not start, use the button below.
          </p>
          <form
            ref={payhereForm}
            action={payhereCheckout.gatewayUrl}
            method="POST"
            className="cx-result-actions"
          >
            {Object.entries(payhereCheckout.fields).map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))}
            <button type="submit" className="cx-btn solid">CONTINUE TO PAYHERE</button>
          </form>
        </div>
      </div>
    );
  }

  // ORDER SUCCESS
  if (orderPlaced) {
    return (
      <div className="cx-page cx-center">
        <div className="cx-result cx-result-dark">
          <div className="cx-result-icon">✓</div>
          <span className="cx-eyebrow">THANK YOU FOR CHOOSING BREW HAVEN</span>
          <h1>Order <em>received!</em></h1>
          <p>
            Thank you for your order. Our team has received it and will prepare
            your favourite coffee and treats.
          </p>

          <div className="cx-order-number">
            <span>YOUR ORDER NUMBER</span>
            <strong>{orderNumber}</strong>
          </div>

          <p className="cx-small">Please save your order number for future reference.</p>

          <div className="cx-result-actions">
            <button type="button" className="cx-btn solid" onClick={() => navigate("/dashboard")}>
              VIEW MY DASHBOARD →
            </button>
            <Link to="/menu" className="cx-btn ghost">CONTINUE SHOPPING</Link>
          </div>
        </div>
      </div>
    );
  }

  // EMPTY CART
  if (cart.length === 0) {
    return (
      <div className="cx-page cx-center">
        <div className="cx-result">
          <div className="cx-result-icon">☕</div>
          <h1>Your cart is <em>empty</em></h1>
          <p>Looks like you haven't added anything to your coffee collection yet.</p>
          <Link to="/menu" className="cx-btn solid">EXPLORE OUR MENU</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cx-page">

      {/* ================= HERO ================= */}
      <section className="cx-hero">
        <div className="cx-hero-bg"></div>

        <div className="cx-hero-in">
          <div className="cx-hero-text">
            <span className="cx-eyebrow">ALMOST THERE</span>
            <h1>Almost <em>yours,</em></h1>
            <p>A few details and your favourites are on their way.</p>
          </div>

          {/* cute glass quote in the open corner */}
          <div className="cx-quote">
            <span className="cx-quote-mark">❝</span>
            <p>Sip slow, smile more.</p>
            <small>☕ BREW HAVEN</small>
          </div>
        </div>
      </section>

      {/* ================= MAIN : IMAGES | DETAILS | SUMMARY ================= */}
      <main className="cx-main">

        {/* LEFT : photos */}
        <aside className="cx-side">
          <div className="cx-photo">
            <img
              src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600"
              alt="Fresh croissant"
              loading="lazy"
            />
            <span className="cx-chip">🥐 Fresh Bakes</span>
          </div>

          <div className="cx-photo">
            <img
              src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600"
              alt="Signature latte"
              loading="lazy"
            />
            <span className="cx-chip">☕ Signature Brews</span>
          </div>
        </aside>

        {/* CENTER : details */}
        <form id="checkout-form" className="cx-form" onSubmit={handlePlaceOrder}>

          <div className="cx-form-head">
            <h2>Your details</h2>
            <p>{itemCount} {itemCount === 1 ? "item" : "items"} · almost done</p>
          </div>

          {/* delivery + payment side by side */}
          <div className="cx-choices">

            <div className="cx-group">
              <span className="cx-label">DELIVERY</span>
              <div className="cx-pills">
                <button
                  type="button"
                  className={`cx-pill ${deliveryType === "delivery" ? "on" : ""}`}
                  onClick={() => setDeliveryType("delivery")}
                >
                  🚗 Delivery
                </button>
                <button
                  type="button"
                  className={`cx-pill ${deliveryType === "pickup" ? "on" : ""}`}
                  onClick={() => setDeliveryType("pickup")}
                >
                  🛍️ Pickup
                </button>
              </div>
            </div>

            <div className="cx-group">
              <span className="cx-label">PAYMENT METHOD</span>
              <div className="cx-pills">
                <label className={`cx-pill ${paymentMethod === "cash" ? "on" : ""} ${pendingPaymentOrderId ? "disabled" : ""}`}>
                  <input type="radio" name="payment" value="cash"
                    disabled={Boolean(pendingPaymentOrderId)}
                    checked={paymentMethod === "cash"} onChange={() => setPaymentMethod("cash")} />
                  💵 Cash
                </label>
                <label className={`cx-pill ${paymentMethod === "card" ? "on" : ""} ${pendingPaymentOrderId ? "disabled" : ""}`}>
                  <input type="radio" name="payment" value="card"
                    disabled={Boolean(pendingPaymentOrderId)}
                    checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} />
                  💳 Card at café
                </label>
                <label className={`cx-pill ${paymentMethod === "online" ? "on" : ""}`}>
                  <input type="radio" name="payment" value="online"
                    checked={paymentMethod === "online"} onChange={() => setPaymentMethod("online")} />
                  🌐 PayHere
                </label>
              </div>
              {paymentConfigLoading ? (
                <p className="cx-note">Checking PayHere availability...</p>
              ) : paymentConfigError ? (
                <p className="cx-note" role="alert">Unable to check PayHere availability.</p>
              ) : !onlinePaymentAvailable ? (
                <p className="cx-note">{paymentSetupMessage}</p>
              ) : (
                <p className="cx-note">Secure payment through PayHere sandbox.</p>
              )}
            </div>

          </div>

          {/* fields */}
          <div className="cx-grid">

            <label className="c3">
              Full Name *
              <input type="text" required value={customer.name}
                onChange={(e) => updateCustomer("name", e.target.value)}
                placeholder="Your full name" />
            </label>

            <label className="c3">
              Phone *
              <input type="tel" required value={customer.phone}
                onChange={(e) => updateCustomer("phone", e.target.value)}
                placeholder="Your phone number" />
            </label>

            <label className="c3">
              Email *
              <input type="email" required value={customer.email}
                onChange={(e) => updateCustomer("email", e.target.value)}
                placeholder="you@example.com" />
            </label>

            {deliveryType === "delivery" ? (
              <>
                <label className="c3">
                  City *
                  <input type="text" required value={customer.city}
                    onChange={(e) => updateCustomer("city", e.target.value)}
                    placeholder="Your city" />
                </label>

                <label className="c4">
                  Street Address *
                  <input type="text" required value={customer.address}
                    onChange={(e) => updateCustomer("address", e.target.value)}
                    placeholder="House number, street name" />
                </label>

                <label className="c2">
                  Postal Code
                  <input type="text" value={customer.postalCode}
                    onChange={(e) => updateCustomer("postalCode", e.target.value)}
                    placeholder="Code" />
                </label>
              </>
            ) : (
              <>
                <label className="c3">
                  Pickup Time *
                  <select required value={customer.pickupTime}
                    onChange={(e) => updateCustomer("pickupTime", e.target.value)}>
                    <option value="">Choose time</option>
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
                {paymentMethod === "online" && (
                  <>
                    <label className="c3">
                      Billing City *
                      <input type="text" required value={billingDetails.city}
                        onChange={(e) => setBillingDetails((prev) => ({ ...prev, city: e.target.value }))}
                        placeholder="Your billing city" />
                    </label>
                    <label className="c6">
                      Billing Address *
                      <input type="text" required value={billingDetails.address}
                        onChange={(e) => setBillingDetails((prev) => ({ ...prev, address: e.target.value }))}
                        placeholder="Your billing address" />
                    </label>
                  </>
                )}
              </>
            )}

            <label className="c6">
              Note for our café team
              <textarea value={customer.instructions}
                onChange={(e) => updateCustomer("instructions", e.target.value)}
                placeholder="Any special requests? Let us know..." />
            </label>

          </div>

          <p className="cx-note">
            {deliveryType === "pickup"
              ? "☕ Collect your order from our café counter."
              : "🚗 We'll deliver it fresh to your doorstep."}
          </p>
          {orderError && <p className="cx-note" role="alert">{orderError}</p>}

        </form>

        {/* RIGHT : summary */}
        <aside className="cx-summary">

          <div className="cx-summary-head">
            <span className="cx-eyebrow">YOUR SELECTION</span>
            <h2>Order Summary</h2>
          </div>

          <div className="cx-items">
            {cart.map((item, index) => (
              <div className="cx-item" key={item.id || index}>
                <img
                  src={item.image || FALLBACK_IMG}
                  alt={item.name || "Café Item"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                />

                <div className="cx-item-info">
                  <h4>{item.name || item.productName || "Café Item"}</h4>
                  <p>
                    Qty {getQuantity(item)}
                    {Object.values(item.customization || item.selected || {})
                      .filter((v) => typeof v === "string" && v)
                      .slice(0, 2)
                      .map((v) => ` · ${v}`)}
                  </p>
                </div>

                <strong>{formatPrice(getItemPrice(item))}</strong>
              </div>
            ))}
          </div>

          <div className="cx-calc">
            <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
            <div>
              <span>Delivery</span>
              <strong>{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</strong>
            </div>
            <div><span>Tax (8%)</span><strong>{formatPrice(tax)}</strong></div>

            <div className="cx-total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>
          </div>

          {/* submits the form in the middle */}
          <button type="submit" form="checkout-form" className="cx-place" disabled={savingOrder}>
            {savingOrder
              ? "CONNECTING TO PAYHERE..."
              : pendingPaymentOrderId
                ? <>RETRY PAYHERE CHECKOUT <span>→</span></>
                : paymentMethod === "online"
                  ? <>CONTINUE TO PAYHERE <span>→</span></>
                : <>PLACE ORDER <span>→</span></>}
          </button>

          <Link to="/menu" className="cx-more">+ ADD MORE ITEMS</Link>

        </aside>

      </main>

    </div>
  );
}

export default Checkout;