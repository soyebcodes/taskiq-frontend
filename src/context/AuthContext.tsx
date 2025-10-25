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

      // OPTION 1: Clear token and require re-login
      localStorage.removeItem("token");
      setUser(null);

      // OPTION 2: Use cached user data (if you store it)
      // const cachedUser = localStorage.getItem('user');
      // if (cachedUser) {
      //   setUser(JSON.parse(cachedUser));
      // }
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize auth on mount
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    // TEMPORARY FIX: Skip verification if endpoint doesn't exist
    // Comment this out once you add /auth/me to backend
    const cachedUser = localStorage.getItem("user");
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch (error) {
        console.error("Failed to parse cached user:", error);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);

    // UNCOMMENT when /auth/me is ready:
    // verifyAndFetchUser();
  }, [verifyAndFetchUser]);

  // Login function
  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      const { token, user: userData } = await authService.login(credentials);
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData)); // Cache user data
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
      localStorage.setItem("user", JSON.stringify(userData)); // Cache user data
      setUser(userData);
    } catch (error) {
      const apiError = error as ApiError;
      throw new Error(apiError.message);
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    authService.logout();
    localStorage.removeItem("user"); // Clear cached user
    setUser(null);
  }, []);

  // Refetch user
  const refetchUser = useCallback(async () => {
    try {
      const userData = await authService.verifyToken();
      localStorage.setItem("user", JSON.stringify(userData)); // Update cache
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
