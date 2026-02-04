/**
 * Account Page - User Profile & Settings
 * Role-based display for admin and regular users
 */

import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { MainLayout } from "../components/layout";
import { Card, CardContent, Button, Alert } from "../components/ui";
import { Link } from "react-router-dom";

const Account: React.FC = () => {
  const { user, isAdmin, isPremium, logout } = useAuth();
  const [showApiKey, setShowApiKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const apiKey = localStorage.getItem("api_key") || "";

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  // Role badge component
  const getRoleBadge = () => {
    if (isAdmin) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-[#E07A5F]/10 text-[#E07A5F]">
          👑 Administrator
        </span>
      );
    }
    if (isPremium) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
          ⭐ Premium
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
        👤 Free Plan
      </span>
    );
  };

  const stats = [
    {
      label: "Images Processed",
      value: user?.usage_count || 0,
      icon: "🖼️",
      color: "bg-[#1E3A5F]/10 text-[#1E3A5F]",
    },
    {
      label: "Monthly Credits",
      value: isAdmin ? "∞" : user?.monthly_quota || 100,
      icon: "💎",
      color: "bg-[#E07A5F]/10 text-[#E07A5F]",
    },
    {
      label: "Credits Used",
      value: isAdmin
        ? `${user?.usage_count || 0}/∞`
        : `${user?.usage_count || 0}/${user?.monthly_quota || 100}`,
      icon: "📊",
      color: "bg-[#1E3A5F]/10 text-[#1E3A5F]",
    },
  ];

  return (
    <MainLayout>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#1E3A5F] mb-2">
          Account Settings
        </h1>
        <p className="text-gray-600">Manage your profile and subscription</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Card */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold text-[#1E3A5F] mb-6">
                Profile Information
              </h3>

              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-[#1E3A5F] to-[#2C4D77] rounded-full flex items-center justify-center">
                  <span className="text-3xl text-white font-bold">
                    {user?.email?.charAt(0).toUpperCase() || "U"}
                  </span>
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-[#1E3A5F]">
                    {user?.email?.split("@")[0] || "User"}
                  </h4>
                  <p className="text-gray-500">{user?.email}</p>
                  <div className="mt-2">{getRoleBadge()}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Email
                  </label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-800">
                    {user?.email}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Account Type
                  </label>
                  <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-800">
                    {isAdmin ? "Administrator" : isPremium ? "Premium" : "Free"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* API Key Card */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold text-[#1E3A5F] mb-4">
                API Key
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Use this API key to access ImagePro services programmatically
              </p>

              <div className="flex items-center gap-3">
                <div className="flex-1 px-4 py-3 bg-gray-50 rounded-lg font-mono text-sm overflow-hidden">
                  {showApiKey ? apiKey : "•".repeat(32)}
                </div>
                <button
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="px-4 py-3 text-[#1E3A5F] hover:bg-gray-100 rounded-lg transition-colors">
                  {showApiKey ? "🙈" : "👁️"}
                </button>
                <button
                  onClick={handleCopyApiKey}
                  className="px-4 py-3 text-[#1E3A5F] hover:bg-gray-100 rounded-lg transition-colors">
                  {copied ? "✅" : "📋"}
                </button>
              </div>

              {copied && (
                <Alert
                  type="success"
                  message="API key copied to clipboard!"
                  className="mt-3"
                />
              )}
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-200">
            <CardContent>
              <h3 className="text-lg font-semibold text-red-600 mb-4">
                Danger Zone
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Once you log out, you'll need to sign in again to access your
                account.
              </p>
              <Button variant="danger" onClick={handleLogout}>
                Log Out
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Stats & Plan */}
        <div className="space-y-6">
          {/* Usage Stats */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold text-[#1E3A5F] mb-4">
                Usage Statistics
              </h3>
              <div className="space-y-4">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${stat.color}`}>
                      {stat.icon}
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-[#1E3A5F]">
                        {stat.value}
                      </p>
                      <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Progress Bar - Only for non-admin */}
              {!isAdmin && (
                <div className="mt-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Credits Used</span>
                    <span className="text-[#1E3A5F] font-medium">
                      {Math.round(
                        ((user?.usage_count || 0) /
                          (user?.monthly_quota || 100)) *
                          100,
                      )}
                      %
                    </span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#1E3A5F] to-[#E07A5F] rounded-full transition-all"
                      style={{
                        width: `${Math.min(((user?.usage_count || 0) / (user?.monthly_quota || 100)) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}
              {isAdmin && (
                <div className="mt-6 p-4 bg-[#E07A5F]/10 rounded-lg">
                  <p className="text-sm text-[#E07A5F] font-medium">
                    👑 Unlimited usage as Administrator
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upgrade Card - Only for non-premium non-admin users */}
          {!isPremium && !isAdmin && (
            <Card className="bg-gradient-to-br from-[#1E3A5F] to-[#2C4D77] border-0">
              <CardContent>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Upgrade to Premium
                </h3>
                <p className="text-white/70 text-sm mb-4">
                  Get unlimited access to all AI tools
                </p>
                <ul className="space-y-2 mb-6">
                  {[
                    "Unlimited images",
                    "8x upscaling",
                    "Priority processing",
                  ].map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-white/90 text-sm">
                      <span className="text-[#E07A5F]">✓</span> {item}
                    </li>
                  ))}
                </ul>
                <Button className="w-full bg-[#E07A5F] hover:bg-[#D66A4F] border-0">
                  Upgrade Now - $9/mo
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Admin Quick Access Card */}
          {isAdmin && (
            <Card className="bg-gradient-to-br from-[#E07A5F] to-[#D66A4F] border-0">
              <CardContent>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Admin Panel
                </h3>
                <p className="text-white/70 text-sm mb-4">
                  Manage users and system settings
                </p>
                <Link to="/admin">
                  <Button className="w-full bg-white text-[#E07A5F] hover:bg-white/90 border-0">
                    👑 Go to Dashboard
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Quick Links */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold text-[#1E3A5F] mb-4">
                Quick Links
              </h3>
              <div className="space-y-2">
                <a
                  href="/tools/background-remover"
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <span className="text-xl">✂️</span>
                  <span className="text-gray-700">Background Remover</span>
                </a>
                <a
                  href="/tools/upscaler"
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <span className="text-xl">🔍</span>
                  <span className="text-gray-700">Image Upscaler</span>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

export default Account;
