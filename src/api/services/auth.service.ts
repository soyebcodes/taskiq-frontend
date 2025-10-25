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
    try {
      const { data } = await api.get<{ user: User }>("/auth/me");
      return data.user;
    } catch (error: any) {
      // If endpoint doesn't exist (404), try to use cached user
      if (error.statusCode === 404) {
        const cachedUser = localStorage.getItem("user");
        if (cachedUser) {
          return JSON.parse(cachedUser);
        }
      }
      throw error;
    }
  },

  // Logout (client-side only for JWT)
  logout(): void {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};
