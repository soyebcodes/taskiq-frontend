import api from "../axios";
import type {
  LoginCredentials,
  SignupCredentials,
  AuthResponse,
  User,
} from "../../types/auth.types";

export const authService = {
  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/login", credentials);
    return data;
  },

  // Signup user
  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/signup", credentials);
    return data;
  },

  // Verify token and get current user
  async verifyToken(): Promise<User> {
    const { data } = await api.get<{ user: User }>("/auth/me");
    return data.user;
  },

  // Logout (client-side only for JWT)
  logout(): void {
    localStorage.removeItem("token");
  },
};
