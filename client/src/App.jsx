import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";
import CastVote from "./pages/CastVote.jsx";
import BlockchainExplorer from "./pages/BlockchainExplorer.jsx";
import Results from "./pages/Results.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import About from "./pages/About.jsx";
import Security from "./pages/Security.jsx";
import Architecture from "./pages/Architecture.jsx";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vote/:electionId"
            element={
              <ProtectedRoute role="student">
                <CastVote />
              </ProtectedRoute>
            }
          />
          <Route path="/explorer" element={<BlockchainExplorer />} />
          <Route path="/results" element={<Results />} />
          <Route path="/results/:electionId" element={<Results />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="/security" element={<Security />} />
          <Route path="/architecture" element={<Architecture />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
