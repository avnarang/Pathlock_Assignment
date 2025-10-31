import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:5000";

export const api = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  headers: { "Content-Type": "application/json" }
});

// // attach JWT if present
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("token");
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  config.headers = config.headers ?? {};
  if (token) (config.headers as any).Authorization = `Bearer ${token}`;
  return config;
});

