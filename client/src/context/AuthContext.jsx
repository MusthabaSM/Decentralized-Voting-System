import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client.js";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("vc_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [role, setRole] = useState(() => localStorage.getItem("vc_role"));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem("vc_user", JSON.stringify(user));
    else localStorage.removeItem("vc_user");
  }, [user]);

  useEffect(() => {
    if (role) localStorage.setItem("vc_role", role);
    else localStorage.removeItem("vc_role");
  }, [role]);

  const loginStudent = async (registerNumber, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/student/login", {
        registerNumber,
        password,
      });
      localStorage.setItem("vc_token", data.token);
      setUser(data.user);
      setRole("student");
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const loginAdmin = async (username, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/admin/login", { username, password });
      localStorage.setItem("vc_token", data.token);
      setUser(data.user);
      setRole("admin");
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("vc_token");
    setUser(null);
    setRole(null);
  };

  return (
    <AuthCtx.Provider
      value={{ user, role, loading, loginStudent, loginAdmin, logout, setUser }}
    >
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
