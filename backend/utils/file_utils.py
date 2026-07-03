import os
import uuid

from werkzeug.utils import secure_filename


ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png"}


def ensure_folder(folder_path):
    os.makedirs(folder_path, exist_ok=True)


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


def create_unique_filename(original_filename, prefix="file"):
    safe_name = secure_filename(original_filename)

    if "." not in safe_name:
        return f"{prefix}_{uuid.uuid4().hex}"

    extension = safe_name.rsplit(".", 1)[1].lower()
    unique_id = uuid.uuid4().hex

    return f"{prefix}_{unique_id}.{extension}"


def clear_folder(folder_path):
    ensure_folder(folder_path)

    for filename in os.listdir(folder_path):
        if filename == ".gitkeep":
            continue

        file_path = os.path.join(folder_path, filename)

        if os.path.isfile(file_path):
            os.remove(file_path)
