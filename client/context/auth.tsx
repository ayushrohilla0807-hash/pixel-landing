import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type Role = "provider" | "user";

interface AuthState {
  isAuthenticated: boolean;
  role: Role | null;
  email: string | null;
}

const AuthContext = createContext<{
  auth: AuthState;
  login: (email: string, _password: string, role: Role) => Promise<void>;
  logout: () => void;
} | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ isAuthenticated: false, role: null, email: null });

  useEffect(() => {
    const saved = localStorage.getItem("trackmybed-auth");
    if (saved) setAuth(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("trackmybed-auth", JSON.stringify(auth));
  }, [auth]);

  async function login(email: string, _password: string, role: Role) {
    // Mock login
    setAuth({ isAuthenticated: true, role, email });
  }

  function logout() {
    setAuth({ isAuthenticated: false, role: null, email: null });
  }

  const value = useMemo(() => ({ auth, login, logout }), [auth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
