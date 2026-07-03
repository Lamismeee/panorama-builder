# Tài liệu dự án Panorama Builder

## 1. Tổng quan

Panorama Builder là ứng dụng một trang cho phép người dùng chọn từ hai ảnh trở lên có vùng chồng lấp và ghép chúng thành một ảnh toàn cảnh. Backend dùng Flask và OpenCV; frontend dùng React, Vite, Axios và CSS thuần. Dự án không dùng database: ảnh đầu vào chỉ được lưu tạm trong `backend/uploads`, ảnh kết quả nằm trong `backend/results`.

## 2. Cấu trúc

```text
panorama_project/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── uploads/.gitkeep
│   ├── results/.gitkeep
│   ├── routes/
│   │   ├── __init__.py
│   │   └── stitch_routes.py
│   ├── services/
│   │   ├── __init__.py
│   │   └── panorama_service.py
│   └── utils/
│       ├── __init__.py
│       ├── file_utils.py
│       └── response_utils.py
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── services/api.js
│       ├── components/*.jsx
│       └── styles/main.css
└── TAI_LIEU_DU_AN.md
```

## 3. Yêu cầu môi trường

- Windows 10/11 và Visual Studio Code.
- Python 3.10 trở lên; lệnh `python --version` phải chạy được.
- Node.js 20 LTS trở lên và npm; kiểm tra bằng `node --version` và `npm --version`.
- Hai cổng local còn trống: backend `5000`, frontend `5173`.

## 4. Cách chạy

Mở hai terminal tại thư mục `panorama_project`.

### Terminal 1 — backend

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
python app.py
```

Backend chạy tại `http://localhost:5000`. Kiểm tra bằng trình duyệt: `http://localhost:5000/api/health`.

Nếu PowerShell chặn script kích hoạt môi trường ảo, chạy lệnh sau trong đúng terminal hiện tại rồi kích hoạt lại:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### Terminal 2 — frontend

```powershell
cd frontend
npm install
npm run dev
```

Mở `http://localhost:5173`. Backend cần tiếp tục chạy trong terminal thứ nhất.

### Build frontend để kiểm tra bản production

```powershell
cd frontend
npm run build
npm run preview
```

`npm run build` sinh thư mục `dist` tự động. Thư mục này không cần có trong mã nguồn.

## 5. Cách sử dụng

1. Bấm **Chọn ảnh** hoặc kéo thả ít nhất hai ảnh JPG/JPEG/PNG vào vùng upload.
2. Kiểm tra thumbnail, tên và dung lượng ảnh; bấm dấu `×` nếu muốn bỏ một ảnh.
3. Bấm **Bắt đầu ghép Panorama**.
4. Chờ backend tải, phân tích đặc trưng và ghép ảnh.
5. Khi thành công, xem ảnh ở thẻ kết quả và bấm **Tải ảnh Panorama**.
6. Bấm **Ghép ảnh khác** hoặc **Xóa ảnh đã chọn** để xóa file tạm và bắt đầu lại.

Ảnh nên được chụp cùng một cảnh, theo thứ tự liên tiếp, cùng độ phơi sáng tương đối và có khoảng 30–50% vùng chồng lấp. Ảnh quá mờ, quá tối, ít chi tiết hoặc thuộc các cảnh khác nhau thường không đủ đặc trưng để ghép.

## 6. API backend

| Method | URL | Chức năng |
|---|---|---|
| GET | `/api/health` | Kiểm tra backend đang hoạt động |
| POST | `/api/stitch` | Nhận nhiều file ở field `images`, ghép và trả URL kết quả |
| GET | `/api/results/<filename>` | Trả file Panorama đã tạo |
| DELETE | `/api/clear` | Xóa file trong `uploads` và `results`, giữ `.gitkeep` |

Response thành công có cấu trúc `success`, `message` và có thể có `data`. Response lỗi có `success: false` và thông báo tiếng Việt; traceback không được gửi về frontend.

### Test bằng Postman

Tạo request `POST http://localhost:5000/api/stitch`, chọn **Body → form-data**, thêm nhiều dòng cùng key `images`, đổi type mỗi dòng sang **File**, rồi chọn ít nhất hai ảnh. Response thành công chứa `data.result_url`; ghép nó sau `http://localhost:5000` để xem ảnh.

Test hai API còn lại:

```text
GET    http://localhost:5000/api/results/<filename>
DELETE http://localhost:5000/api/clear
```

## 7. Nghiệp vụ và luồng xử lý

```text
Chọn/kéo thả ảnh
→ frontend lọc định dạng và loại file trùng
→ tạo URL tạm để preview
→ gửi multipart/form-data với key images
→ backend kiểm tra số lượng và phần mở rộng
→ đổi tên bằng UUID rồi lưu vào uploads
→ OpenCV đọc và thu nhỏ ảnh quá rộng
→ Stitcher tìm đặc trưng, ghép cặp và biến đổi ảnh
→ lưu JPEG kết quả vào results
→ trả result_url
→ frontend hiển thị và cung cấp liên kết tải ảnh
```

