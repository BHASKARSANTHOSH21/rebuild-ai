import Landing from "./pages/Landing.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Marketplace from "./pages/Marketplace.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function Home() {
  return (
    <div className="text-center py-16">
      <h1 className="text-4xl font-bold text-green-800">
        Welcome to REBUILD AI
      </h1>
      <p className="mt-4 text-gray-600">
        Give construction materials a second life.
      </p>
    </div>
  );
}

function Scanner() {
  return (
    <h1 className="text-2xl font-bold text-green-800">
      Material Scanner
    </h1>
  );
}

function Matching() {
  return (
    <h1 className="text-2xl font-bold text-green-800">
      Smart Matching
    </h1>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main className="min-h-screen bg-green-50 p-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/" element={<Landing />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/match" element={<Matching />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
