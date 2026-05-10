import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Register from "./pages/Register";
import Scanner from "./pages/Scanner";
import AdminDashboard from "./pages/AdminDashboard";

function FloatingButtons() {
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-2 rounded-lg border border-white/10 bg-[#101114]/90 p-2 shadow-2xl backdrop-blur md:left-auto md:right-6 md:translate-x-0">
      <Link
        to="/"
        className="rounded px-4 py-2 text-sm font-bold text-white transition hover:bg-white/10"
      >
        Book
      </Link>

      <Link
        to="/scanner"
        className="rounded px-4 py-2 text-sm font-bold text-white transition hover:bg-white/10"
      >
        Scanner
      </Link>

      <Link
        to="/admin"
        className="rounded px-4 py-2 text-sm font-bold text-white transition hover:bg-white/10"
      >
        Dashboard
      </Link>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#101114] text-white">
        <FloatingButtons />

        <Routes>
          <Route path="/" element={<Register />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
