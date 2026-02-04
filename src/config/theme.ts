/**
 * Theme Configuration
 * Triadic Color Scheme:
 * - Primary: Deep Navy Blue (#1E3A5F) - Trust, professionalism
 * - Accent: Coral Orange (#E07A5F) - Energy, action, CTAs
 * - Secondary: Soft White/Gray (#F8FAFC) - Clean backgrounds
 */

export const COLORS = {
  // Primary - Deep Navy Blue
  primary: {
    50: "#E8EDF3",
    100: "#C5D3E3",
    200: "#9FB5D0",
    300: "#7897BD",
    400: "#5B80AF",
    500: "#3E69A1",
    600: "#365D8F",
    700: "#2C4D77",
    800: "#1E3A5F", // Main primary
    900: "#142840",
  },

  // Accent - Coral Orange
  accent: {
    50: "#FDF2EF",
    100: "#FADDD5",
    200: "#F5C4B8",
    300: "#EFAB9A",
    400: "#EA9883",
    500: "#E07A5F", // Main accent
    600: "#D66A4F",
    700: "#C4573D",
    800: "#A94832",
    900: "#8A3A28",
  },

  // Neutral - Clean grays
  neutral: {
    50: "#F8FAFC",
    100: "#F1F5F9",
    200: "#E2E8F0",
    300: "#CBD5E1",
    400: "#94A3B8",
    500: "#64748B",
    600: "#475569",
    700: "#334155",
    800: "#1E293B",
    900: "#0F172A",
  },
} as const;

export const GRADIENTS = {
  primary: "from-[#1E3A5F] to-[#2C4D77]",
  accent: "from-[#E07A5F] to-[#EA9883]",
  hero: "from-[#1E3A5F] via-[#2C4D77] to-[#3E69A1]",
} as const;
