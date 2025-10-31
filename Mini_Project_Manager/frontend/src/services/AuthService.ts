import { api } from "../api/axios";

export type AuthResponse = { token: string; userName: string };

export const AuthService = {
  async register(userName: string, password: string) {
    const { data } = await api.post<AuthResponse>("/auth/register", { userName, password });
    return data;
  },
  async login(userName: string, password: string) {
    const { data } = await api.post<AuthResponse>("/auth/login", { userName, password });
    return data;
  },
};
