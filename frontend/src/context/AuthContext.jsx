import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("vaap_token");
    const cachedUser = localStorage.getItem("vaap_user");
    if (token && cachedUser) {
      setUser(JSON.parse(cachedUser));
    }
    setLoading(false);
  }, []);

  const persist = (user, token) => {
    localStorage.setItem("vaap_token", token);
    localStorage.setItem("vaap_user", JSON.stringify(user));
    setUser(user);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    persist(data.user, data.token);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    if (data.pendingApproval) {
      return { pendingApproval: true, message: data.message };
    }
    persist(data.user, data.token);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("vaap_token");
    localStorage.removeItem("vaap_user");
    setUser(null);
  };

  const isStaff = user && ["hr", "manager", "admin"].includes(user.role);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isStaff }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
