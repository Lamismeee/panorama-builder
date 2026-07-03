function ProcessPanel({ canProcess, isLoading, onProcess, onClear }) {
  return (
    <section className="process-panel glass-card">
      <div>
        <span className="section-index">03</span>
        <h2>Sẵn sàng tạo toàn cảnh?</h2>
        <p>
          {canProcess
            ? "Ảnh đã sẵn sàng. Bạn có thể bắt đầu xử lý."
            : "Vui lòng chọn ít nhất 2 ảnh để bắt đầu."}
        </p>
      </div>
      <div className="process-actions">
        <button
          className="btn btn-primary"
          type="button"
          disabled={!canProcess || isLoading}
          onClick={onProcess}
        >
          {isLoading ? "Đang xử lý ảnh..." : "Bắt đầu ghép Panorama"}
        </button>
        <button
          className="btn btn-secondary"
          type="button"
          disabled={isLoading}
          onClick={onClear}
        >
          Xóa ảnh đã chọn
        </button>
      </div>
    </section>
  );
}


export default ProcessPanel;
