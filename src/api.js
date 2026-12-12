const API_BASE_URL = "http://localhost:8000";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

export async function getListings(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });

  const query = params.toString();

  return apiRequest(`/api/listings${query ? `?${query}` : ""}`);
}

export async function getDashboard() {
  return apiRequest("/api/dashboard");
}

export async function createTransaction(transaction) {
  return apiRequest("/api/transactions", {
    method: "POST",
    body: JSON.stringify(transaction),
  });
}