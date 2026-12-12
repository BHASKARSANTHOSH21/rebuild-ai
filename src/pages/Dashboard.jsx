
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const stats = [
  { title: "Total Listings", value: "120", icon: "📦" },
  { title: "Materials Reused", value: "85", icon: "♻️" },
  { title: "Active Users", value: "64", icon: "👥" },
  { title: "Completed Deals", value: "42", icon: "🤝" },
  { title: "Waste Diverted", value: "12.5 T", icon: "🌱" },
  { title: "CO₂ Saved", value: "8.2 T", icon: "🌍" },
];

const categoryData = [
  { category: "Cement", listings: 25 },
  { category: "Bricks", listings: 40 },
  { category: "Steel", listings: 18 },
  { category: "Wood", listings: 22 },
  { category: "Tiles", listings: 15 },
];

const wasteData = [
  { category: "Cement", waste: 3 },
  { category: "Bricks", waste: 5 },
  { category: "Steel", waste: 2 },
  { category: "Wood", waste: 4 },
  { category: "Tiles", waste: 2 },
];

const transactions = [
  { material: "Red Bricks", buyer: "Green Builders", quantity: "500 units", status: "Completed" },
  { material: "Cement Bags", buyer: "Urban Constructions", quantity: "20 bags", status: "Pending" },
  { material: "Wood Planks", buyer: "Eco Homes", quantity: "50 pieces", status: "Completed" },
];

function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-green-900">
          Impact Dashboard
        </h1>
        <p className="mt-2 text-gray-600">
          Track material reuse and environmental impact.
        </p>
        <p className="text-sm text-orange-600">
          *All figures shown are demo estimates.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.title} className="rounded-xl bg-white p-6 shadow">
            <div className="text-3xl">{stat.icon}</div>
            <p className="mt-3 text-gray-500">{stat.title}</p>
            <h2 className="text-3xl font-bold text-green-800">
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-5 text-xl font-bold text-green-900">
            Listings by Category
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="listings" fill="#15803d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-5 text-xl font-bold text-green-900">
            Waste Diverted by Category (Tonnes)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wasteData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="waste" fill="#0d9488" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-white p-6 shadow">
        <h2 className="mb-5 text-xl font-bold text-green-900">
          Recent Transactions
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="p-3">Material</th>
                <th className="p-3">Buyer</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((item, index) => (
                <tr key={index} className="border-b">
                  <td className="p-3 font-medium">{item.material}</td>
                  <td className="p-3">{item.buyer}</td>
                  <td className="p-3">{item.quantity}</td>
                  <td className="p-3">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
