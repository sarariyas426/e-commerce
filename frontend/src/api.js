export const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const { token, ...requestOptions } = options;
  const headers = new Headers(requestOptions.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (requestOptions.body && !(requestOptions.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...requestOptions,
    headers,
  });
  const data = await response.json().catch(() => null);

  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export function getApiOrigin() {
  return new URL(API_BASE, window.location.origin).origin;
}

export function normalizeProductCategory(category) {
  const legacyCategories = {
    Coffee: "Hot Coffee",
    Tea: "Tea & Other Drinks",
    Juices: "Tea & Other Drinks",
    Snacks: "Food & Snacks",
  };
  return legacyCategories[category] || category;
}
