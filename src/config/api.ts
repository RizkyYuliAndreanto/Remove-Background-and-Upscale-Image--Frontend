/**
 * API Configuration
 * Centralized API configuration for the application
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  TIMEOUT: 300000, // 5 minutes for large image processing
  VERSION: "v1",
};

export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    REGISTER: "/api/v1/auth/register",
    LOGOUT: "/api/v1/auth/logout",
    ME: "/api/v1/auth/me",
  },
  // Image Processing
  IMAGES: {
    REMOVE_BG: "/api/v1/images/remove-bg",
    DOWNLOAD: "/api/v1/images/download",
  },
  // Upscale
  UPSCALE: {
    PROCESS: "/api/v1/upscale/process",
    DOWNLOAD: "/api/v1/upscale/download",
    MODELS: "/api/v1/upscale/models",
  },
};

export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};
