const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const test = require("node:test");
const {
  createCheckoutHash,
  decryptSecret,
  encryptSecret,
  isHttpUrl,
  isHttpsUrl,
  isPayhereEnvironmentReady,
  verifyNotificationHash,
} = require("../config/payhere");

process.env.JWT_SECRET = "test-only-jwt-secret-with-enough-length";

const md5 = (value) =>
  crypto.createHash("md5").update(value).digest("hex").toUpperCase();

test("PayHere requires an HTTPS callback but allows a local HTTP frontend", () => {
  assert.equal(
    isHttpsUrl("https://shop.example/api/orders/payhere/notify"),
    true
  );
  assert.equal(
    isHttpsUrl("http://localhost:5000/api/orders/payhere/notify"),
    false
  );
  assert.equal(isHttpsUrl("not a URL"), false);
  assert.equal(isHttpUrl("http://localhost:5173"), true);

  const previousNotifyUrl = process.env.PAYHERE_NOTIFY_URL;
  const previousFrontendUrl = process.env.FRONTEND_URL;
  try {
    process.env.PAYHERE_NOTIFY_URL =
      "http://localhost:5000/api/orders/payhere/notify";
    process.env.FRONTEND_URL = "http://localhost:5173";
    assert.equal(isPayhereEnvironmentReady(), false);

    process.env.PAYHERE_NOTIFY_URL =
      "https://shop.example/api/orders/payhere/notify";
    assert.equal(isPayhereEnvironmentReady(), true);
  } finally {
    if (previousNotifyUrl === undefined) {
      delete process.env.PAYHERE_NOTIFY_URL;
    } else {
      process.env.PAYHERE_NOTIFY_URL = previousNotifyUrl;
    }

    if (previousFrontendUrl === undefined) {
      delete process.env.FRONTEND_URL;
    } else {
      process.env.FRONTEND_URL = previousFrontendUrl;
    }
  }
});

test("PayHere checkout hash follows the merchant signature format", () => {
  const hash = createCheckoutHash("12345", "BH987", "1250.00", "LKR", "secret");
  assert.equal(hash, md5(`12345BH9871250.00LKR${md5("secret")}`));
});

test("PayHere notification verification rejects tampered payment details", () => {
  const secret = "secret";
  const fields = {
    merchant_id: "12345",
    order_id: "BH987",
    payhere_amount: "1250.00",
    payhere_currency: "LKR",
    status_code: "2",
  };
  fields.md5sig = md5(
    `${fields.merchant_id}${fields.order_id}${fields.payhere_amount}${fields.payhere_currency}${fields.status_code}${md5(secret)}`
  );

  assert.equal(verifyNotificationHash(fields, secret), true);
  assert.equal(
    verifyNotificationHash({ ...fields, payhere_amount: "1251.00" }, secret),
    false
  );
});

test("PayHere merchant secrets are encrypted and can be decrypted", () => {
  const secret = "private-merchant-secret";
  const encrypted = encryptSecret(secret);

  assert.equal(encrypted.secretCiphertext.includes(secret), false);
  assert.equal(decryptSecret(encrypted), secret);
});