Không có tài khoản, lịch sử hay bản ghi lâu dài. Lệnh xóa dữ liệu tạm tác động trực tiếp lên hai thư mục file và không xóa `.gitkeep`.

## 8. Thuật toán ghép Panorama

### 8.1. Chuẩn hóa kích thước

`resize_if_large` lấy chiều cao và chiều rộng ảnh. Nếu chiều rộng lớn hơn 1200 px, hệ số tỷ lệ là `1200 / width`; chiều cao mới bằng `height × scale`. Cách này giữ nguyên tỷ lệ khung hình, giảm RAM và thời gian tìm đặc trưng. Phép nội suy `INTER_AREA` phù hợp khi thu nhỏ.

### 8.2. Pipeline Stitcher của OpenCV

`cv2.Stitcher_create(cv2.Stitcher_PANORAMA)` thực hiện một pipeline mức cao:

1. Phát hiện các điểm đặc trưng có thể nhận dạng trong từng ảnh.
2. So khớp đặc trưng giữa các cặp ảnh để tìm vùng chồng lấp.
3. Ước lượng camera và phép biến đổi hình học giữa các ảnh.
4. Hiệu chỉnh tham số để giảm sai lệch tích lũy.
5. Warp các ảnh vào cùng một hệ tọa độ Panorama.
6. Cân bằng đường nối và hòa trộn vùng giao nhau.

Khi OpenCV trả trạng thái khác `Stitcher_OK`, hệ thống không sinh ảnh giả mà trả lỗi: ảnh có thể không cùng cảnh, thiếu vùng chồng lấp hoặc không đủ chi tiết để so khớp.

### 8.3. Tên file và an toàn đường dẫn

Tên upload được làm sạch bằng `secure_filename`, chỉ lấy phần mở rộng đã cho phép, rồi thay phần tên bằng UUID ngẫu nhiên. Tên kết quả cũng dùng UUID. Cách này tránh trùng tên và hạn chế ký tự đường dẫn nguy hiểm. `send_from_directory` phục vụ file trong đúng thư mục kết quả.

## 9. Giải thích backend theo hàm

### `backend/app.py`

- `create_app()`: dùng mẫu application factory để tạo Flask app, bật CORS, bảo đảm hai thư mục file tồn tại, ghi đường dẫn vào cấu hình và đăng ký Blueprint. Biến `app` cho phép chạy trực tiếp bằng `python app.py`.

### `backend/routes/stitch_routes.py`

- `health()`: trả trạng thái sống của backend.
- `stitch()`: lấy danh sách `images`, bỏ phần tử không có tên, kiểm tra tối thiểu hai file và phần mở rộng, tạo tên duy nhất, lưu file, gọi service ghép ảnh và chuyển kết quả thành response JSON thống nhất. Lỗi ngoài dự kiến được che bằng message chung và HTTP 500.
- `get_result(filename)`: dùng `send_from_directory` để trả ảnh trong `RESULT_FOLDER`.
- `clear_temporary_files()`: gọi `clear_folder` cho cả upload và kết quả; lỗi hệ thống file được trả dưới dạng JSON, không lộ traceback.

### `backend/services/panorama_service.py`

- `resize_if_large(image, max_width=1200)`: thu nhỏ ảnh vượt ngưỡng và giữ tỷ lệ; ảnh nhỏ hơn ngưỡng được giữ nguyên.
- `stitch_images(image_paths, results_folder)`: đọc từng ảnh bằng `cv2.imread`, kiểm tra ảnh hỏng, resize, gọi Stitcher, kiểm tra mã trạng thái, ghi JPEG kết quả và trả metadata. Hàm bắt `cv2.error` để không đẩy chi tiết nội bộ ra client.

### `backend/utils/file_utils.py`

- `ensure_folder(folder_path)`: tạo thư mục và không báo lỗi nếu đã tồn tại.
- `allowed_file(filename)`: kiểm tra phần mở rộng cuối tên file thuộc `jpg`, `jpeg`, `png` theo cách không phân biệt hoa thường.
- `create_unique_filename(original_filename, prefix="file")`: làm sạch tên, lấy phần mở rộng và ghép prefix với UUID.
- `clear_folder(folder_path)`: duyệt file thường trong thư mục, xóa tất cả trừ `.gitkeep`; không xóa thư mục con.

### `backend/utils/response_utils.py`

- `success_response(message, data=None, status_code=200)`: tạo JSON thành công đồng nhất và chỉ thêm `data` khi có giá trị.
- `error_response(message, status_code=400, data=None)`: tạo JSON lỗi đồng nhất, mặc định HTTP 400.

