import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { authApi, type AuthenticatedUser, type LoginPayload, type RegisterPayload } from "../api/authApi";

type AuthContextValue = {
  user: AuthenticatedUser | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthenticatedUser>;
  register: (payload: RegisterPayload) => Promise<AuthenticatedUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    authApi
      .getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  async function login(payload: LoginPayload): Promise<AuthenticatedUser> {
    await authApi.login(payload);
    const currentUser = await authApi.getCurrentUser();
    setUser(currentUser);
    return currentUser;
  }

  async function register(payload: RegisterPayload): Promise<AuthenticatedUser> {
    await authApi.register(payload);
    const currentUser = await authApi.getCurrentUser();
    setUser(currentUser);
    return currentUser;
  }

  async function logout(): Promise<void> {
    await authApi.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return context;
}
