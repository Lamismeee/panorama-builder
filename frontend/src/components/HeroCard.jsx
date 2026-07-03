function HeroCard() {
  return (
    <section className="hero-card glass-card">
      <p className="eyebrow">Không gian rộng hơn trong một khung hình</p>
      <h1>Ghép ảnh Panorama tự động</h1>
      <p className="hero-description">
        Tải lên từ 2 ảnh trở lên có vùng chồng lấp, hệ thống sẽ xử lý và
        tạo ra một ảnh Panorama hoàn chỉnh.
      </p>
      <div className="badge-row" aria-label="Tính năng chính">
        <span className="feature-badge">Upload từ 2 ảnh</span>
        <span className="feature-badge">Tự động xử lý</span>
        <span className="feature-badge">Xuất ảnh Panorama</span>
      </div>
    </section>
  );
}


export default HeroCard;
