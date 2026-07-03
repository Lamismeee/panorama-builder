import { useRef, useState } from "react";


function UploadBox({ onFilesSelected }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFileDialog = () => inputRef.current?.click();

  const handleInputChange = (event) => {
    onFilesSelected(event.target.files);
    event.target.value = "";
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setIsDragging(true);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    onFilesSelected(event.dataTransfer.files);
  };

  return (
    <section className="upload-card glass-card">
      <div className="section-heading">
        <span className="section-index">01</span>
        <div>
          <h2>Upload ảnh đầu vào</h2>
          <p>Chọn các khung hình liên tiếp của cùng một cảnh.</p>
        </div>
      </div>

      <div
        className={`upload-box${isDragging ? " is-dragging" : ""}`}
        onClick={openFileDialog}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") openFileDialog();
        }}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        role="button"
        tabIndex="0"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg"
          multiple
          onChange={handleInputChange}
          hidden
        />
        <span className="upload-icon" aria-hidden="true">
          ↑
        </span>
        <h3>Kéo thả ảnh vào đây</h3>
        <p>Hoặc bấm để chọn ảnh từ máy tính</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={(event) => {
            event.stopPropagation();
            openFileDialog();
          }}
        >
          Chọn ảnh
        </button>
        <small>
          Hỗ trợ JPG, JPEG, PNG. Cần ít nhất 2 ảnh có vùng chồng lấp.
        </small>
      </div>
    </section>
  );
}


export default UploadBox;
