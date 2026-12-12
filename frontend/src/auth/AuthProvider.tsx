import { useCallback, useMemo, useState, type ReactNode } from "react";
import * as api from "../api/endpoints";
import { AuthContext } from "./useAuth";
import { clearSession, loadSession, saveSession, type Session } from "./storage";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession);

  const login = useCallback(async (email: string, password: string) => {
    const { token, user } = await api.login({ email, password });
    const next = { token, user };
    saveSession(next);
    setSession(next);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await api.register({ name, email, password });
      await login(email, password); // sign the new user straight in
    },
    [login],
  );

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAdmin: session?.user.role === "ADMIN",
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}