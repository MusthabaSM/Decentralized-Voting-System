import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, LogOut, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Home" },
  { to: "/explorer", label: "Explorer" },
  { to: "/results", label: "Results" },
  { to: "/architecture", label: "Architecture" },
  { to: "/security", label: "Security" },
  { to: "/about", label: "About" },
];

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <motion.nav
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-40"
      style={{
        background: "rgba(255,255,255,0.92)",
        borderBottom: "1px solid var(--rule)",
        backdropFilter: "blur(10px)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <ShieldCheck style={{ color: "var(--gold)" }} size={24} />
          <span
            className="font-serif text-lg font-semibold tracking-tight"
            style={{ color: "var(--ink)" }}
          >
            Secure
            <span style={{ color: "var(--accent)" }}>VoteChain</span>
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition nav-link${
                  isActive ? " nav-link-active" : ""
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <NavLink
                to={role === "admin" ? "/admin" : "/dashboard"}
                className="hidden sm:inline-flex btn-ghost"
              >
                {role === "admin" ? "Admin" : "Dashboard"}
              </NavLink>
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="btn-ghost"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn-ghost">
                <LogIn size={16} /> Student
              </NavLink>
              <NavLink to="/admin-login" className="btn-primary">
                Admin
              </NavLink>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
