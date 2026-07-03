import os

from flask import Blueprint, current_app, request, send_from_directory

from services.panorama_service import stitch_images
from utils.file_utils import allowed_file, clear_folder, create_unique_filename
from utils.response_utils import error_response, success_response


stitch_bp = Blueprint("stitch", __name__, url_prefix="/api")


@stitch_bp.get("/health")
def health():
    return success_response("Backend Panorama đang hoạt động.")


@stitch_bp.post("/stitch")
def stitch():
    files = [file for file in request.files.getlist("images") if file.filename]

    if not files:
        return error_response("Không tìm thấy ảnh trong request.")

    if len(files) < 2:
        return error_response(
            "Vui lòng upload ít nhất 2 ảnh để ghép Panorama."
        )

    if any(not allowed_file(file.filename) for file in files):
        return error_response(
            "Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPG, JPEG, PNG."
        )

    image_paths = []

    try:
        for index, file in enumerate(files, start=1):
            filename = create_unique_filename(file.filename, prefix=f"image_{index}")
            file_path = os.path.join(current_app.config["UPLOAD_FOLDER"], filename)
            file.save(file_path)
            image_paths.append(file_path)

        result = stitch_images(
            image_paths,
            current_app.config["RESULT_FOLDER"],
        )

        if not result["success"]:
            return error_response(result["message"])

        return success_response(
            result["message"],
            {
                "result_url": result["result_url"],
                "result_filename": result["result_filename"],
            },
        )
    except Exception:
        return error_response(
            "Có lỗi xảy ra trong quá trình xử lý ảnh.",
            status_code=500,
        )


@stitch_bp.get("/results/<path:filename>")
def get_result(filename):
    return send_from_directory(current_app.config["RESULT_FOLDER"], filename)


@stitch_bp.delete("/clear")
def clear_temporary_files():
    try:
        clear_folder(current_app.config["UPLOAD_FOLDER"])
        clear_folder(current_app.config["RESULT_FOLDER"])
        return success_response("Đã xóa dữ liệu tạm thời.")
    except OSError:
        return error_response(
            "Có lỗi xảy ra trong quá trình xử lý ảnh.",
            status_code=500,
        )
