import ImagePreviewCard from "./ImagePreviewCard";


function ImagePreviewGrid({ files, onRemove }) {
  return (
    <section className="preview-section glass-card">
      <div className="section-heading preview-heading">
        <span className="section-index">02</span>
        <div>
          <h2>Ảnh đã chọn</h2>
          <p>{files.length} ảnh trong danh sách</p>
        </div>
      </div>

      {files.length === 0 ? (
        <div className="empty-state">
          <span aria-hidden="true">◇</span>
          <p>Chưa có ảnh nào được chọn.</p>
        </div>
      ) : (
        <div className="preview-grid">
          {files.map((file, index) => (
            <ImagePreviewCard
              key={`${file.name}-${file.size}-${file.lastModified}`}
              file={file}
              index={index}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </section>
  );
}


export default ImagePreviewGrid;
