import { useEffect, useState } from "react";


function ImagePreviewCard({ file, index, onRemove }) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const sizeInMb = (file.size / (1024 * 1024)).toFixed(2);

  return (
    <article className="preview-card">
      {previewUrl && <img src={previewUrl} alt={`Ảnh ${index + 1}`} />}
      <span className="image-badge">Ảnh {index + 1}</span>
      <button
        className="remove-button"
        type="button"
        onClick={() => onRemove(index)}
        aria-label={`Xóa ảnh ${index + 1}`}
      >
        ×
      </button>
      <div className="preview-meta">
        <strong title={file.name}>{file.name}</strong>
        <span>{sizeInMb} MB</span>
      </div>
    </article>
  );
}


export default ImagePreviewCard;
