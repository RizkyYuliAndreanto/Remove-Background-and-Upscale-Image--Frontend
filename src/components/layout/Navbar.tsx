/**
 * Navbar Component
 * Main navigation with role-based menu items
 */

import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Navigation links based on role
  const navLinks = isAdmin
    ? [
        { path: "/admin", label: "Dashboard", icon: "👑" },
        { path: "/tools/background-remover", label: "Remove BG", icon: "✂️" },
        { path: "/tools/upscaler", label: "Upscaler", icon: "🔍" },
      ]
    : [
        { path: "/tools/background-remover", label: "Remove BG", icon: "✂️" },
        { path: "/tools/upscaler", label: "Upscaler", icon: "🔍" },
      ];

  const isActive = (path: string) => location.pathname === path;

  if (!isAuthenticated) return null;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#1E3A5F] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">AI</span>
              </div>
              <span className="text-xl font-bold text-[#1E3A5F] hidden sm:block">
                ImagePro
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${
                    isActive(link.path)
                      ? "bg-[#1E3A5F]/10 text-[#1E3A5F]"
                      : "text-gray-600 hover:text-[#1E3A5F] hover:bg-gray-50"
                  }
                `}>
                <span className="mr-2">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            {/* Credits/Usage */}
            {user && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#1E3A5F]/10 rounded-full">
                <span className="text-xs text-gray-500">Credits:</span>
                <span className="text-sm font-semibold text-[#1E3A5F]">
                  {isAdmin
                    ? "∞"
                    : user.monthly_quota !== undefined
                      ? `${Math.max((user.monthly_quota || 0) - (user.usage_count || 0), 0)}`
                      : "∞"}
                </span>
              </div>
            )}

            {/* User Avatar & Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 bg-[#1E3A5F] rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {user?.email?.charAt(0).toUpperCase() || "U"}
                  </span>
                </div>
                <svg
                  className="w-4 h-4 text-gray-500 hidden sm:block"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Dropdown */}
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform group-hover:translate-y-0 translate-y-2">
                <div className="p-3 border-b border-gray-100">
                  <p className="text-sm font-medium text-[#1E3A5F]">
                    {user?.email}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {isAdmin
                      ? "👑 Administrator"
                      : user?.is_premium
                        ? "⭐ Premium"
                        : "Free Plan"}
                  </p>
                </div>
                <div className="p-2">
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="block px-3 py-2 text-sm text-[#E07A5F] rounded-lg hover:bg-[#E07A5F]/10 font-medium">
                      👑 Admin Dashboard
                    </Link>
                  )}
                  <Link
                    to="/account"
                    className="block px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-50">
                    👤 Account
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-sm text-[#E07A5F] rounded-lg hover:bg-[#E07A5F]/10">
                    🚪 Logout
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100">
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  block px-4 py-3 rounded-lg text-sm font-medium
                  ${
                    isActive(link.path)
                      ? "bg-[#1E3A5F]/10 text-[#1E3A5F]"
                      : "text-gray-600 hover:bg-gray-50"
                  }
                `}>
                <span className="mr-2">{link.icon}</span>
                {link.label}
              </Link>
            ))}
            <Link
              to="/account"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
              <span className="mr-2">👤</span>
              Account
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
