/**
 * Image Upscaler Page
 * Professional upscaling tool with before/after comparison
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
import { upscaleAPI } from "../../services/api";

type UpscaleMode = "auto" | "photo" | "face" | "anime" | "logo";
type ScaleFactor = 2 | 4 | 8;

interface UpscaleModel {
  id: UpscaleMode;
  name: string;
  icon: string;
  description: string;
  recommended?: boolean;
}

interface ProcessingMeta {
  scale: number;
  mode: string;
}

const Upscaler: React.FC = () => {
  const navigate = useNavigate();

  // File state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [processedImageUrl, setProcessedImageUrl] = useState<string>("");

  // Settings state
  const [mode, setMode] = useState<UpscaleMode>("auto");
  const [scale, setScale] = useState<ScaleFactor>(2);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingMeta, setProcessingMeta] = useState<ProcessingMeta | null>(
    null,
  );

  // Models configuration
  const models: UpscaleModel[] = [
    {
      id: "auto",
      name: "Auto",
      icon: "🤖",
      description: "Auto-detect",
      recommended: true,
    },
    {
      id: "photo",
      name: "Photo",
      icon: "📷",
      description: "Real photos",
      recommended: true,
    },
    { id: "face", name: "Face", icon: "👤", description: "Portraits" },
    { id: "anime", name: "Anime", icon: "🎨", description: "Illustrations" },
    { id: "logo", name: "Logo", icon: "🏷️", description: "Icons & logos" },
  ];

  const scales: { value: ScaleFactor; label: string }[] = [
    { value: 2, label: "2x" },
    { value: 4, label: "4x" },
    { value: 8, label: "8x" },
  ];

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setProcessedImageUrl("");
    setError("");
    setSuccess("");
    setProcessingMeta(null);
  }, []);

  const handleUpscale = async () => {
    if (!selectedFile) {
      setError("Please select an image first");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("scale", scale.toString());
    formData.append("mode", mode);

    try {
      const response = await upscaleAPI.process(formData);

      if (response.data.status === "success" && response.data.data) {
        const { result_url, meta } = response.data.data;

        // Download the processed image
        const downloadResponse = await upscaleAPI.download(
          result_url.split("/").pop()!,
        );

        const imageBlob = new Blob([downloadResponse.data], {
          type: "image/png",
        });
        const imageUrl = URL.createObjectURL(imageBlob);

        setProcessedImageUrl(imageUrl);
        setProcessingMeta(meta);
        setSuccess(
          `Image upscaled successfully! (${meta.scale}x ${meta.mode})`,
        );
      }
    } catch (err: any) {
      console.error("Upscale error:", err);
      console.error("Error response:", err.response?.data);

      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        const errorMsg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to upscale image. Please try again.";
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
      link.download = `upscaled_${scale}x_${selectedFile?.name || "image"}.png`;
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
    setProcessingMeta(null);
  };

  return (
    <MainLayout>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#1E3A5F] mb-2">
          🔍 Image Upscaler
        </h1>
        <p className="text-gray-600">
          Enhance and upscale your images up to 8x using AI-powered technology
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Settings */}
        <div className="lg:col-span-1 space-y-6">
          {/* Model Selection */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold text-[#1E3A5F] mb-4">
                AI Model
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {models.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => setMode(model.id)}
                    disabled={loading}
                    className={`
                      relative p-3 rounded-xl text-left transition-all duration-200
                      ${
                        mode === model.id
                          ? "bg-[#1E3A5F]/10 border-2 border-[#1E3A5F] shadow-sm"
                          : "bg-gray-50 border-2 border-transparent hover:border-gray-200"
                      }
                      ${loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                    `}>
                    {model.recommended && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E07A5F] rounded-full flex items-center justify-center">
                        <svg
                          className="w-2.5 h-2.5 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </span>
                    )}
                    <span className="text-xl">{model.icon}</span>
                    <p className="text-sm font-medium text-[#1E3A5F] mt-1">
                      {model.name}
                    </p>
                    <p className="text-xs text-gray-500">{model.description}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Scale Selection */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold text-[#1E3A5F] mb-4">
                Scale Factor
              </h3>
              <div className="flex gap-2">
                {scales.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setScale(s.value)}
                    disabled={loading}
                    className={`
                      flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-200
                      ${
                        scale === s.value
                          ? "bg-[#E07A5F] text-white shadow-lg"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }
                      ${loading ? "opacity-50 cursor-not-allowed" : ""}
                    `}>
                    {s.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3 text-center">
                {scale === 2 && "2x: Fast, good for most images"}
                {scale === 4 && "4x: High quality, recommended"}
                {scale === 8 && "8x: Maximum quality, slower processing"}
              </p>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleUpscale}
              loading={loading}
              disabled={!selectedFile}
              className="w-full bg-[#E07A5F] hover:bg-[#D66A4F]"
              size="lg">
              {loading ? "Processing..." : `Upscale ${scale}x`}
            </Button>

            {processedImageUrl && (
              <>
                <Button
                  onClick={handleDownload}
                  variant="secondary"
                  className="w-full"
                  size="lg">
                  📥 Download Result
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

          {/* Processing Info */}
          {processingMeta && (
            <Card className="bg-[#1E3A5F]/5 border border-[#1E3A5F]/20">
              <CardContent className="text-sm">
                <p className="font-medium text-[#1E3A5F]">
                  Processing Complete
                </p>
                <p className="text-gray-600 mt-1">
                  Mode: {processingMeta.mode} | Scale: {processingMeta.scale}x
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Panel - Image Area */}
        <div className="lg:col-span-2">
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
                    afterLabel={`${scale}x Upscaled`}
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
                          <p className="font-semibold">Upscaling {scale}x...</p>
                          <p className="text-sm text-white/70">
                            This may take a moment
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

          {/* Tips */}
          <Card className="mt-4 bg-[#1E3A5F]/5 border border-[#1E3A5F]/10">
            <CardContent className="flex items-start gap-3">
              <span className="text-2xl">💡</span>
              <div className="text-sm text-[#1E3A5F]">
                <p className="font-medium">Tips for best results:</p>
                <ul className="mt-1 space-y-1 text-gray-600">
                  <li>
                    • Use <strong>Photo</strong> mode for real photos and
                    product images
                  </li>
                  <li>
                    • Use <strong>Face</strong> mode for portraits to enhance
                    facial details
                  </li>
                  <li>
                    • Use <strong>Anime</strong> mode for illustrations and
                    artwork
                  </li>
                  <li>
                    • Higher scale factors take longer but produce more detail
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

export default Upscaler;
