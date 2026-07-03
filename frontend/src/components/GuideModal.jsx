import { useEffect } from "react";


function GuideModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.classList.add("modal-open");

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.classList.remove("modal-open");
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="guide-modal" role="presentation" onMouseDown={onClose}>
      <section
        className="modal-card glass-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">Để có kết quả tốt nhất</p>
            <h2 id="guide-title">Hướng dẫn chọn ảnh</h2>
          </div>
          <button
            className="remove-button modal-close"
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
          >
            ×
          </button>
        </div>
        <ol className="guide-list">
          <li>Chọn ít nhất 2 ảnh.</li>
          <li>Các ảnh nên chụp cùng một cảnh.</li>
          <li>Mỗi ảnh nên có vùng chồng lấp với ảnh kế bên.</li>
          <li>Không nên chọn ảnh quá mờ hoặc quá tối.</li>
          <li>Không nên chọn các ảnh hoàn toàn khác nhau.</li>
        </ol>
        <button className="btn btn-primary modal-confirm" type="button" onClick={onClose}>
          Đã hiểu
        </button>
      </section>
    </div>
  );
}


export default GuideModal;
