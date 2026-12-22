const crypto = require("crypto");

const ENCRYPTION_SALT = "brew-haven-payhere-settings-v1";

function isHttpUrl(value) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isPayhereEnvironmentReady() {
  return Boolean(
    process.env.JWT_SECRET &&
      process.env.JWT_SECRET.length >= 32 &&
      isHttpsUrl(process.env.PAYHERE_NOTIFY_URL) &&
      isHttpUrl(process.env.FRONTEND_URL)
  );
}

function getEncryptionKey() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters");
  }

  return crypto.scryptSync(
    process.env.JWT_SECRET,
    ENCRYPTION_SALT,
    32
  );
}

function encryptSecret(secret) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(secret, "utf8"),
    cipher.final(),
  ]);

  return {
    secretCiphertext: ciphertext.toString("hex"),
    secretIv: iv.toString("hex"),
    secretAuthTag: cipher.getAuthTag().toString("hex"),
  };
}

function decryptSecret(settings) {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(settings.secretIv, "hex")
  );
  decipher.setAuthTag(Buffer.from(settings.secretAuthTag, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(settings.secretCiphertext, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

function md5(value) {
  return crypto.createHash("md5").update(value).digest("hex").toUpperCase();
}

function createCheckoutHash(merchantId, orderId, amount, currency, secret) {
  return md5(
    `${merchantId}${orderId}${amount}${currency}${md5(secret)}`
  );
}

function verifyNotificationHash(fields, secret) {
  const expected = md5(
    `${fields.merchant_id}${fields.order_id}${fields.payhere_amount}${fields.payhere_currency}${fields.status_code}${md5(secret)}`
  );
  const received = String(fields.md5sig || "").toUpperCase();

  if (!/^[A-F0-9]{32}$/.test(received)) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(expected, "hex"),
    Buffer.from(received, "hex")
  );
}

module.exports = {
  createCheckoutHash,
  decryptSecret,
  encryptSecret,
  isHttpUrl,
  isHttpsUrl,
  isPayhereEnvironmentReady,
  verifyNotificationHash,
};
