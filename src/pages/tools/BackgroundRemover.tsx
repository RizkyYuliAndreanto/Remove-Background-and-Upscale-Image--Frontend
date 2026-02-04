/**
 * Background Remover Page
 * Professional background removal tool with preview
 */

import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "../../components/layout";
import {
  Card,
  CardContent,
  Button,
  Alert,
  FileUploader,
  ImageCompareSlider,
} from "../../components/ui";
import { imageAPI } from "../../services/api";

const BackgroundRemover: React.FC = () => {
  const navigate = useNavigate();

  // File state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [processedImageUrl, setProcessedImageUrl] = useState<string>("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setProcessedImageUrl("");
    setError("");
    setSuccess("");
  }, []);

  const handleRemoveBackground = async () => {
    if (!selectedFile) {
      setError("Please select an image first");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const response = await imageAPI.removeBackground(formData);

      if (response.data.status === "success" && response.data.data) {
        const { result_url } = response.data.data;

        // Download the processed image
        const downloadResponse = await imageAPI.download(
          result_url.split("/").pop()!,
        );

        const imageBlob = new Blob([downloadResponse.data], {
          type: "image/png",
        });
        const imageUrl = URL.createObjectURL(imageBlob);

        setProcessedImageUrl(imageUrl);
        setSuccess("Background removed successfully!");
      }
    } catch (err: any) {
      console.error("Remove background error:", err);

      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        const errorMsg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to remove background. Please try again.";
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (processedImageUrl) {
      const link = document.createElement("a");
      link.href = processedImageUrl;
      link.download = `no_bg_${selectedFile?.name || "image"}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setProcessedImageUrl("");
    setError("");
    setSuccess("");
  };

  return (
    <MainLayout>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#1E3A5F] mb-2">
          ✂️ Background Remover
        </h1>
        <p className="text-gray-600">
          Remove backgrounds from images instantly with AI-powered precision
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Panel - Actions */}
        <div className="lg:col-span-1 space-y-6">
          {/* How it works */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold text-[#1E3A5F] mb-4">
                How it works
              </h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-[#1E3A5F]/10 rounded-full flex items-center justify-center text-[#1E3A5F] font-semibold text-sm">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#1E3A5F]">
                      Upload Image
                    </p>
                    <p className="text-xs text-gray-500">
                      Select or drag & drop
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-[#1E3A5F]/10 rounded-full flex items-center justify-center text-[#1E3A5F] font-semibold text-sm">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#1E3A5F]">
                      AI Processing
                    </p>
                    <p className="text-xs text-gray-500">Automatic detection</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-[#1E3A5F]/10 rounded-full flex items-center justify-center text-[#1E3A5F] font-semibold text-sm">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#1E3A5F]">
                      Download
                    </p>
                    <p className="text-xs text-gray-500">Get transparent PNG</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleRemoveBackground}
              loading={loading}
              disabled={!selectedFile}
              className="w-full bg-[#E07A5F] hover:bg-[#D66A4F]"
              size="lg">
              {loading ? "Processing..." : "✨ Remove Background"}
            </Button>

            {processedImageUrl && (
              <>
                <Button
                  onClick={handleDownload}
                  variant="secondary"
                  className="w-full"
                  size="lg">
                  📥 Download PNG
                </Button>
                <Button
                  onClick={handleReset}
                  variant="ghost"
                  className="w-full">
                  🔄 Start Over
                </Button>
              </>
            )}
          </div>

          {/* Features */}
          <Card className="bg-[#1E3A5F]/5 border border-[#1E3A5F]/10">
            <CardContent>
              <h4 className="font-semibold text-[#1E3A5F] mb-3">Features</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <span className="text-[#E07A5F]">✓</span>
                  High-quality output
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#E07A5F]">✓</span>
                  Transparent PNG export
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#E07A5F]">✓</span>
                  Edge detection AI
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#E07A5F]">✓</span>
                  Works with any image
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Image Area */}
        <div className="lg:col-span-3">
          {/* Alerts */}
          {error && (
            <Alert
              type="error"
              message={error}
              onClose={() => setError("")}
              className="mb-4"
            />
          )}
          {success && (
            <Alert
              type="success"
              message={success}
              onClose={() => setSuccess("")}
              className="mb-4"
            />
          )}

          {/* Image Upload / Preview / Compare */}
          <Card className="min-h-[500px]">
            <CardContent>
              {!selectedFile ? (
                /* Upload Area */
                <FileUploader
                  onFileSelect={handleFileSelect}
                  disabled={loading}
                  className="h-[450px]"
                />
              ) : processedImageUrl ? (
                /* Comparison Slider */
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-[#1E3A5F]">
                      Compare Results
                    </h3>
                    <span className="text-sm text-gray-500">
                      Drag the slider to compare
                    </span>
                  </div>
                  <ImageCompareSlider
                    beforeImage={previewUrl}
                    afterImage={processedImageUrl}
                    beforeLabel="Original"
                    afterLabel="No Background"
                    className="rounded-xl overflow-hidden"
                  />
                </div>
              ) : (
                /* Preview Only */
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-[#1E3A5F]">
                      Selected Image
                    </h3>
                    <button
                      onClick={handleReset}
                      className="text-sm text-[#E07A5F] hover:text-[#D66A4F]">
                      Change image
                    </button>
                  </div>
                  <div className="relative rounded-xl overflow-hidden bg-gray-100">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-auto max-h-[450px] object-contain"
                    />
                    {loading && (
                      <div className="absolute inset-0 bg-[#1E3A5F]/80 flex items-center justify-center">
                        <div className="text-center text-white">
                          <div className="w-16 h-16 border-4 border-white/30 border-t-[#E07A5F] rounded-full animate-spin mx-auto mb-4" />
                          <p className="font-semibold">
                            Removing background...
                          </p>
                          <p className="text-sm text-white/70">
                            AI is processing your image
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-3 text-center">
                    {selectedFile.name} (
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Use Cases */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            {[
              { icon: "🛍️", title: "E-commerce", desc: "Product photos" },
              { icon: "👤", title: "Portraits", desc: "Profile pictures" },
              { icon: "📱", title: "Social Media", desc: "Content creation" },
              { icon: "🎯", title: "Marketing", desc: "Ad creatives" },
            ].map((useCase, index) => (
              <Card key={index} className="bg-[#F8FAFC] border-0">
                <CardContent className="text-center py-4">
                  <span className="text-2xl">{useCase.icon}</span>
                  <p className="font-medium text-[#1E3A5F] text-sm mt-1">
                    {useCase.title}
                  </p>
                  <p className="text-xs text-gray-500">{useCase.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default BackgroundRemover;
