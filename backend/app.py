import os

from flask import Flask
from flask_cors import CORS

from routes.stitch_routes import stitch_bp
from utils.file_utils import ensure_folder


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
RESULT_FOLDER = os.path.join(BASE_DIR, "results")


def create_app():
    """Khởi tạo và cấu hình ứng dụng Flask."""
    app = Flask(__name__, static_folder=None)
    CORS(app)

    ensure_folder(UPLOAD_FOLDER)
    ensure_folder(RESULT_FOLDER)

    app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
    app.config["RESULT_FOLDER"] = RESULT_FOLDER

    app.register_blueprint(stitch_bp)

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True, port=5000)
