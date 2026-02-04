/**
 * Admin Dashboard Page
 * Admin-only page for user management and system overview
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { MainLayout } from "../../components/layout";
import { Card, CardContent, Button, Alert } from "../../components/ui";
import { adminAPI } from "../../services/api";

interface User {
  id: string;
  email: string;
  role: string;
  is_active: boolean; // Backend returns is_active
  usage_count: number;
  monthly_quota: number;
  created_at: string;
  last_login: string | null;
}

const AdminDashboard: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Fetch users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminAPI.getUsers();
      setUsers(response.data.data || []);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleBanUser = async (userId: string, userEmail: string) => {
    if (!confirm(`Are you sure you want to ban ${userEmail}?`)) return;

    try {
      setActionLoading(userId);
      setError(null);
      await adminAPI.banUser(userId);
      setSuccess(`User ${userEmail} has been banned`);
      // Update local state
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: false } : u)),
      );
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to ban user");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnbanUser = async (userId: string, userEmail: string) => {
    if (!confirm(`Are you sure you want to unban ${userEmail}?`)) return;

    try {
      setActionLoading(userId);
      setError(null);
      await adminAPI.unbanUser(userId);
      setSuccess(`User ${userEmail} has been unbanned`);
      // Update local state
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: true } : u)),
      );
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to unban user");
    } finally {
      setActionLoading(null);
    }
  };

  const handleChangeRole = async (
    userId: string,
    userEmail: string,
    newRole: string,
  ) => {
    const roleLabels: Record<string, string> = {
      user: "Free User",
      premium: "Premium",
      admin: "Administrator",
    };

    if (!confirm(`Change ${userEmail} role to ${roleLabels[newRole]}?`)) return;

    try {
      setActionLoading(userId);
      setError(null);
      const response = await adminAPI.changeUserRole(userId, newRole);
      const updatedUser = response.data.data;
      setSuccess(`User ${userEmail} is now ${roleLabels[newRole]}`);
      // Update local state
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                role: updatedUser.role,
                monthly_quota: updatedUser.monthly_quota,
              }
            : u,
        ),
      );
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to change user role");
    } finally {
      setActionLoading(null);
    }
  };

  // Filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.email
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && user.is_active) ||
      (filterStatus === "banned" && !user.is_active);
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Stats
  const stats = {
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.is_active).length,
    bannedUsers: users.filter((u) => !u.is_active).length,
    adminUsers: users.filter((u) => u.role === "admin").length,
    premiumUsers: users.filter((u) => u.role === "premium").length,
    regularUsers: users.filter((u) => u.role === "user").length,
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <MainLayout>
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-[#E07A5F] rounded-xl flex items-center justify-center">
            <span className="text-white text-xl">👑</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-[#1E3A5F]">
              Admin Dashboard
            </h1>
            <p className="text-gray-600">
              Manage users and monitor system activity
            </p>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && <Alert type="error" message={error} className="mb-6" />}
      {success && <Alert type="success" message={success} className="mb-6" />}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          {
            label: "Total Users",
            value: stats.totalUsers,
            icon: "👥",
            color: "bg-[#1E3A5F]",
          },
          {
            label: "Active",
            value: stats.activeUsers,
            icon: "✅",
            color: "bg-green-500",
          },
          {
            label: "Banned",
            value: stats.bannedUsers,
            icon: "🚫",
            color: "bg-red-500",
          },
          {
            label: "Admins",
            value: stats.adminUsers,
            icon: "👑",
            color: "bg-[#E07A5F]",
          },
          {
            label: "Premium",
            value: stats.premiumUsers,
            icon: "⭐",
            color: "bg-yellow-500",
          },
          {
            label: "Regular",
            value: stats.regularUsers,
            icon: "👤",
            color: "bg-gray-500",
          },
        ].map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <span className="text-white">{stat.icon}</span>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#1E3A5F]">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] outline-none"
              />
            </div>

            {/* Role Filter */}
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] outline-none">
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="premium">Premium</option>
              <option value="user">User</option>
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] outline-none">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="banned">Banned</option>
            </select>

            {/* Refresh */}
            <Button variant="secondary" onClick={fetchUsers} disabled={loading}>
              🔄 Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-12 h-12 border-4 border-[#1E3A5F]/20 border-t-[#1E3A5F] rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No users found matching your criteria
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Usage
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Last Login
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-50 transition-colors">
                      {/* User */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              user.role === "admin"
                                ? "bg-[#E07A5F]"
                                : user.role === "premium"
                                  ? "bg-yellow-500"
                                  : "bg-[#1E3A5F]"
                            }`}>
                            <span className="text-white font-semibold">
                              {user.email.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-[#1E3A5F]">
                              {user.email.split("@")[0]}
                            </p>
                            <p className="text-xs text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4">
                        {user.role === "admin" ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-[#E07A5F]/10 text-[#E07A5F]">
                            👑 Admin
                          </span>
                        ) : (
                          <select
                            value={user.role}
                            onChange={(e) =>
                              handleChangeRole(
                                user.id,
                                user.email,
                                e.target.value,
                              )
                            }
                            disabled={actionLoading === user.id}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border-2 cursor-pointer transition-all ${
                              user.role === "premium"
                                ? "bg-yellow-50 border-yellow-300 text-yellow-700"
                                : "bg-gray-50 border-gray-200 text-gray-600"
                            } hover:border-[#1E3A5F] focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/20 outline-none`}>
                            <option value="user">👤 Free</option>
                            <option value="premium">⭐ Premium</option>
                            <option value="admin">👑 Admin</option>
                          </select>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                            user.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                          {user.is_active ? "✅ Active" : "🚫 Banned"}
                        </span>
                      </td>

                      {/* Usage */}
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <span className="font-medium text-[#1E3A5F]">
                            {user.usage_count}
                          </span>
                          <span className="text-gray-400">
                            /{user.monthly_quota}
                          </span>
                        </div>
                        <div className="w-20 h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                          <div
                            className="h-full bg-[#1E3A5F] rounded-full"
                            style={{
                              width: `${Math.min(
                                (user.usage_count / user.monthly_quota) * 100,
                                100,
                              )}%`,
                            }}
                          />
                        </div>
                      </td>

                      {/* Last Login */}
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(user.last_login)}
                      </td>

                      {/* Joined */}
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(user.created_at)}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        {user.role !== "admin" && (
                          <>
                            {user.is_active ? (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() =>
                                  handleBanUser(user.id, user.email)
                                }
                                disabled={actionLoading === user.id}>
                                {actionLoading === user.id ? "..." : "🚫 Ban"}
                              </Button>
                            ) : (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                  handleUnbanUser(user.id, user.email)
                                }
                                disabled={actionLoading === user.id}>
                                {actionLoading === user.id ? "..." : "✅ Unban"}
                              </Button>
                            )}
                          </>
                        )}
                        {user.role === "admin" && (
                          <span className="text-xs text-gray-400">
                            Protected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Admin Info */}
      <div className="mt-6 text-center text-sm text-gray-500">
        Logged in as{" "}
        <span className="font-semibold text-[#E07A5F]">
          {currentUser?.email}
        </span>{" "}
        (Administrator)
      </div>
    </MainLayout>
  );
};

export default AdminDashboard;
