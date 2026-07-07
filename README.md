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

