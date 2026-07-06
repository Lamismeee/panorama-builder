function LoadingOverlay({ isLoading }) {
  if (!isLoading) return null;

  return (
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="loading-card glass-card">
        <div className="spinner" aria-hidden="true" />
        <h2>Đang xử lý ảnh...</h2>
        <p>Vui lòng chờ trong giây lát.</p>
      </div>
    </div>
  );
}


export default LoadingOverlay;
