/**
 * API Service
 * Centralized HTTP client with interceptors and error handling
 */

import axios from "axios";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_CONFIG } from "../config/api";

// Create axios instance
const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - add API key to all requests
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const apiKey = localStorage.getItem("api_key");
    if (apiKey) {
      config.headers["x-api-key"] = apiKey;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor - handle errors globally
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Clear auth data and redirect to login
      localStorage.removeItem("user");
      localStorage.removeItem("api_key");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default apiClient;

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post("/api/v1/auth/login", { email, password }),

  register: (email: string, password: string) =>
    apiClient.post("/api/v1/auth/register", { email, password }),

  logout: () => apiClient.post("/api/v1/auth/logout"),

  getMe: () => apiClient.get("/api/v1/auth/me"),
};

// Image API
export const imageAPI = {
  removeBackground: (formData: FormData) =>
    apiClient.post("/api/v1/images/remove-bg", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  download: (filename: string) =>
    apiClient.get(`/api/v1/images/download/${filename}`, {
      responseType: "blob",
    }),
};

// Upscale API
export const upscaleAPI = {
  process: (formData: FormData) =>
    apiClient.post("/api/v1/upscale/process", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000, // 5 minutes for upscaling
    }),

  download: (filename: string) =>
    apiClient.get(`/api/v1/upscale/download/${filename}`, {
      responseType: "blob",
    }),

  getModels: () => apiClient.get("/api/v1/upscale/models"),
};

// Admin API
export const adminAPI = {
  // Get all users
  getUsers: () => apiClient.get("/api/v1/admin/users"),

  // Ban a user
  banUser: (userId: string) =>
    apiClient.patch(`/api/v1/admin/users/${userId}/ban`),

  // Unban a user
  unbanUser: (userId: string) =>
    apiClient.patch(`/api/v1/admin/users/${userId}/unban`),

  // Change user role
  changeUserRole: (userId: string, role: string) =>
    apiClient.patch(`/api/v1/admin/users/${userId}/role`, { role }),
};
