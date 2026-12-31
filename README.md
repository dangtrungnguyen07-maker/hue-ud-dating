# Hải Vân Match — Hẹn hò Sinh viên Đại học Huế × Đại học Đà Nẵng

Ứng dụng web kết nối & hẹn hò dành riêng cho sinh viên **Đại học Huế (HUE)** và **Đại học Đà Nẵng (UD)**, hỗ trợ xác thực email `.edu` / `.edu.vn`, bản đồ 3D dựng từ hình ảnh các trường, hồ sơ ngành học & thành tích nổi bật, ghép đôi và nhắn tin.

## Tính năng chính
- **Xác thực email sinh viên (`.edu` / `.edu.vn`)**: Kiểm tra định dạng email trường đại học qua OTP 6 số, tự động nhận diện trường thành viên ĐH Huế & ĐH Đà Nẵng. Hỗ trợ tài khoản **Admin Test** (`admin@hueuni.edu.vn`) để trải nghiệm nhanh.
- **Bản đồ 3D từ hình ảnh 12 trường thành viên (`campus3d.js`)**:
  - Dựng bằng **Three.js** với 2 cụm trường Huế (HUSC, HUFLIS, HUMP, HCE, HUCE, HUL, Sông Hương, Cầu Trường Tiền) và Đà Nẵng (DUT, DUE, UED, VKU, UFLS, UTE, Sông Hàn, Cầu Rồng) nối qua Đèo Hải Vân.
  - Hai chế độ hiển thị: **Tòa nhà Ảnh 3D** và **Khối Nổi 3D từ Ảnh** (displacement heightmap), kèm trình dựng khối 3D xoay 360° và tải ảnh trường tùy chỉnh.
- **Ghép đôi & Hồ sơ chi tiết**: Hiển thị ngành học, năm học, GPA, điểm nổi bật, sở thích, Q&A, lọc theo trường/ngành học, hiệu ứng **It's a Match!**.
- **Nhắn tin, Ai thích bạn & Sự kiện HUE × UD**: Gợi ý câu mở lời (icebreaker), phản hồi tự động demo, đăng ký sự kiện giao lưu liên trường.

## Chạy cục bộ
```bash
python server.py
```
Sau đó truy cập `http://127.0.0.1:8080` (hoặc chạy `start.bat` trên Windows).
