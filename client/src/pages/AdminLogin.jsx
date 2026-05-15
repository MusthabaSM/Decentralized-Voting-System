import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldCheck, LoaderCircle } from "lucide-react";
import GlassCard from "../components/GlassCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { loginAdmin, loading } = useAuth();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await loginAdmin(username.trim(), password);
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <GlassCard>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="text-brand-cyan" /> Election Authority
        </h1>
        <p className="text-sm opacity-70 mt-1">
          Restricted to authorized election administrators.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <div>
            <label className="text-xs opacity-70">Username</label>
            <input
              className="input mt-1"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs opacity-70">Password</label>
            <input
              type="password"
              className="input mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Default: admin123"
            />
          </div>
          {error && (
            <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? <LoaderCircle className="animate-spin" size={16} /> : null}
            Authenticate
          </button>
        </form>
        <div className="text-xs opacity-60 mt-4 text-center">
          Student?{" "}
          <Link to="/login" className="text-brand-cyan hover:underline">
            Student login
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
