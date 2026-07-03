function ErrorCard({ message, onClose }) {
  return (
    <section className="error-card" role="alert">
      <div className="error-icon" aria-hidden="true">
        !
      </div>
      <div>
        <h2>Không thể ghép ảnh</h2>
        <p>{message}</p>
      </div>
      <button className="btn btn-error" type="button" onClick={onClose}>
        Đóng
      </button>
    </section>
  );
}


export default ErrorCard;
