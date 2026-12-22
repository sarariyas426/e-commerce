import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api";
import "./Checkout.css";

function PaymentResult({ cancelled = false }) {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order_id") || "";
  const [paymentStatus, setPaymentStatus] = useState("Pending");
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) {
      return undefined;
    }

    let active = true;
    const checkStatus = async () => {
      try {
        for (let attempt = 0; attempt < 10; attempt += 1) {
          const data = await apiRequest(
            `/orders/mine/${encodeURIComponent(orderId)}/payment-status`,
            { token: localStorage.getItem("brewHavenToken") }
          );
          if (!active) return;

          setPaymentStatus(data.paymentStatus);
          if (data.paymentStatus !== "Pending") {
            if (data.paymentStatus === "Paid") {
              localStorage.removeItem("brewHavenCart");
            }
            setLoading(false);
            return;
          }

          if (attempt < 9) {
            await new Promise((resolve) => window.setTimeout(resolve, 2000));
          }
        }
        if (active) setLoading(false);
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          setLoading(false);
        }
      }
    };

    checkStatus();
    return () => {
      active = false;
    };
  }, [orderId]);

  const isPaid = paymentStatus === "Paid";
  const displayedError = orderId
    ? error
    : "The PayHere return link is missing its order reference.";
  const heading = isPaid
    ? "Payment confirmed"
    : cancelled
      ? "Payment not completed"
      : "Payment is being confirmed";

  return (
    <div className="cx-page cx-center">
      <div className="cx-result cx-result-dark">
        <div className="cx-result-icon">{isPaid ? "✓" : cancelled ? "↩" : "…"}</div>
        <span className="cx-eyebrow">BREW HAVEN · PAYHERE SANDBOX</span>
        <h1>{heading}</h1>
        <p>
          {isPaid
            ? "PayHere has confirmed your payment. Your order is now being prepared."
            : cancelled
              ? "The payment was cancelled or not completed. You can return to your cart and try again."
              : "We are waiting for PayHere to securely confirm the payment. This page checks for an update automatically."}
        </p>
        {orderId && (
          <div className="cx-order-number">
            <span>ORDER NUMBER</span>
            <strong>{orderId}</strong>
          </div>
        )}
        {loading && <p className="cx-note">Checking payment status...</p>}
        {!loading && paymentStatus === "Pending" && !cancelled && (
          <p className="cx-note">Payment is still pending. Please refresh this page shortly.</p>
        )}
        {paymentStatus === "Failed" && (
          <p className="cx-note">PayHere reported that the payment did not complete.</p>
        )}
        {displayedError && <p className="cx-note" role="alert">{displayedError}</p>}
        <div className="cx-result-actions">
          {isPaid ? (
            <Link to="/dashboard" className="cx-btn solid">VIEW MY DASHBOARD</Link>
          ) : (
            <Link to="/cart" className="cx-btn solid">RETURN TO CART</Link>
          )}
          <Link to="/menu" className="cx-btn ghost">CONTINUE SHOPPING</Link>
        </div>
      </div>
    </div>
  );
}

export default PaymentResult;
