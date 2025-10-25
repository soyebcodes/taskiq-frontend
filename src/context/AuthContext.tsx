import {
  createContext,
  useState,
  useEffect,
  type ReactNode,
  useCallback,
} from "react";
import { authService } from "../api/services/auth.service";
import type {
  User,
  LoginCredentials,
  SignupCredentials,
} from "../types/auth.types";
import type { ApiError } from "../types/api.types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  signup: (credentials: SignupCredentials) => Promise<void>;
  logout: () => void;
  refetchUser: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Verify token and fetch user data
  const verifyAndFetchUser = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const userData = await authService.verifyToken();
      setUser(userData);
    } catch (error) {
      console.error("Token verification failed:", error);
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize auth on mount
  useEffect(() => {
    verifyAndFetchUser();
  }, [verifyAndFetchUser]);

  // Login function
  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      const { token, user: userData } = await authService.login(credentials);
      localStorage.setItem("token", token);
      setUser(userData);
    } catch (error) {
      const apiError = error as ApiError;
      throw new Error(apiError.message);
    }
  }, []);

  // Signup function
  const signup = useCallback(async (credentials: SignupCredentials) => {
    try {
      const { token, user: userData } = await authService.signup(credentials);
      localStorage.setItem("token", token);
      setUser(userData);
    } catch (error) {
      const apiError = error as ApiError;
      throw new Error(apiError.message);
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  // Refetch user (useful after profile updates)
  const refetchUser = useCallback(async () => {
    try {
      const userData = await authService.verifyToken();
      setUser(userData);
    } catch (error) {
      console.error("Failed to refetch user:", error);
    }
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    login,
    signup,
    logout,
    refetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
