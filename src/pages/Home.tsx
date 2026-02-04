/**
 * Home Page - Product Landing
 * Clean, professional design with triadic color scheme
 */

import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: "✂️",
      title: "Background Remover",
      description:
        "Remove backgrounds instantly with AI precision. Perfect for e-commerce, portraits, and marketing.",
    },
    {
      icon: "🔍",
      title: "Image Upscaler",
      description:
        "Enhance image quality up to 8x. Restore details with advanced AI models.",
    },
    {
      icon: "⚡",
      title: "Lightning Fast",
      description:
        "Process images in seconds. No waiting, no complicated software.",
    },
    {
      icon: "🔒",
      title: "Secure & Private",
      description:
        "Your images are processed securely and never stored permanently.",
    },
  ];

  const useCases = [
    { icon: "🛍️", label: "E-commerce" },
    { icon: "📸", label: "Photography" },
    { icon: "🎨", label: "Design" },
    { icon: "📱", label: "Social Media" },
    { icon: "🏢", label: "Business" },
    { icon: "🎮", label: "Gaming" },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#1E3A5F] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">AI</span>
              </div>
              <span className="font-bold text-xl text-[#1E3A5F]">ImagePro</span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <a
                href="#features"
                className="text-gray-600 hover:text-[#1E3A5F] transition-colors">
                Features
              </a>
              <a
                href="#tools"
                className="text-gray-600 hover:text-[#1E3A5F] transition-colors">
                Tools
              </a>
              <a
                href="#pricing"
                className="text-gray-600 hover:text-[#1E3A5F] transition-colors">
                Pricing
              </a>
            </div>

            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <Link
                  to="/tools/background-remover"
                  className="px-5 py-2.5 bg-[#E07A5F] text-white rounded-lg font-medium hover:bg-[#D66A4F] transition-colors">
                  Go to App
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 text-[#1E3A5F] font-medium hover:text-[#E07A5F] transition-colors">
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2.5 bg-[#E07A5F] text-white rounded-lg font-medium hover:bg-[#D66A4F] transition-colors">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#1E3A5F]/10 rounded-full text-[#1E3A5F] text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-[#E07A5F] rounded-full animate-pulse"></span>
              AI-Powered Image Processing
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-[#1E3A5F] mb-6 leading-tight">
              Transform Your Images
              <br />
              <span className="text-[#E07A5F]">With AI Magic</span>
            </h1>

            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Professional background removal and image upscaling powered by
              cutting-edge AI. Simple, fast, and beautiful results every time.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to={isAuthenticated ? "/tools/background-remover" : "/register"}
                className="w-full sm:w-auto px-8 py-4 bg-[#E07A5F] text-white rounded-xl font-semibold text-lg hover:bg-[#D66A4F] transition-all shadow-lg shadow-[#E07A5F]/30 hover:shadow-xl hover:shadow-[#E07A5F]/40">
                Start Free Trial
              </Link>
              <a
                href="#features"
                className="w-full sm:w-auto px-8 py-4 bg-white text-[#1E3A5F] rounded-xl font-semibold text-lg border-2 border-[#1E3A5F]/20 hover:border-[#1E3A5F]/40 transition-all">
                Learn More
              </a>
            </div>

            {/* Trust Badges */}
            <div className="mt-12 flex items-center justify-center gap-8 text-gray-500 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-[#E07A5F]">✓</span> No credit card
                required
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#E07A5F]">✓</span> 10 free credits
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#E07A5F]">✓</span> Cancel anytime
              </div>
            </div>
          </div>

          {/* Hero Image Preview */}
          <div className="mt-16 max-w-5xl mx-auto">
            <div className="relative bg-white rounded-2xl shadow-2xl shadow-[#1E3A5F]/10 p-2 border border-gray-100">
              <div className="bg-gradient-to-br from-[#1E3A5F] to-[#2C4D77] rounded-xl p-8 md:p-12">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  {/* Before */}
                  <div className="text-center">
                    <div className="bg-white/10 backdrop-blur rounded-xl p-4 mb-4">
                      <div className="aspect-square bg-gray-300 rounded-lg flex items-center justify-center">
                        <span className="text-6xl">🖼️</span>
                      </div>
                    </div>
                    <span className="text-white/70 font-medium">Original</span>
                  </div>

                  {/* After */}
                  <div className="text-center">
                    <div className="bg-white/10 backdrop-blur rounded-xl p-4 mb-4 ring-2 ring-[#E07A5F]">
                      <div className="aspect-square bg-gradient-to-br from-[#E07A5F]/20 to-[#E07A5F]/40 rounded-lg flex items-center justify-center">
                        <span className="text-6xl">✨</span>
                      </div>
                    </div>
                    <span className="text-[#E07A5F] font-medium">Enhanced</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-12 border-y border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center gap-8 md:gap-16 flex-wrap">
            {useCases.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-gray-600">
                <span className="text-2xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1E3A5F] mb-4">
              Powerful Features
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Everything you need to transform your images with professional
              quality
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-[#E07A5F]/30 hover:shadow-lg transition-all group">
                <div className="w-14 h-14 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:bg-[#E07A5F]/10 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-[#1E3A5F] mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section id="tools" className="py-24 px-4 bg-[#1E3A5F]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Our AI Tools
            </h2>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Choose the right tool for your image processing needs
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Background Remover */}
            <div className="bg-white rounded-2xl p-8 hover:shadow-xl transition-all">
              <div className="flex items-start justify-between mb-6">
                <div className="w-16 h-16 bg-[#E07A5F]/10 rounded-xl flex items-center justify-center text-3xl">
                  ✂️
                </div>
                <span className="px-3 py-1 bg-[#1E3A5F]/10 text-[#1E3A5F] text-xs font-medium rounded-full">
                  Popular
                </span>
              </div>
              <h3 className="text-2xl font-bold text-[#1E3A5F] mb-3">
                Background Remover
              </h3>
              <p className="text-gray-600 mb-6">
                Instantly remove backgrounds from any image with AI-powered
                precision. Perfect for product photos, portraits, and creative
                projects.
              </p>
              <ul className="space-y-2 mb-6">
                {[
                  "Auto-detect subjects",
                  "Clean edge detection",
                  "Transparent PNG export",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="text-[#E07A5F]">✓</span> {item}
                  </li>
                ))}
              </ul>
              <Link
                to={isAuthenticated ? "/tools/background-remover" : "/register"}
                className="block w-full text-center px-6 py-3 bg-[#E07A5F] text-white rounded-xl font-medium hover:bg-[#D66A4F] transition-colors">
                Try Now
              </Link>
            </div>

            {/* Image Upscaler */}
            <div className="bg-white rounded-2xl p-8 hover:shadow-xl transition-all">
              <div className="flex items-start justify-between mb-6">
                <div className="w-16 h-16 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center text-3xl">
                  🔍
                </div>
                <span className="px-3 py-1 bg-[#E07A5F]/10 text-[#E07A5F] text-xs font-medium rounded-full">
                  New
                </span>
              </div>
              <h3 className="text-2xl font-bold text-[#1E3A5F] mb-3">
                Image Upscaler
              </h3>
              <p className="text-gray-600 mb-6">
                Enhance and upscale images up to 8x their original size.
                Multiple AI models for photos, faces, anime, and more.
              </p>
              <ul className="space-y-2 mb-6">
                {[
                  "Up to 8x upscaling",
                  "Face enhancement",
                  "Multiple AI models",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="text-[#E07A5F]">✓</span> {item}
                  </li>
                ))}
              </ul>
              <Link
                to={isAuthenticated ? "/tools/upscaler" : "/register"}
                className="block w-full text-center px-6 py-3 bg-[#1E3A5F] text-white rounded-xl font-medium hover:bg-[#2C4D77] transition-colors">
                Try Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1E3A5F] mb-4">
              Simple Pricing
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Start free, upgrade when you need more
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white rounded-2xl p-8 border border-gray-200">
              <h3 className="text-xl font-bold text-[#1E3A5F] mb-2">Free</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-[#1E3A5F]">$0</span>
                <span className="text-gray-500">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  "10 images/month",
                  "Background removal",
                  "2x upscaling",
                  "Standard quality",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-600">
                    <span className="text-[#E07A5F]">✓</span> {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="block w-full text-center px-6 py-3 border-2 border-[#1E3A5F] text-[#1E3A5F] rounded-xl font-medium hover:bg-[#1E3A5F] hover:text-white transition-colors">
                Get Started
              </Link>
            </div>

            {/* Premium Plan */}
            <div className="bg-[#1E3A5F] rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute top-4 right-4 px-3 py-1 bg-[#E07A5F] text-white text-xs font-medium rounded-full">
                Best Value
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Premium</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-white">$9</span>
                <span className="text-white/70">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  "Unlimited images",
                  "All AI tools",
                  "8x upscaling",
                  "Priority processing",
                  "API access",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-white/90">
                    <span className="text-[#E07A5F]">✓</span> {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="block w-full text-center px-6 py-3 bg-[#E07A5F] text-white rounded-xl font-medium hover:bg-[#D66A4F] transition-colors">
                Start Premium
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-[#1E3A5F] to-[#2C4D77]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Transform Your Images?
          </h2>
          <p className="text-white/70 text-lg mb-10">
            Join thousands of creators using our AI-powered tools every day
          </p>
          <Link
            to={isAuthenticated ? "/tools/background-remover" : "/register"}
            className="inline-block px-10 py-4 bg-[#E07A5F] text-white rounded-xl font-semibold text-lg hover:bg-[#D66A4F] transition-all shadow-lg shadow-[#E07A5F]/30">
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-[#0F172A]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#E07A5F] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AI</span>
              </div>
              <span className="font-bold text-white">ImagePro</span>
            </div>
            <p className="text-gray-500 text-sm">
              © 2026 ImagePro. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-gray-500 text-sm">
              <a href="#" className="hover:text-white transition-colors">
                Privacy
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Terms
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
