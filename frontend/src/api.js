
const API_BASE_URL = "http://10.110.82.226:8000";
// Common request handler
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request failed: ${response.status}`);
  }

  return response.json();
}

// 1. Analyze uploaded material image
export async function analyzeImage(imageFile) {
  const formData = new FormData();
  formData.append("image", imageFile);

  return request("/api/analyze", {
    method: "POST",
    body: formData,
  });
}

// 2. Create a material listing
export async function createListing(listingData) {
  return request("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listingData),
  });
}

// 3. Fetch marketplace listings
export async function getListings(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });

  const query = params.toString();
  return request(`/api/listings${query ? `?${query}` : ""}`);
}

// 4. Find matching materials
export async function findMatches(requirements) {
  return request("/api/matches", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requirements),
  });
}

// 5. Record a transaction
export async function createTransaction(transactionData) {
  return request("/api/transactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(transactionData),
  });
}

// 6. Fetch dashboard information
export async function getDashboard() {
  return request("/api/dashboard");
}

// 7. Fetch Bengaluru locations
export async function getLocations() {
  return request("/api/locations");
}

// Convert backend-relative image paths to full URLs
export function getImageUrl(imagePath) {
  if (!imagePath) return "";

  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
}

