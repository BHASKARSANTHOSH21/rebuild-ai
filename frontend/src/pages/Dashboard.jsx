
import { useEffect, useState } from "react";
import { getDashboard } from "../api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stats = data ? [
    {
      title: "Total Listings",
      value: data.total_listings ?? 0,
      subtitle: "Materials listed",
      icon: "📦",
    },
    {
      title: "Completed Transactions",
      value: data.transactions_completed ?? 0,
      subtitle: "Successful reuses",
      icon: "🤝",
    },
    {
      title: "Materials Reused",
      value: data.materials_reused_units ?? 0,
      subtitle: "Pieces and units",
      icon: "♻️",
    },
    {
      title: "Waste Diverted",
      value: `${data.waste_diverted_kg ?? 0} kg`,
      subtitle: "Estimated waste avoided",
      icon: "🌱",
    },
    {
      title: "Estimated Savings",
      value: `₹${Number(data.estimated_savings_inr ?? 0).toLocaleString("en-IN")}`,
      subtitle: "Estimated buyer savings",
      icon: "💰",
    },
  ] : [];

  const transactions = data?.recent_transactions ?? [];

  if (loading) {
    return <div className="p-10 text-center">Loading live dashboard...</div>;
  }

  if (error) {
    return (
      <div className="m-8 rounded-xl bg-red-50 p-5 text-red-700">
        Dashboard API error: {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            REBUILD AI IMPACT
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="mt-2 text-gray-600">
            Track material reuse, transactions and environmental impact.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="font-semibold text-green-800">
            Live dashboard
          </p>
          <p className="mt-1 text-sm text-green-700">
            Statistics fetched from the REBUILD AI backend.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-500">
                  {stat.title}
                </p>
                <span className="text-3xl">{stat.icon}</span>
              </div>
              <h2 className="mt-5 text-3xl font-bold text-green-800">
                {stat.value}
              </h2>
              <p className="mt-2 text-sm text-gray-500">{stat.subtitle}</p>
            </div>
          ))}
        </div>

        <section className="mt-8 rounded-2xl bg-green-800 p-7 text-white shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-200">
            Our mission
          </p>
          <h2 className="mt-3 text-2xl font-bold">
            Building a sustainable future, one material at a time.
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-green-100">
            REBUILD AI connects surplus construction materials with people
            who need them. Every successful reuse helps reduce waste and
            encourages a circular construction economy.
          </p>
          <div className="mt-7 grid gap-5 sm:grid-cols-3">
            <div>
              <p className="text-3xl font-bold">{data.total_listings ?? 0}</p>
              <p className="mt-1 text-sm text-green-200">Listings created</p>
            </div>
            <div>
              <p className="text-3xl font-bold">
                {data.transactions_completed ?? 0}
              </p>
              <p className="mt-1 text-sm text-green-200">Reuse transactions</p>
            </div>
            <div>
              <p className="text-3xl font-bold">
                {data.waste_diverted_kg ?? 0} kg
              </p>
              <p className="mt-1 text-sm text-green-200">Estimated waste diverted</p>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Recent transactions
          </h2>
          <p className="mt-1 mb-5 text-sm text-gray-500">
            Transactions recorded by the backend.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-gray-200 text-sm text-gray-500">
                  <th className="px-3 py-3">Material</th>
                  <th className="px-3 py-3">Quantity</th>
                  <th className="px-3 py-3">Buyer</th>
                  <th className="px-3 py-3">Area</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item, index) => (
                  <tr key={item.id ?? index} className="border-b border-gray-100">
                    <td className="px-3 py-4 font-semibold text-gray-800">
                      {item.material ?? item.title ?? item.material_title ?? "Material"}
                    </td>
                    <td className="px-3 py-4 text-gray-600">
                      {item.quantity ?? 0} {item.unit ?? ""}
                    </td>
                    <td className="px-3 py-4 text-gray-600">
                      {item.buyer_name ?? item.buyer?.name ?? item.buyer ?? "—"}
                    </td>
                    <td className="px-3 py-4 text-gray-600">
                      {item.area ?? "—"}
                    </td>
                    <td className="px-3 py-4">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                        {item.status ?? "Recorded"}
                      </span>
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-3 py-6 text-center text-gray-500">
                      No recent transactions recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-gray-500">
          REBUILD AI · Reuse more. Waste less.
        </p>
      </div>
    </div>
  );
}
