import { useEffect, useMemo, useState } from "react";
import { getListings, createTransaction } from "../api.js";

function Marketplace() {
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("All");
  const [condition, setCondition] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [transactionLoading, setTransactionLoading] = useState(false);

  // Fetch listings from backend
  useEffect(() => {
    async function fetchListings() {
      try {
        setLoading(true);
        setError("");

        const filters = {
          q: search,
          category: category === "All" ? "" : category,
          area: city === "All" ? "" : city,
          condition: condition === "All" ? "" : condition,
          max_price: maxPrice,
        };

        const data = await getListings(filters);
        setListings(data.listings || []);
      } catch (err) {
        setError(err.message || "Unable to load materials.");
      } finally {
        setLoading(false);
      }
    }

    fetchListings();
  }, [search, category, city, condition, maxPrice]);

  const categories = [
    "All",
    ...new Set(listings.map(item => item.category).filter(Boolean)),
  ];

  const cities = [
    "All",
    ...new Set(listings.map(item => item.area).filter(Boolean)),
  ];

  const conditions = [
    "All",
    ...new Set(listings.map(item => item.condition_label).filter(Boolean)),
  ];

  const filteredListings = useMemo(() => listings, [listings]);

  // Contact seller and create transaction
  async function handleTransaction(item) {
    const buyerName = window.prompt("Enter your buyer name:");

    if (!buyerName || !buyerName.trim()) return;

    const buyerPhone = window.prompt("Enter your phone number (optional):");

    const quantityInput = window.prompt(
      `Enter quantity to purchase (available: ${item.quantity} ${item.unit}):`,
      String(item.quantity)
    );

    if (quantityInput === null) return;

    const quantity = Number(quantityInput);

    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > item.quantity) {
      alert("Please enter a valid quantity within the available amount.");
      return;
    }

    try {
      setTransactionLoading(true);

      const transaction = {
        material_id: item.id,
        buyer: {
          name: buyerName.trim(),
          ...(buyerPhone?.trim() ? { phone: buyerPhone.trim() } : {}),
        },
        quantity,
      };

      const result = await createTransaction(transaction);

      alert(
        `Transaction successful! Remaining quantity: ${result.remaining_quantity}`
      );

      setSelected(null);

      // Refresh marketplace listings
      const data = await getListings({
        q: search,
        category: category === "All" ? "" : category,
        area: city === "All" ? "" : city,
        condition: condition === "All" ? "" : condition,
        max_price: maxPrice,
      });

      setListings(data.listings || []);
    } catch (err) {
      alert(err.message || "Transaction failed. Please try again.");
    } finally {
      setTransactionLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <p className="mb-2 font-semibold text-green-700">
            REBUILD AI MARKETPLACE
          </p>

          <h1 className="text-3xl font-bold text-gray-900">
            Find reusable building materials
          </h1>

          <p className="mt-2 text-gray-600">
            Give construction materials a second life.
          </p>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search materials..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="mb-6 w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-green-600"
        />

        {/* Filters */}
        <div className="mb-8 grid grid-cols-1 gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Category
            </label>

            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              {categories.map(value => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Area
            </label>

            <select
              value={city}
              onChange={e => setCity(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              {cities.map(value => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Condition
            </label>

            <select
              value={condition}
              onChange={e => setCondition(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              {conditions.map(value => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Maximum price (₹)
            </label>

            <input
              type="number"
              min="0"
              placeholder="Enter max price"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border p-3"
            />
          </div>
        </div>

        {/* Results */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            Available materials
          </h2>

          <span className="text-sm text-gray-600">
            {filteredListings.length} results
          </span>
        </div>

        {loading && (
          <p className="py-10 text-center text-green-700">
            Loading materials from backend...
          </p>
        )}

        {error && (
          <div className="rounded-xl bg-red-100 p-5 text-center text-red-700">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-3 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {filteredListings.map(item => (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >

                <div className="mb-4 flex items-start justify-between">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                    {item.category}
                  </span>

                  <span className="text-sm text-gray-500">
                    {item.condition_label || "Not specified"}
                  </span>
                </div>

                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="mb-4 h-40 w-full rounded-lg object-cover"
                  />
                )}

                <h3 className="text-xl font-bold text-gray-900">
                  {item.title}
                </h3>

                <div className="mt-5 space-y-2 text-sm text-gray-600">
                  <p>📍 {item.area}</p>
                  <p>📦 {item.quantity} {item.unit}</p>
                  <p>Seller: {item.seller_name}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t pt-4">
                  <p className="text-2xl font-bold text-green-700">
                    ₹{item.price_per_unit}
                    <span className="text-xs font-normal text-gray-500">
                      /{item.unit}
                    </span>
                  </p>

                  <button
                    onClick={() => setSelected(item)}
                    className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800"
                  >
                    View details
                  </button>
                </div>

              </div>
            ))}

          </div>
        )}

        {!loading && !error && filteredListings.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            No materials found. Try changing your filters.
          </div>
        )}

        {/* Details panel */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">
                  {selected.title}
                </h2>

                <button
                  onClick={() => setSelected(null)}
                  className="text-2xl text-gray-500 hover:text-black"
                  aria-label="Close details"
                >
                  ×
                </button>
              </div>

              <div className="mt-5 space-y-3 text-gray-700">
                <p><strong>Category:</strong> {selected.category}</p>
                <p><strong>Location:</strong> {selected.area}</p>
                <p><strong>Quantity:</strong> {selected.quantity} {selected.unit}</p>
                <p><strong>Condition:</strong> {selected.condition_label}</p>
                <p><strong>Seller:</strong> {selected.seller_name}</p>

                {selected.suggested_use && (
                  <p>
                    <strong>Suggested use:</strong> {selected.suggested_use}
                  </p>
                )}

                <p className="text-xl font-bold text-green-700">
                  ₹{selected.price_per_unit} / {selected.unit}
                </p>
              </div>

              <p className="mt-3 text-xs text-gray-500">
                Suggested use is not a safety certification. Materials should be inspected before use.
              </p>

              <button
                onClick={() => handleTransaction(selected)}
                disabled={transactionLoading}
                className="mt-6 w-full rounded-lg bg-green-700 p-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                {transactionLoading ? "Processing..." : "Contact seller"}
              </button>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Marketplace;