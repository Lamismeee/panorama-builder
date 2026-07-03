function ResultCard({ resultUrl, onReset }) {
  return (
    <section className={`result-card glass-card${resultUrl ? " has-result" : ""}`}>
      <div className="result-heading">
        <div>
          <span className="section-index">04</span>
          <h2>Kết quả Panorama</h2>
        </div>
        {resultUrl && <span className="success-badge">Hoàn thành</span>}
      </div>

      {resultUrl ? (
        <>
          <div className="result-image-wrap">
            <img src={resultUrl} alt="Ảnh Panorama đã ghép" />
          </div>
          <p className="result-success">Ghép ảnh thành công.</p>
          <div className="result-actions">
            <a
              className="btn btn-primary"
              href={resultUrl}
              download="panorama.jpg"
            >
              Tải ảnh Panorama
            </a>
            <button className="btn btn-secondary" type="button" onClick={onReset}>
              Ghép ảnh khác
            </button>
          </div>
        </>
      ) : (
        <div className="result-placeholder">
          <span className="panorama-symbol" aria-hidden="true">
            ◫
          </span>
          <p>
            Ảnh Panorama sẽ hiển thị tại đây sau khi xử lý thành công.
          </p>
        </div>
      )}
    </section>
  );
}


export default ResultCard;
