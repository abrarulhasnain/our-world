import axios from "axios";
import { supabase } from "./supabase";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"),
  headers: { "Content-Type": "application/json" },
});

// Attach the Supabase token to every request automatically
api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const getMe = () => api.get("/auth/me");
export const createProfile = (data) => api.post("/auth/profile", data);
export const updateProfile = (data) => api.patch("/auth/profile", data);

// Relationships
export const getMyRelationship = () => api.get("/relationships/me");
export const createRelationship = (data) => api.post("/relationships", data);
export const createInvite = () => api.post("/relationships/me/invites");
export const acceptInvite = (invite_code) =>
  api.post("/relationships/invites/accept", { invite_code });
export const getPartner = () => api.get("/relationships/me/partner");

export default api;
