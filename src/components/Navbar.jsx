
import { NavLink } from "react-router-dom";
import { useState } from "react";

function Navbar() {
  const [role, setRole] = useState("Seller");

  const links = [
    { name: "Home", path: "/" },
    { name: "Scanner", path: "/scan" },
    { name: "Marketplace", path: "/marketplace" },
    { name: "Matching", path: "/match" },
    { name: "Dashboard", path: "/dashboard" },
  ];

  return (
    <nav className="bg-white shadow-md px-8 py-4 flex items-center justify-between">
      <NavLink to="/" className="text-2xl font-bold text-green-800">
        REBUILD AI
      </NavLink>

      <div className="flex items-center gap-6">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `font-medium transition ${
                isActive
                  ? "text-green-800 border-b-2 border-green-700"
                  : "text-gray-600 hover:text-green-700"
              }`
            }
          >
            {link.name}
          </NavLink>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setRole("Seller")}
          className={`px-4 py-2 rounded-lg ${
            role === "Seller"
              ? "bg-green-700 text-white"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          Seller
        </button>

        <button
          onClick={() => setRole("Buyer")}
          className={`px-4 py-2 rounded-lg ${
            role === "Buyer"
              ? "bg-green-700 text-white"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          Buyer
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
