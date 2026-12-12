
import { useEffect, useMemo, useState } from "react";
import { getListings, getImageUrl } from "../api";

const categories = [
  "All categories",
  "Bricks",
  "Wood / Timber",
  "Tiles",
  "Glass",
  "Metal / Steel",
  "Concrete",
  "Doors and Windows",
];

const areas = [
  "All areas",
  "Jayanagar",
  "Banashankari",
  "Indiranagar",
  "Hebbal",
  "Electronic City",
  "Yelahanka",
  "Rajajinagar",
  "Marathahalli",
];

function getEmoji(category = "") {
  const value = category.toLowerCase();
  if (value.includes("brick")) return "🧱";
  if (value.includes("wood") || value.includes("timber")) return "🪵";
  if (value.includes("tile")) return "◻️";
  if (value.includes("steel") || value.includes("metal")) return "🔩";
  if (value.includes("concrete")) return "🧱";
  if (value.includes("glass")) return "🪟";
  return "🏗️";
}

export default function Marketplace() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [area, setArea] = useState("All areas");
  const [maxPrice, setMaxPrice] = useState("");
  const [condition, setCondition] = useState("All conditions");

  useEffect(() => {
    getListings()
      .then((response) => setListings(response.listings || []))
      .catch((err) => setError(err.message || "Could not load materials"))
      .finally(() => setLoading(false));
  }, []);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      const title = item.title || "";
      const itemCategory = item.category || "";
      const itemArea = item.area || "";
      const itemCondition = item.condition_label || "";
      const price = Number(item.price_per_unit ?? 0);

      const matchesSearch =
        title.toLowerCase().includes(search.toLowerCase()) ||
        itemCategory.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All categories" ||
        itemCategory.toLowerCase() === category.toLowerCase();

      const matchesArea =
        area === "All areas" ||
        itemArea.toLowerCase() === area.toLowerCase();

      const matchesPrice =
        maxPrice === "" || price <= Number(maxPrice);

      const matchesCondition =
        condition === "All conditions" ||
        itemCondition.toLowerCase() === condition.toLowerCase();

      return (
        matchesSearch &&
        matchesCategory &&
        matchesArea &&
        matchesPrice &&
        matchesCondition
      );
    });
  }, [listings, search, category, area, maxPrice, condition]);

  function clearFilters() {
    setSearch("");
    setCategory("All categories");
    setArea("All areas");
    setMaxPrice("");
    setCondition("All conditions");
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Reuse marketplace
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Construction Materials Marketplace
          </h1>
          <p className="mt-2 text-gray-600">
            Discover affordable surplus materials and give them a second life.
          </p>
        </div>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">Find materials</h2>

          <div className="mt-5">
            <label className="text-sm font-semibold text-gray-700">
              Search by material name
            </label>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search bricks, timber, tiles..."
              className="mt-2 w-full rounded-lg border border-gray-300 p-3"
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-sm font-semibold text-gray-700">Category</label>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-2 w-full rounded-lg border border-gray-300 p-3"
              >
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">Bengaluru area</label>
              <select
                value={area}
                onChange={(event) => setArea(event.target.value)}
                className="mt-2 w-full rounded-lg border border-gray-300 p-3"
              >
                {areas.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Maximum price per unit (₹)
              </label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Any price"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">Condition</label>
              <select
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
                className="mt-2 w-full rounded-lg border border-gray-300 p-3"
              >
                <option>All conditions</option>
                <option>Good</option>
                <option>Fair</option>
                <option>Needs inspection</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 text-sm font-semibold text-green-700 hover:underline"
          >
            Clear all filters
          </button>
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Available materials</h2>
            <p className="mt-1 text-sm text-gray-500">
              {loading ? "Loading listings..." : `${filteredListings.length} listing(s) found`}
            </p>
          </div>
          <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
            Live marketplace
          </span>
        </div>

        {loading ? (
          <div className="mt-5 rounded-2xl border bg-white p-10 text-center">
            Loading materials from the backend...
          </div>
        ) : error ? (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p className="font-semibold">Could not load marketplace listings.</p>
            <p className="mt-1 text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-white"
            >
              Retry
            </button>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-10 text-center">
            <p className="text-4xl">🔍</p>
            <h3 className="mt-3 text-lg font-bold text-gray-800">No materials found</h3>
            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
            <button
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-green-700 px-5 py-3 font-semibold text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-36 items-center justify-center bg-green-50">
                  {item.image_url ? (
                    <img
                      src={getImageUrl(item.image_url)}
                      alt={item.title}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="text-7xl">{getEmoji(item.category)}</span>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                      {item.category}
                    </span>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                      {item.condition_label || "Not specified"}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-gray-900">{item.title}</h3>
                  <p className="mt-2 min-h-10 text-sm text-gray-500">
                    Available for reuse. Please inspect the material before purchase.
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-xs text-gray-500">Quantity</p>
                      <p className="mt-1 font-bold text-gray-900">
                        {item.quantity} {item.unit || "units"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Price</p>
                      <p className="mt-1 font-bold text-green-800">
                        ₹{item.price_per_unit} / unit
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="mt-1 font-semibold text-gray-800">
                        📍 {item.area || "Not specified"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Seller</p>
                      <p className="mt-1 font-semibold text-gray-800">
                        {item.seller_name || "Seller"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => window.alert(
                      `Listing #${item.id}\n${item.title}\nSeller: ${item.seller_name || "Seller"}\nPrice: ₹${item.price_per_unit} per unit`
                    )}
                    className="mt-5 w-full rounded-lg bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800"
                  >
                    View Listing
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-10 text-center text-xs text-gray-500">
          REBUILD AI · Reuse more. Waste less.
        </p>
      </div>
    </div>
  );
}
