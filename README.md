# 🏢 Smart Enterprise 3D — Hệ thống Quản trị Doanh nghiệp Thông minh tích hợp AI

Mô hình **Bản sao số 3D (3D Digital Twin)** tương tác thời gian thực cho **Hệ thống Quản trị Doanh nghiệp Thông minh tích hợp Trí tuệ Nhân tạo (AI)**, xây dựng bằng **Three.js + Vite + Node.js**.

- **Giám đốc & Admin**: Hoàng Đức Anh
- **Phó Giám đốc**: Bùi Xuân Diệu
- **Slide báo cáo**: `Smart_Enterprise_AI_Presentation.pptx`

## ✨ Tính năng nổi bật

1. **Kiến trúc Tòa nhà Kính 3 Tầng Cắt lớp 3D & Thành phố Ven sông**:
   - **Tầng 3 (Ban Giám đốc)**: Phòng Giám đốc Hoàng Đức Anh, Phòng Phó Giám đốc Bùi Xuân Diệu, Phòng Họp AI Hologram & Sân thượng (vườn xanh, pin mặt trời, bãi đáp Trực thăng điều hành 3D).
   - **Tầng 2 (Khối Văn phòng)**: Phòng Nhân sự, Phòng Kế toán, Phòng Marketing & Phòng IT Server 24/7.
   - **Tầng 1 (Tầng trệt)**: Sảnh Lễ Tân VIP FaceID, Phòng Kinh doanh CRM & Phòng Kho Robot AGV tự hành.
   - **Lõi Trung tâm AI (Neural Core)** xuyên 3 tầng đồng bộ dữ liệu quang thời gian thực (`18 ms`), hiệu suất vận hành `98.8%`.
   - **Thành phố ven sông 3D**: 64 tòa cao ốc 2 lớp, Tháp Landmark, Tháp đôi Sky-Bridge, Vòng quay Mặt Trời, 3 cầu dây văng, du thuyền & màn pháo hoa nghệ thuật 3D.

2. **Điều hành Tương tác & Ra lệnh Giọng nói Tiếng Việt**:
   - Ra lệnh trực tiếp bằng Micro tiếng Việt hoặc bảng lệnh nhanh: *"Báo cáo"*, *"Về chỗ"*, *"Tất cả làm việc"*, *"Họp khẩn cấp"*, *"Trả lương"*, *"Sản phẩm đầu ra"*, *"Trực thăng cất cánh"*, *"Sự cố IT Server"*.
   - **Mô hình 3D Sản phẩm Đầu ra (`🧊 Đầu ra 3D`)** & **Trung tâm Xuất Đầu ra (`📤 Đầu ra HT`)** hỗ trợ xuất báo cáo **PDF / In**, **Excel (.CSV)** và gửi trực tiếp qua **Zalo Bot**.
   - **Góc nhìn Nhập vai Giám đốc (`🕶️ Mắt GĐ`)**, **Bản đồ nhiệt 3D**, **Minimap 2D**, **Chu kỳ Ngày/Đêm & Thời tiết tự động** và **Studio quay Video Intro 3D HD có giọng thuyết minh & nhạc nền**.

## 🚀 Hướng dẫn cài đặt & chạy dự án

### Cách 1: Khởi động nhanh 1 chạm (Windows)
Nhấp đúp vào file `KHOI_DONG_WEB.bat` trong thư mục dự án, sau đó mở trình duyệt tại **http://127.0.0.1:5173/**.

### Cách 2: Chạy bằng dòng lệnh
```bash
# 1. Cài đặt thư viện
npm install

# 2. Chạy giao diện Web 3D
npm run dev

# 3. (Tùy chọn) Chạy máy chủ Zalo Bot báo cáo cuối ngày 17:00
npm run zalo-bot
```

## 📦 Cấu trúc thư mục chính
- `src/main.js` — Điều khiển cảnh 3D, camera, kịch bản mô phỏng, giọng nói, trả lương, LabOps & Video Studio.
- `src/scene/` — Xây dựng kiến trúc tòa nhà 3 tầng (`buildComplex.js`), nội thất & thành phố (`props.js`, `roomInteriors.js`, `textures.js`) và 5 mô hình 3D đầu ra (`outputModels3D.js`).
- `src/data/` — Dữ liệu phòng ban, KPI và báo cáo LabOps 17:00.
- `server/zalo-bot-server.mjs` — Máy chủ Node.js kết nối Zalo Bot gửi báo cáo tự động.
- `public/voiceover/` — Âm thanh thuyết minh tiếng Việt & nhạc nền stereo cho Video Intro 3D.
