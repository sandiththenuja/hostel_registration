import { createContext, useContext, useEffect, useMemo, useState } from "react";
import axiosInstance from "../libs/axiosInstance";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Keep axios headers in sync with the token
  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete axiosInstance.defaults.headers.common.Authorization;
    }
  }, [token]);

  const persist = (data) => {
    const { token: newToken, _id, name } = data;
    const u = { _id, name };
    setToken(newToken);
    setUser(u);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(u));
    axiosInstance.defaults.headers.common.Authorization = `Bearer ${newToken}`;
    return u;
  };

  const login = async (name, password) => {
    const { data } = await axiosInstance.post("/api/auth/login", { name, password });
    return persist(data);
  };

  const register = async (name, password) => {
    const { data } = await axiosInstance.post("/api/auth/register", { name, password });
    return persist(data);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete axiosInstance.defaults.headers.common.Authorization;
  };

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout, isAuthenticated: Boolean(token) }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
