import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000";

type UpscaleMode = "auto" | "photo" | "face" | "anime" | "logo";
type ScaleFactor = 2 | 4 | 8;

interface UpscaleModel {
  id: string;
  name: string;
  description: string;
  recommended: boolean;
}

interface ScaleOption {
  value: number;
  label: string;
  description: string;
}

const ImageUpscaler = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [processedImageUrl, setProcessedImageUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [mode, setMode] = useState<UpscaleMode>("auto");
  const [scale, setScale] = useState<ScaleFactor>(2);
  const [processingMeta, setProcessingMeta] = useState<{
    scale: number;
    mode: string;
  } | null>(null);

  const [user] = useState(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser && storedUser !== "undefined" && storedUser !== "null") {
      try {
        return JSON.parse(storedUser);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Available models
  const models: UpscaleModel[] = [
    {
      id: "auto",
      name: "🤖 Auto Detect",
      description: "Otomatis mendeteksi tipe gambar",
      recommended: true,
    },
    {
      id: "photo",
      name: "📷 Photo",
      description: "Untuk foto real-world (Real-ESRGAN)",
      recommended: true,
    },
    {
      id: "face",
      name: "👤 Face",
      description: "Untuk foto wajah (GFPGAN)",
      recommended: false,
    },
    {
      id: "anime",
      name: "🎨 Anime",
      description: "Untuk gambar anime/ilustrasi",
      recommended: false,
    },
    {
      id: "logo",
      name: "🏷️ Logo",
      description: "Untuk logo dan icon",
      recommended: false,
    },
  ];

  // Scale options
  const scales: ScaleOption[] = [
    { value: 2, label: "2x", description: "Double resolution" },
    { value: 4, label: "4x", description: "Quadruple resolution" },
    { value: 8, label: "8x", description: "8x resolution (slow)" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("api_key");
    navigate("/login");
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file");
        return;
      }

      // Check file size (max 16MB)
      if (file.size > 16 * 1024 * 1024) {
        setError("File too large. Maximum size is 16MB");
        return;
      }

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setProcessedImageUrl("");
      setError("");
      setSuccess("");
      setProcessingMeta(null);
    }
  };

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
      const apiKey = localStorage.getItem("api_key");
      if (!apiKey) {
        setError("API key not found. Please login again.");
        setTimeout(() => navigate("/login"), 2000);
        return;
      }

      // Call upscale API
      const response = await axios.post(
        `${API_URL}/api/v1/upscale/process`,
        formData,
        {
          headers: {
            "x-api-key": apiKey,
            "Content-Type": "multipart/form-data",
          },
          timeout: 300000, // 5 minutes timeout for large images
        },
      );

      if (response.data.status === "success" && response.data.data) {
        // Download the processed image
        const downloadUrl = `${API_URL}${response.data.data.result_url}`;
        const imageResponse = await axios.get(downloadUrl, {
          headers: {
            "x-api-key": apiKey,
          },
          responseType: "blob",
        });

        const imageBlob = new Blob([imageResponse.data], { type: "image/png" });
        const imageUrl = URL.createObjectURL(imageBlob);
        setProcessedImageUrl(imageUrl);
        setProcessingMeta(response.data.data.meta);
        setSuccess(
          `Image upscaled successfully! (${response.data.data.meta.scale}x ${response.data.data.meta.mode})`,
        );
      } else {
        setError("Failed to process image");
      }
    } catch (err: any) {
      console.error("Error details:", err);
      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
        setTimeout(() => navigate("/login"), 2000);
      } else if (err.response?.status === 400) {
        const errorMsg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Invalid request. Please check your image.";
        setError(errorMsg);
      } else if (err.code === "ECONNABORTED") {
        setError(
          "Request timeout. Image might be too large or server is busy.",
        );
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
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setProcessedImageUrl("");
      setError("");
      setSuccess("");
      setProcessingMeta(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-800">
              🔍 Image Upscaler
            </h1>
            <span className="text-sm text-gray-500 bg-purple-100 px-2 py-1 rounded">
              AI-Powered
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/background-remover"
              className="text-purple-600 hover:text-purple-800 font-medium">
              🎨 BG Remover
            </Link>
            {user && (
              <span className="text-gray-600">
                Welcome, <strong>{user.email}</strong>
              </span>
            )}
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Info Banner */}
        <div className="bg-purple-100 border border-purple-300 rounded-lg p-4 mb-6">
          <p className="text-purple-800">
            <strong>🚀 AI Image Upscaler</strong> - Tingkatkan resolusi gambar
            hingga 8x menggunakan Real-ESRGAN dan GFPGAN. Cocok untuk foto,
            wajah, anime, dan logo!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1 space-y-6">
            {/* Upload Section */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                📤 Upload Image
              </h2>
              <div
                className="border-2 border-dashed border-purple-300 rounded-lg p-6 text-center cursor-pointer hover:border-purple-500 transition"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*"
                  className="hidden"
                />
                <div className="text-gray-500">
                  <span className="text-4xl">📁</span>
                  <p className="mt-2">
                    Drag & drop or{" "}
                    <span className="text-purple-600">browse</span>
                  </p>
                  <p className="text-sm mt-1">PNG, JPG, JPEG (Max 16MB)</p>
                </div>
              </div>
              {selectedFile && (
                <p className="mt-2 text-sm text-gray-600 truncate">
                  📎 {selectedFile.name}
                </p>
              )}
            </div>

            {/* Mode Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                ⚙️ Upscale Mode
              </h2>
              <div className="space-y-2">
                {models.map((model) => (
                  <label
                    key={model.id}
                    className={`flex items-center p-3 rounded-lg cursor-pointer transition ${
                      mode === model.id
                        ? "bg-purple-100 border-2 border-purple-500"
                        : "bg-gray-50 border-2 border-transparent hover:bg-gray-100"
                    }`}>
                    <input
                      type="radio"
                      name="mode"
                      value={model.id}
                      checked={mode === model.id}
                      onChange={(e) => setMode(e.target.value as UpscaleMode)}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{model.name}</span>
                        {model.recommended && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {model.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Scale Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                📐 Scale Factor
              </h2>
              <div className="flex gap-2">
                {scales.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setScale(s.value as ScaleFactor)}
                    className={`flex-1 py-3 px-4 rounded-lg font-semibold transition ${
                      scale === s.value
                        ? "bg-purple-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}>
                    <div>{s.label}</div>
                    <div className="text-xs opacity-75">{s.description}</div>
                  </button>
                ))}
              </div>
              {scale === 8 && (
                <p className="text-xs text-orange-600 mt-2">
                  ⚠️ 8x upscaling may take longer and produce larger files
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleUpscale}
                disabled={!selectedFile || loading}
                className="flex-1 bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  `🚀 Upscale ${scale}x`
                )}
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                🔄
              </button>
            </div>
          </div>

          {/* Right Panel - Preview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Messages */}
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                ❌ {error}
              </div>
            )}
            {success && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
                ✅ {success}
              </div>
            )}

            {/* Image Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Original Image */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  📷 Original Image
                </h3>
                <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Original"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-gray-400 text-6xl">🖼️</span>
                  )}
                </div>
                {selectedFile && (
                  <div className="mt-3 text-sm text-gray-500">
                    <p>📁 {selectedFile.name}</p>
                    <p>📊 {(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                )}
              </div>

              {/* Upscaled Image */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  ✨ Upscaled Image
                </h3>
                <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {loading ? (
                    <div className="text-center">
                      <div className="animate-pulse text-6xl">⚡</div>
                      <p className="mt-2 text-gray-500">Processing...</p>
                      <p className="text-xs text-gray-400">
                        This may take a while
                      </p>
                    </div>
                  ) : processedImageUrl ? (
                    <img
                      src={processedImageUrl}
                      alt="Upscaled"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-gray-400 text-6xl">🔍</span>
                  )}
                </div>
                {processedImageUrl && processingMeta && (
                  <div className="mt-3 space-y-2">
                    <div className="flex gap-2">
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                        {processingMeta.scale}x upscale
                      </span>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {processingMeta.mode} mode
                      </span>
                    </div>
                    <button
                      onClick={handleDownload}
                      className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                      ⬇️ Download Upscaled Image
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Tips */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                💡 Tips
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex items-start gap-2">
                  <span>📷</span>
                  <p>
                    Use <strong>Photo</strong> mode for real-world photographs
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span>👤</span>
                  <p>
                    Use <strong>Face</strong> mode for portraits and selfies
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span>🎨</span>
                  <p>
                    Use <strong>Anime</strong> mode for illustrations and
                    cartoons
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span>🏷️</span>
                  <p>
                    Use <strong>Logo</strong> mode for icons and simple graphics
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ImageUpscaler;