## 10. Giải thích frontend theo component và hàm

### Điểm khởi động và API

- `main.jsx`: tạo React root, bật `StrictMode`, render `App` và nạp CSS toàn cục.
- `stitchImages(files)`: tạo `FormData`, thêm mỗi file bằng cùng key `images`, POST tới backend và trả payload JSON.
- `clearTempFiles()`: gọi DELETE `/api/clear`.
- `buildImageUrl(path)`: nối đường dẫn tương đối backend với `http://localhost:5000`.

### `App.jsx`

- `App()`: component gốc, giữ năm state `files`, `isLoading`, `resultUrl`, `errorMessage`, `isGuideOpen` và kết nối toàn bộ UI.
- `handleFilesSelected(newFiles)`: chuyển `FileList` thành mảng, lọc MIME JPEG/PNG, thông báo file sai định dạng, gộp vào danh sách và loại trùng theo tên + dung lượng + thời điểm sửa.
- `handleRemoveFile(index)`: xóa đúng ảnh theo vị trí, đồng thời bỏ kết quả và lỗi cũ.
- `handleProcess()`: chặn danh sách dưới hai ảnh, bật loading, gọi API, chuyển URL kết quả thành URL đầy đủ và luôn tắt loading trong `finally`; ưu tiên message lỗi từ backend.
- `handleClear()`: xóa state trên trình duyệt rồi yêu cầu backend xóa file tạm; nếu server không xóa được thì hiển thị lỗi.
- `handleReset()`: tái sử dụng `handleClear` và cuộn mượt về đầu trang.

### Các component giao diện

- `Header`: hiển thị thương hiệu và gọi `onOpenGuide` khi bấm hướng dẫn.
- `HeroCard`: trình bày mục tiêu và ba đặc điểm chính.
- `UploadBox`: quản lý input file ẩn và trạng thái kéo thả. `openFileDialog`, `handleInputChange`, `handleDragOver`, `handleDrop` lần lượt mở hộp chọn, chuyển file lên App, cho phép thả và nhận file thả.
- `ImagePreviewGrid`: hiển thị empty state hoặc ánh xạ file thành các `ImagePreviewCard`.
- `ImagePreviewCard`: dùng effect tạo object URL cho thumbnail và thu hồi URL khi file đổi hoặc component bị tháo, tránh rò rỉ bộ nhớ; tính dung lượng MB và gọi `onRemove(index)`.
- `ProcessPanel`: quyết định nội dung hướng dẫn, trạng thái disabled và nhãn loading dựa trên props.
- `ResultCard`: hiển thị placeholder hoặc ảnh kết quả, liên kết download và nút reset.
- `ErrorCard`: vùng cảnh báo truy cập được qua `role="alert"`, hiển thị message và nút đóng.
- `GuideModal`: effect lắng nghe phím Escape và khóa cuộn body; đóng khi bấm nền, nhưng chặn sự kiện tại card để thao tác bên trong không đóng nhầm.
- `LoadingOverlay`: chỉ render khi loading, cung cấp spinner CSS và các bước trạng thái.

### CSS

`main.css` định nghĩa token màu, nền gradient và blob, lớp kính bằng nền trong suốt + border + blur, layout hai cột, grid preview ba/hai/một cột theo desktop/tablet/mobile, trạng thái focus/disabled và overlay. Media query `prefers-reduced-motion` giảm animation cho người dùng nhạy cảm với chuyển động.

## 11. Xử lý lỗi chính

| Tình huống | Kết quả |
|---|---|
| Không có file | HTTP 400, “Không tìm thấy ảnh trong request.” |
| Dưới hai ảnh | HTTP 400, yêu cầu upload ít nhất hai ảnh |
| Sai phần mở rộng | HTTP 400, chỉ hỗ trợ JPG/JPEG/PNG |
| File mang đuôi ảnh nhưng nội dung hỏng | HTTP 400, không thể đọc ảnh đầu vào |
| Không đủ vùng chồng lấp | HTTP 400, không tạo Panorama |
| Lỗi OpenCV hoặc ghi file | Message chung, không lộ traceback |
| Frontend không kết nối được backend | ErrorCard thông báo lỗi kết nối/xóa dữ liệu |

## 12. Lưu ý vận hành

- Đây là ứng dụng local, không có cơ chế đăng nhập hay phân quyền.
- CORS đang mở để frontend cổng 5173 gọi backend cổng 5000.
- File tạm không tự hết hạn; dùng nút xóa hoặc gọi `DELETE /api/clear`.
- Chế độ `debug=True` chỉ dành cho phát triển local, không dùng nguyên trạng khi public Internet.
- Font web có fallback sang font hệ thống, nên giao diện vẫn hiển thị tiếng Việt nếu không có Internet.
