import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io, type Socket } from "socket.io-client";
import toast from "react-hot-toast";
import { API_ORIGIN } from "@/api/axios";
import { authApi } from "@/api/services";
import { type AppAbility, type UserRole, defineAbilityFor } from "@/casl/ability";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  city?: string;
  avatar?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  ability: AppAbility;
  socket: Socket | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginWithOtp: (phone: string, otp: string) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role?: UserRole;
    city?: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("sme_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!user?.id) {
      socket?.disconnect();
      setSocket(null);
      return;
    }
    const s = io(API_ORIGIN, { auth: { userId: user.id }, withCredentials: true });
    s.on("notification:new", (notif: { title?: string; body?: string }) => {
      toast(notif.title ? `${notif.title}: ${notif.body || ""}` : "New notification");
    });
    setSocket(s);
    return () => {
      s.disconnect();
    };
  }, [user?.id]);

  const refreshUser = async () => {
    const res = await authApi.me();
    const u = res.data.data;
    setUser(u);
    localStorage.setItem("sme_user", JSON.stringify(u));
  };

  useEffect(() => {
    const token = localStorage.getItem("sme_access_token");
    if (!token) {
      setLoading(false);
      return;
    }
    refreshUser()
      .catch(() => {
        localStorage.removeItem("sme_access_token");
        localStorage.removeItem("sme_refresh_token");
        localStorage.removeItem("sme_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    const { user: u, accessToken, refreshToken } = res.data.data;
    localStorage.setItem("sme_access_token", accessToken);
    if (refreshToken) localStorage.setItem("sme_refresh_token", refreshToken);
    localStorage.setItem("sme_user", JSON.stringify(u));
    setUser(u);
  };

  const loginWithOtp = async (phone: string, otp: string) => {
    const res = await authApi.verifyOtp(phone, otp);
    const { user: u, accessToken, refreshToken } = res.data.data;
    localStorage.setItem("sme_access_token", accessToken);
    if (refreshToken) localStorage.setItem("sme_refresh_token", refreshToken);
    localStorage.setItem("sme_user", JSON.stringify(u));
    setUser(u);
  };

  const register = async (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role?: UserRole;
    city?: string;
  }) => {
    const res = await authApi.register(payload);
    const { user: u, accessToken, refreshToken } = res.data.data;
    localStorage.setItem("sme_access_token", accessToken);
    if (refreshToken) localStorage.setItem("sme_refresh_token", refreshToken);
    localStorage.setItem("sme_user", JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("sme_access_token");
    localStorage.removeItem("sme_refresh_token");
    localStorage.removeItem("sme_user");
    setUser(null);
  };

  const ability = useMemo(() => defineAbilityFor(user?.role), [user?.role]);

  return (
    <AuthContext.Provider value={{ user, ability, socket, loading, refreshUser, login, loginWithOtp, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
