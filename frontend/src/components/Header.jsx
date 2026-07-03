function Header({ onOpenGuide }) {
  return (
    <header className="glass-header">
      <div className="brand-mark" aria-hidden="true">
        P
      </div>
      <div className="brand-copy">
        <strong>Panorama Builder</strong>
        <span>Ghép ảnh toàn cảnh</span>
      </div>
      <button className="btn btn-secondary header-button" onClick={onOpenGuide}>
        Hướng dẫn
      </button>
    </header>
  );
}


export default Header;
