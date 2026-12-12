
import { useState } from "react";
import Scan from "./pages/Scan";
import Matching from "./pages/Matching";
import Marketplace from "./pages/Marketplace";
import Dashboard from "./pages/Dashboard";

function App() {
  const [page, setPage] = useState("Scan");

  const pages = {
    Scan: <Scan />,
    Matching: <Matching />,
    Marketplace: <Marketplace />,
    Dashboard: <Dashboard />,
  };

  return (
    <div>
      <nav style={{
        display: "flex",
        gap: "12px",
        padding: "15px",
        background: "#123b2b",
        flexWrap: "wrap"
      }}>
        {Object.keys(pages).map((name) => (
          <button
            key={name}
            onClick={() => setPage(name)}
            style={{
              padding: "10px 18px",
              cursor: "pointer",
              border: "none",
              borderRadius: "6px",
              background: page === name ? "#16a34a" : "white",
              color: page === name ? "white" : "#123b2b",
              fontWeight: "bold"
            }}
          >
            {name}
          </button>
        ))}
      </nav>

      {pages[page]}
    </div>
  );
}

export default App;
