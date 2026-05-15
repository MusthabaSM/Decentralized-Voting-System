import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, role }) {
  const { user, role: currentRole } = useAuth();
  if (!user) return <Navigate to={role === "admin" ? "/admin-login" : "/login"} replace />;
  if (role && currentRole !== role) return <Navigate to="/" replace />;
  return children;
}
