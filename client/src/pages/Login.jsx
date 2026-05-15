import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { KeySquare, LoaderCircle } from "lucide-react";
import GlassCard from "../components/GlassCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const navigate = useNavigate();
  const { loginStudent, loading } = useAuth();
  const [registerNumber, setReg] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await loginStudent(registerNumber.trim(), password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <GlassCard>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <KeySquare className="text-brand-cyan" /> Student Login
        </h1>
        <p className="text-sm opacity-70 mt-1">
          Use your department register number and the password issued to you.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <div>
            <label className="text-xs opacity-70">Register Number</label>
            <input
              className="input mt-1"
              value={registerNumber}
              onChange={(e) => setReg(e.target.value)}
              placeholder="e.g. 61781922106001"
              autoFocus
            />
          </div>
          <div>
            <label className="text-xs opacity-70">Password</label>
            <input
              type="password"
              className="input mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Default: student123"
            />
          </div>
          {error && (
            <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? <LoaderCircle className="animate-spin" size={16} /> : null}
            Sign in securely
          </button>
        </form>
        <div className="text-xs opacity-60 mt-4 text-center">
          Admin?{" "}
          <Link to="/admin-login" className="text-brand-cyan hover:underline">
            Admin login
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
