import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000";

type ImageType = "auto" | "logo" | "photo";

const BackgroundRemover = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [processedImageUrl, setProcessedImageUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imageType, setImageType] = useState<ImageType>("auto");
  const [user, setUser] = useState(() => {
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
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setProcessedImageUrl("");
      setError("");
    }
  };

  const handleRemoveBackground = async () => {
    if (!selectedFile) {
      setError("Please select an image first");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const apiKey = localStorage.getItem("api_key");
      if (!apiKey) {
        setError("API key not found. Please login again.");
        setTimeout(() => navigate("/login"), 2000);
        return;
      }

      // Tambahkan type sebagai query parameter
      const response = await axios.post(
        `${API_URL}/api/v1/images/remove-bg?type=${imageType}`,
        formData,
        {
          headers: {
            "X-API-KEY": apiKey,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (response.data.status === "success" && response.data.data) {
        // Download the processed image
        const downloadUrl = `${API_URL}${response.data.data.result_url}`;
        const imageResponse = await axios.get(downloadUrl, {
          headers: {
            "X-API-KEY": apiKey,
          },
          responseType: "blob",
        });

        const imageBlob = new Blob([imageResponse.data], { type: "image/png" });
        const imageUrl = URL.createObjectURL(imageBlob);
        setProcessedImageUrl(imageUrl);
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
          "Invalid request.  Please check your image.";
        setError(errorMsg);
      } else if (err.response?.status === 429) {
        setError("Monthly quota exceeded. Please upgrade to premium.");
      } else {
        const errorMsg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to process image. Please try again. ";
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
      link.download = "background-removed.png";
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
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-800">
              🎨 Background Remover
            </h1>
            <span className="text-sm text-gray-500 bg-teal-100 px-2 py-1 rounded">
              AI-Powered
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/upscaler"
              className="text-teal-600 hover:text-teal-800 font-medium">
              🔍 Upscaler
            </Link>
            {user && (
              <span className="text-gray-600">
                Welcome,{" "}
                <span className="font-semibold">
                  {user.email || user.username}
                </span>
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

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-6xl mx-auto">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {/* Upload Section */}
          <div className="mb-8">
            <label className="block text-lg font-semibold text-gray-700 mb-4">
              Upload Image
            </label>

            {/* Image Type Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Image Type:
              </label>
              <div className="flex gap-4 flex-wrap">
                <label
                  className={`flex items-center px-4 py-2 rounded-lg border-2 cursor-pointer transition ${
                    imageType === "auto"
                      ? "border-teal-500 bg-teal-50 text-teal-700"
                      : "border-gray-300 hover:border-gray-400"
                  }`}>
                  <input
                    type="radio"
                    name="imageType"
                    value="auto"
                    checked={imageType === "auto"}
                    onChange={(e) => setImageType(e.target.value as ImageType)}
                    className="sr-only"
                  />
                  <span className="mr-2">🤖</span>
                  <div>
                    <div className="font-medium">Auto Detect</div>
                    <div className="text-xs text-gray-500">Let AI decide</div>
                  </div>
                </label>

                <label
                  className={`flex items-center px-4 py-2 rounded-lg border-2 cursor-pointer transition ${
                    imageType === "logo"
                      ? "border-purple-500 bg-purple-50 text-purple-700"
                      : "border-gray-300 hover:border-gray-400"
                  }`}>
                  <input
                    type="radio"
                    name="imageType"
                    value="logo"
                    checked={imageType === "logo"}
                    onChange={(e) => setImageType(e.target.value as ImageType)}
                    className="sr-only"
                  />
                  <span className="mr-2">🎨</span>
                  <div>
                    <div className="font-medium">Logo</div>
                    <div className="text-xs text-gray-500">
                      Icons, graphics, solid BG
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-center px-4 py-2 rounded-lg border-2 cursor-pointer transition ${
                    imageType === "photo"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-300 hover:border-gray-400"
                  }`}>
                  <input
                    type="radio"
                    name="imageType"
                    value="photo"
                    checked={imageType === "photo"}
                    onChange={(e) => setImageType(e.target.value as ImageType)}
                    className="sr-only"
                  />
                  <span className="mr-2">📷</span>
                  <div>
                    <div className="font-medium">Photo</div>
                    <div className="text-xs text-gray-500">
                      People, portraits, products
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex gap-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
              />
              <button
                onClick={handleRemoveBackground}
                disabled={!selectedFile || loading}
                className="bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-teal-700 focus:ring-4 focus:ring-teal-300 transition disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? "Processing..." : "Remove Background"}
              </button>
            </div>
          </div>

          {/* Image Preview Section */}
          <div className="grid md:grid-cols-2 gap-8">
            {/* Original Image */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Original Image
              </h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 min-h-[300px] flex items-center justify-center bg-gray-50">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Original"
                    className="max-w-full max-h-[400px] object-contain rounded"
                  />
                ) : (
                  <div className="text-center text-gray-400">
                    <svg
                      className="mx-auto h-12 w-12 mb-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-sm">No image selected</p>
                  </div>
                )}
              </div>
            </div>

            {/* Processed Image */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Processed Image
              </h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 min-h-[300px] flex items-center justify-center bg-gray-50 checkered-bg">
                {loading ? (
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Processing image...</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Mode: {imageType}
                    </p>
                  </div>
                ) : processedImageUrl ? (
                  <img
                    src={processedImageUrl}
                    alt="Processed"
                    className="max-w-full max-h-[400px] object-contain rounded"
                  />
                ) : (
                  <div className="text-center text-gray-400">
                    <svg
                      className="mx-auto h-12 w-12 mb-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    <p className="text-sm">Processed image will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {processedImageUrl && (
            <div className="mt-8 flex gap-4 justify-center">
              <button
                onClick={handleDownload}
                className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 focus:ring-4 focus:ring-green-300 transition">
                Download Image
              </button>
              <button
                onClick={handleReset}
                className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 focus:ring-4 focus:ring-gray-300 transition">
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-6xl mx-auto">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            How to use:
          </h3>
          <ul className="list-disc list-inside text-blue-800 space-y-1">
            <li>
              <strong>Auto Detect:</strong> Let AI automatically detect if it's
              a logo or photo
            </li>
            <li>
              <strong>Logo Mode:</strong> Best for logos, icons, graphics with
              solid color background
            </li>
            <li>
              <strong>Photo Mode:</strong> Best for photos of people, portraits,
              products
            </li>
            <li>Upload your image and click "Remove Background"</li>
            <li>Download the result when processing is complete</li>
          </ul>
        </div>

        {/* Tips */}
        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-6 max-w-6xl mx-auto">
          <h3 className="text-lg font-semibold text-yellow-900 mb-2">
            💡 Tips:
          </h3>
          <ul className="list-disc list-inside text-yellow-800 space-y-1">
            <li>
              For <strong>logos with white/solid background</strong> → Use{" "}
              <strong>Logo Mode</strong>
            </li>
            <li>
              For <strong>formal photos, portraits</strong> → Use{" "}
              <strong>Photo Mode</strong>
            </li>
            <li>If result has color fringe/outline → Try the other mode</li>
          </ul>
        </div>
      </div>

      {/* CSS for checkered background */}
      <style>{`
        .checkered-bg {
          background-image: 
            linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
            linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
            linear-gradient(-45deg, transparent 75%, #e0e0e0 75%);
          background-size: 20px 20px;
          background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
        }
      `}</style>
    </div>
  );
};

export default BackgroundRemover;
