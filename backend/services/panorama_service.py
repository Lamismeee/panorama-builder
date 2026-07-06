import math
import os
import uuid

import cv2


def resize_if_large(image, max_width=2000):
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


def _largest_axis_aligned_rect(width, height, angle_rad):
    """Kích thước hình chữ nhật thẳng trục lớn nhất nội tiếp trong 1 hình chữ nhật bị xoay."""
    if width <= 0 or height <= 0:
        return 0, 0

    width_is_longer = width >= height
    side_long, side_short = (width, height) if width_is_longer else (height, width)
    sin_a, cos_a = abs(math.sin(angle_rad)), abs(math.cos(angle_rad))

    if side_short <= 2.0 * sin_a * cos_a * side_long or abs(sin_a - cos_a) < 1e-10:
        x = 0.5 * side_short
        if width_is_longer:
            return x / sin_a, x / cos_a
        return x / cos_a, x / sin_a

    cos_2a = cos_a * cos_a - sin_a * sin_a

    return (
        (width * cos_a - height * sin_a) / cos_2a,
        (height * cos_a - width * sin_a) / cos_2a,
    )


def _trim_remaining_black_edges(thresh, top, bottom, left, right, max_shrink_ratio=0.4):
    """Gọt thêm từng cạnh nếu còn sót viền đen, giới hạn tỉ lệ co để không sập về 0."""
    min_height = int((bottom - top) * (1 - max_shrink_ratio))
    min_width = int((right - left) * (1 - max_shrink_ratio))

    for _ in range(4):
        changed = False

        while top < bottom - min_height and cv2.countNonZero(
            thresh[top, left:right],
        ) < (right - left):
            top += 1
            changed = True

        while bottom > top + min_height and cv2.countNonZero(
            thresh[bottom - 1, left:right],
        ) < (right - left):
            bottom -= 1
            changed = True

        while left < right - min_width and cv2.countNonZero(
            thresh[top:bottom, left],
        ) < (bottom - top):
            left += 1
            changed = True

        while right > left + min_width and cv2.countNonZero(
            thresh[top:bottom, right - 1],
        ) < (bottom - top):
            right -= 1
            changed = True

        if not changed:
            break

    return top, bottom, left, right


def crop_black_borders(image):
    """Cắt bỏ viền đen (kể cả do ảnh bị nghiêng) chỉ giữ vùng chữ nhật hợp lệ lớn nhất."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(gray, 1, 255, cv2.THRESH_BINARY)

    contours, _ = cv2.findContours(
        thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE,
    )

    if not contours:
        return image

    largest_contour = max(contours, key=cv2.contourArea)
    (center_x, center_y), (rect_w, rect_h), angle = cv2.minAreaRect(largest_contour)

    if rect_w == 0 or rect_h == 0:
        return image

    image_height, image_width = image.shape[:2]
    inner_w, inner_h = _largest_axis_aligned_rect(rect_w, rect_h, math.radians(angle))
    inner_w = min(inner_w, image_width)
    inner_h = min(inner_h, image_height)

    left = max(0, int(center_x - inner_w / 2))
    top = max(0, int(center_y - inner_h / 2))
    right = min(image_width, int(center_x + inner_w / 2))
    bottom = min(image_height, int(center_y + inner_h / 2))

    if right <= left or bottom <= top:
        return image

    top, bottom, left, right = _trim_remaining_black_edges(thresh, top, bottom, left, right)

    if bottom <= top or right <= left:
        return image

    return image[top:bottom, left:right]


def ensure_landscape(image, max_width=2560):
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
            images, cv2.Stitcher_SCANS, confidence_thresh=0.5,
        )

        if status != cv2.Stitcher_OK or panorama is None:
            status, panorama = _attempt_stitch(
                images, cv2.Stitcher_PANORAMA, confidence_thresh=0.5,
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
