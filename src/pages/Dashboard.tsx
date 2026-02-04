/**
 * Dashboard Page
 * Main landing page after login
 */

import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { MainLayout } from "../components/layout";
import { Card, CardContent } from "../components/ui";

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const tools = [
    {
      id: "remove-bg",
      title: "Background Remover",
      description: "Remove background from any image instantly using AI",
      icon: "✂️",
      path: "/background-remover",
      gradient: "from-pink-500 to-rose-500",
      features: [
        "Auto-detect objects",
        "Support PNG/JPG",
        "High quality output",
      ],
    },
    {
      id: "upscaler",
      title: "Image Upscaler",
      description: "Enhance and upscale images up to 8x with AI",
      icon: "🔍",
      path: "/upscaler",
      gradient: "from-indigo-500 to-purple-500",
      features: ["Up to 8x scaling", "Multiple AI models", "Face enhancement"],
    },
  ];

  const stats = [
    { label: "Images Processed", value: user?.usage_count || 0, icon: "🖼️" },
    { label: "Monthly Credits", value: user?.monthly_quota || 100, icon: "💎" },
    { label: "Plan", value: user?.is_premium ? "Premium" : "Free", icon: "⭐" },
  ];

  return (
    <MainLayout>
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}! 👋
        </h1>
        <p className="text-gray-600">
          Choose a tool below to start processing your images with AI
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="bg-gradient-to-br from-white to-gray-50">
            <CardContent className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                {stat.icon}
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tools Grid */}
      <h2 className="text-xl font-bold text-gray-900 mb-4">AI Tools</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tools.map((tool) => (
          <Link key={tool.id} to={tool.path}>
            <Card hover className="h-full group">
              <CardContent>
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-14 h-14 bg-gradient-to-br ${tool.gradient} rounded-2xl flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {tool.icon}
                  </div>
                  <svg
                    className="w-6 h-6 text-gray-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                  {tool.title}
                </h3>
                <p className="text-gray-600 mb-4">{tool.description}</p>

                <div className="flex flex-wrap gap-2">
                  {tool.features.map((feature) => (
                    <span
                      key={feature}
                      className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      {feature}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Tips */}
      <Card className="mt-8 bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
        <CardContent className="flex items-center gap-6">
          <div className="text-4xl">💡</div>
          <div>
            <h3 className="text-lg font-semibold mb-1">Pro Tip</h3>
            <p className="text-indigo-100">
              For best upscaling results, use the "Photo" mode for real photos
              and "Face" mode for portraits. The AI will automatically enhance
              details and reduce noise.
            </p>
          </div>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default Dashboard;
