import React, { useEffect, useState } from "react";
import { apiRequest } from "../api";
import "./AdminPaymentSettings.css";

function AdminPaymentSettings() {
  const [merchantId, setMerchantId] = useState("");
  const [merchantSecret, setMerchantSecret] = useState("");
  const [secretConfigured, setSecretConfigured] = useState(false);
  const [environmentReady, setEnvironmentReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiRequest("/admin/payment-settings", {
      token: localStorage.getItem("adminToken"),
    })
      .then(({ paymentSettings }) => {
        setMerchantId(paymentSettings.merchantId);
        setSecretConfigured(paymentSettings.secretConfigured);
        setEnvironmentReady(paymentSettings.environmentReady);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const saveSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const data = await apiRequest("/admin/payment-settings", {
        method: "PUT",
        token: localStorage.getItem("adminToken"),
        body: JSON.stringify({ merchantId, merchantSecret }),
      });
      setMerchantId(data.paymentSettings.merchantId);
      setSecretConfigured(data.paymentSettings.secretConfigured);
      setMerchantSecret("");
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="payment-settings">
      <header className="payment-settings-heading">
        <div>
          <span className="payment-settings-eyebrow">CHECKOUT CONFIGURATION</span>
          <h1>PayHere Settings</h1>
          <p>Manage the credentials used for secure online checkout.</p>
        </div>
        <span className="payment-sandbox-badge">SANDBOX MODE</span>
      </header>

      {loading ? (
        <div className="payment-settings-panel">Loading payment settings...</div>
      ) : (
        <form className="payment-settings-panel" onSubmit={saveSettings}>
          <div className="payment-settings-status">
            <span className={`payment-status-dot ${secretConfigured ? "ready" : ""}`} />
            <div>
              <strong>{secretConfigured ? "Merchant credentials saved" : "Not configured"}</strong>
              <p>
                {secretConfigured
                  ? "The merchant secret is encrypted on the server and is never displayed here."
                  : "Add your PayHere sandbox merchant credentials to enable online checkout."}
              </p>
            </div>
          </div>

          <label>
            Merchant ID
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{1,20}"
              value={merchantId}
              onChange={(event) => setMerchantId(event.target.value)}
              required
              autoComplete="off"
            />
          </label>

          <label>
            Merchant Secret
            <input
              type="password"
              value={merchantSecret}
              onChange={(event) => setMerchantSecret(event.target.value)}
              required={!secretConfigured}
              autoComplete="new-password"
              placeholder={secretConfigured ? "Leave blank to keep the current secret" : "Enter sandbox merchant secret"}
            />
          </label>

          <p className="payment-settings-help">
            Checkout uses PayHere&apos;s sandbox gateway only. Set the required server
            environment values before saving and testing payment flows.
          </p>
          {!environmentReady && (
            <p className="payment-settings-warning" role="status">
              Server setup is incomplete. Add a JWT_SECRET of at least 32
              characters, PAYHERE_NOTIFY_URL, and FRONTEND_URL to backend/.env
              (not .env.example), then restart the backend. PayHere needs a
              publicly reachable notification URL.
            </p>
          )}
          {error && <p className="payment-settings-error" role="alert">{error}</p>}
          {message && <p className="payment-settings-success" role="status">{message}</p>}

          <button type="submit" disabled={saving}>
            {saving ? "SAVING..." : "SAVE PAYMENT SETTINGS"}
          </button>
        </form>
      )}
    </section>
  );
}

export default AdminPaymentSettings;
