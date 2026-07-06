import os
import uuid

import cv2
import numpy as np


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


def crop_black_borders(image):
    """Cắt bỏ viền đen cong do Stitcher warp ảnh, chỉ giữ vùng chữ nhật hợp lệ lớn nhất."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(gray, 1, 255, cv2.THRESH_BINARY)

    contours, _ = cv2.findContours(
        thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE,
    )

    if not contours:
        return image

    largest_contour = max(contours, key=cv2.contourArea)
    x, y, w, h = cv2.boundingRect(largest_contour)

    mask = np.zeros(thresh.shape, dtype=np.uint8)
    cv2.rectangle(mask, (x, y), (x + w, y + h), 255, -1)

    valid_region = mask.copy()
    remainder = cv2.subtract(valid_region, thresh)

    while cv2.countNonZero(remainder) > 0:
        valid_region = cv2.erode(valid_region, None)
        remainder = cv2.subtract(valid_region, thresh)

    contours, _ = cv2.findContours(
        valid_region, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE,
    )

    if not contours:
        return image

    x, y, w, h = cv2.boundingRect(max(contours, key=cv2.contourArea))

    return image[y : y + h, x : x + w]


def ensure_landscape(image, max_width=1920):
    """Đảm bảo ảnh kết quả luôn ở dạng ngang (width > height) và có kích thước hợp lý."""
    height, width = image.shape[:2]

    if height > width:
        image = cv2.rotate(image, cv2.ROTATE_90_CLOCKWISE)
        height, width = image.shape[:2]

    if width > max_width:
        scale = max_width / width
        new_height = max(1, int(height * scale))
        image = cv2.resize(
            image,
            (max_width, new_height),
            interpolation=cv2.INTER_AREA,
        )

    return image


def _attempt_stitch(images, mode, confidence_thresh):
    """Thử ghép ảnh với một chế độ và ngưỡng tin cậy cụ thể."""
    stitcher = cv2.Stitcher_create(mode)
    stitcher.setPanoConfidenceThresh(confidence_thresh)

    return stitcher.stitch(images)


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
        status, panorama = _attempt_stitch(
            images, cv2.Stitcher_PANORAMA, confidence_thresh=0.5,
        )

        if status != cv2.Stitcher_OK or panorama is None:
            status, panorama = _attempt_stitch(
                images, cv2.Stitcher_SCANS, confidence_thresh=0.5,
            )

        if status != cv2.Stitcher_OK or panorama is None:
            return {
                "success": False,
                "message": (
                    "Không thể ghép ảnh. Các ảnh không có đủ vùng chồng lấp "
                    "hoặc không cùng một cảnh."
                ),
            }

        panorama = crop_black_borders(panorama)
        panorama = ensure_landscape(panorama)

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
