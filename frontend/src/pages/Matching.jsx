
import { useState } from "react";
import { findMatches } from "../api";

export default function Matching() {
  const [form, setForm] = useState({
    category: "Bricks",
    quantity: 100,
    area: "Banashankari",
    max_distance_km: 20,
    max_price: 10,
  });

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: ["quantity", "max_distance_km", "max_price"].includes(name)
        ? Number(value)
        : value,
    }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSearched(true);
    setMatches([]);

    try {
      const response = await findMatches({
        category: form.category,
        quantity: Number(form.quantity),
        area: form.area,
        max_distance_km: Number(form.max_distance_km),
        max_price: Number(form.max_price),
      });

      setMatches(
        Array.isArray(response)
          ? response
          : response.matches || []
      );
    } catch (err) {
      console.error("Matching error:", err);
      setError(
        err.message || "Could not load matching materials. Check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <h1>Smart Matching</h1>
      <p style={styles.subtitle}>
        Find reusable construction materials that match your requirements.
      </p>

      <form onSubmit={handleSearch} style={styles.form}>
        <label style={styles.label}>
          Material category
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="Bricks">Bricks</option>
            <option value="Cement">Cement</option>
            <option value="Steel">Steel</option>
            <option value="Wood">Wood</option>
            <option value="Tiles">Tiles</option>
            <option value="Sand">Sand</option>
            <option value="Aggregate">Aggregate</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label style={styles.label}>
          Required quantity
          <input
            type="number"
            name="quantity"
            min="1"
            value={form.quantity}
            onChange={handleChange}
            style={styles.input}
            required
          />
        </label>

        <label style={styles.label}>
          Preferred area
          <input
            type="text"
            name="area"
            value={form.area}
            onChange={handleChange}
            style={styles.input}
            placeholder="Enter your area"
            required
          />
        </label>

        <label style={styles.label}>
          Maximum distance (km)
          <input
            type="number"
            name="max_distance_km"
            min="1"
            value={form.max_distance_km}
            onChange={handleChange}
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Maximum price per unit (₹)
          <input
            type="number"
            name="max_price"
            min="0"
            value={form.max_price}
            onChange={handleChange}
            style={styles.input}
          />
        </label>

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Finding materials..." : "Find Matching Materials"}
        </button>
      </form>

      {error && <p style={styles.error}>{error}</p>}

      {loading && <p>Searching available listings...</p>}

      {!loading && searched && !error && matches.length === 0 && (
        <p style={styles.empty}>
          No matching materials found. Try changing your requirements.
        </p>
      )}

      {!loading && matches.length > 0 && (
        <section style={styles.results}>
          <h2>Matching Materials ({matches.length})</h2>

          {matches.map((match, index) => {
            const item = match.listing || match;

            return (
              <div key={item.id ?? index} style={styles.card}>
                <h3>{item.title || item.category}</h3>

                <p><strong>Category:</strong> {item.category}</p>
                <p>
                  <strong>Available quantity:</strong>{" "}
                  {item.quantity} {item.unit || ""}
                </p>
                <p>
                  <strong>Price:</strong> ₹{item.price_per_unit} per unit
                </p>
                <p><strong>Location:</strong> {item.area || "Not specified"}</p>
                <p>
                  <strong>Condition:</strong>{" "}
                  {item.condition_label || "Not specified"}
                </p>
                <p>
                  <strong>Seller:</strong>{" "}
                  {item.seller_name || "Not specified"}
                </p>
                {match.distance_km !== undefined && (
                  <p>
                    <strong>Distance:</strong> {match.distance_km} km
                  </p>
                )}
                {match.score !== undefined && (
                  <p>
                    <strong>Match score:</strong> {match.score}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: "30px",
    maxWidth: "1000px",
    margin: "0 auto",
    color: "#222",
  },
  subtitle: {
    color: "#666",
    marginBottom: "25px",
  },
  form: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    padding: "22px",
    border: "1px solid #ddd",
    borderRadius: "12px",
    marginBottom: "25px",
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    fontWeight: "600",
  },
  input: {
    padding: "11px",
    border: "1px solid #ccc",
    borderRadius: "7px",
    fontSize: "15px",
  },
  button: {
    padding: "13px",
    background: "#176b45",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold",
    gridColumn: "1 / -1",
  },
  results: {
    marginTop: "25px",
  },
  card: {
    padding: "18px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    marginBottom: "14px",
    background: "#fff",
  },
  error: {
    color: "red",
  },
  empty: {
    color: "#666",
    padding: "15px",
  },
};
