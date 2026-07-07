import { useState } from "react";

import ErrorCard from "./components/ErrorCard";
import GuideModal from "./components/GuideModal";
import Header from "./components/Header";
import HeroCard from "./components/HeroCard";
import ImagePreviewGrid from "./components/ImagePreviewGrid";
import LoadingOverlay from "./components/LoadingOverlay";
import ProcessPanel from "./components/ProcessPanel";
import ResultCard from "./components/ResultCard";
import UploadBox from "./components/UploadBox";
import {
  buildImageUrl,
  clearTempFiles,
  stitchImages,
} from "./services/api";


const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png"]);


function App() {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resultFilename, setResultFilename] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const handleFilesSelected = (newFiles) => {
    const selectedFiles = Array.from(newFiles);
    const validFiles = selectedFiles.filter((file) =>
      ALLOWED_IMAGE_TYPES.has(file.type),
    );

    if (validFiles.length !== selectedFiles.length) {
      setErrorMessage(
        "Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPG, JPEG, PNG.",
      );
    } else {
      setErrorMessage("");
    }

    setFiles((currentFiles) => {
      const mergedFiles = [...currentFiles];

      validFiles.forEach((file) => {
        const isDuplicate = mergedFiles.some(
          (existingFile) =>
            existingFile.name === file.name &&
            existingFile.size === file.size &&
            existingFile.lastModified === file.lastModified,
        );

        if (!isDuplicate) {
          mergedFiles.push(file);
        }
      });

      return mergedFiles;
    });

    setResultUrl("");
    setResultFilename("");
  };

  const handleRemoveFile = (index) => {
    setFiles((currentFiles) =>
      currentFiles.filter((_, fileIndex) => fileIndex !== index),
    );
    setResultUrl("");
    setResultFilename("");
    setErrorMessage("");
  };

  const handleProcess = async () => {
    if (files.length < 2) {
      setErrorMessage("Vui lòng chọn ít nhất 2 ảnh để bắt đầu.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setResultUrl("");
    setResultFilename("");

    try {
      const response = await stitchImages(files);

      if (!response.success) {
        throw new Error(response.message);
      }

      setResultUrl(buildImageUrl(response.data.result_url));
      setResultFilename(response.data.result_filename || "");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Có lỗi xảy ra khi kết nối tới máy chủ.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = async () => {
    setFiles([]);
    setResultUrl("");
    setResultFilename("");
    setErrorMessage("");

    try {
      await clearTempFiles();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Không thể xóa dữ liệu tạm thời trên máy chủ.",
      );
    }
  };

  const handleReset = async () => {
    await handleClear();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <div className="ambient-blob blob-one" aria-hidden="true" />
      <div className="ambient-blob blob-two" aria-hidden="true" />
      <div className="ambient-blob blob-three" aria-hidden="true" />

      <Header onOpenGuide={() => setIsGuideOpen(true)} />

      <main className="main-content">
        <HeroCard />

        <section className="workspace-grid" aria-label="Khu vực ghép ảnh">
          <div className="workspace-column">
            <UploadBox onFilesSelected={handleFilesSelected} />
            <ImagePreviewGrid files={files} onRemove={handleRemoveFile} />
            <ProcessPanel
              canProcess={files.length >= 2}
              isLoading={isLoading}
              onProcess={handleProcess}
              onClear={handleClear}
            />
          </div>

          <aside className="result-column">
            {errorMessage && (
              <ErrorCard
                message={errorMessage}
                onClose={() => setErrorMessage("")}
              />
            )}
            <ResultCard
              resultFilename={resultFilename}
              resultUrl={resultUrl}
              onReset={handleReset}
            />
          </aside>
        </section>
      </main>

      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
      <LoadingOverlay isLoading={isLoading} />
    </div>
  );
}


export default App;
