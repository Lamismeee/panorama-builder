import os
import uuid

import cv2


def resize_if_large(image, max_width=1200):
    """Thu nhỏ ảnh quá rộng và giữ nguyên tỷ lệ khung hình."""
    height, width = image.shape[:2]

    if width <= max_width:
        return image

    scale = max_width / width
    new_height = max(1, int(height * scale))

    return cv2.resize(
        image,
        (max_width, new_height),
        interpolation=cv2.INTER_AREA,
    )


def stitch_images(image_paths, results_folder):
    """Đọc, chuẩn hóa, ghép và lưu một tập ảnh thành Panorama."""
    images = []

    for path in image_paths:
        image = cv2.imread(path)

        if image is None:
            return {
                "success": False,
                "message": "Không thể đọc một hoặc nhiều ảnh đầu vào.",
            }

        images.append(resize_if_large(image))

    if len(images) < 2:
        return {
            "success": False,
            "message": "Vui lòng upload ít nhất 2 ảnh để ghép Panorama.",
        }

    try:
        stitcher = cv2.Stitcher_create(cv2.Stitcher_PANORAMA)
        status, panorama = stitcher.stitch(images)

        if status != cv2.Stitcher_OK or panorama is None:
            return {
                "success": False,
                "message": (
                    "Không thể ghép ảnh. Các ảnh không có đủ vùng chồng lấp "
                    "hoặc không cùng một cảnh."
                ),
            }

        result_filename = f"panorama_{uuid.uuid4().hex}.jpg"
        result_path = os.path.join(results_folder, result_filename)

        if not cv2.imwrite(result_path, panorama):
            return {
                "success": False,
                "message": "Có lỗi xảy ra trong quá trình xử lý ảnh.",
            }

        return {
            "success": True,
            "message": "Ghép ảnh Panorama thành công.",
            "result_filename": result_filename,
            "result_path": result_path,
            "result_url": f"/api/results/{result_filename}",
        }
    except cv2.error:
        return {
            "success": False,
            "message": "Có lỗi xảy ra trong quá trình xử lý ảnh.",
        }
