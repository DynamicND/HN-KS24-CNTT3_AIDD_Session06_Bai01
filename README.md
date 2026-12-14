# Bài 01 · Session 06 · Quy ước cho agent

Repo mặc định là **app-b**. Lượt A được giữ ở nhánh [experiment-a](https://github.com/DynamicND/HN-KS24-CNTT3_AIDD_Session06_Bai01/tree/experiment-a); hai repo cục bộ độc lập trong hai thư mục ngang hàng. [comparison.md](comparison.md) ghi đủ 12 quyết định, kết quả trước/sau sửa và giới hạn thử nghiệm.

![Phòng họp A và B](evidence/compare-rooms.png)
![Lịch của tôi A và B](evidence/compare-my-bookings.png)

## Chạy app

Yêu cầu Node.js 22.13+ có `node:sqlite` (đã kiểm với Node 24.8.0).

```sh
npm install
npm run server
```

Terminal thứ hai:

```sh
npm run dev
```

Mở http://localhost:5190. API mặc định 5191; `npm run build` tạo dist. Lần đầu server tạo SQLite và seed gốc; dữ liệu lưu ở server/data.db, không commit. Không có đăng nhập, người thử Nam.

## Bằng chứng và kiểm lại

- [AGENTS.md](AGENTS.md), [ảnh tham chiếu](docs/design), [so sánh đã điền](comparison.md).
- [Ảnh hủy rồi tải lại](evidence/compare-cancel-reload.png), [form sau sửa](evidence/compare-booking-form.png), ảnh mobile và JSON kết quả trong evidence/a và evidence/b.
- Ảnh B trước sửa giữ trong evidence/b-before-fix. Tên “Kiểm thử…” chỉ là dữ liệu phát sinh lúc kiểm, không phải seed sản phẩm.
- Prompt A/B giống từng byte; agent không commit theo prompt, agent điều phối commit sau kiểm thử theo yêu cầu bài tập.
- Lượt A/B dùng agent mới không kế thừa lịch sử; không khẳng định đã mở hội thoại Antigravity hay người học đã tự đọc duyệt AGENTS.md.

Kịch bản browser **reset dữ liệu demo** trong DB của thư mục app được chọn để chạy cùng seed. Chỉ chạy trên bản sao kiểm thử, tắt server đang dùng cổng 5190/5191 trước. Cần Chrome tại đường dẫn Windows ghi trong script (đổi đường dẫn nếu máy khác).

```sh
node scripts/browser-check.mjs b . evidence/b
node scripts/make-comparisons.mjs
```

Để kiểm A, đặt bản checkout nhánh experiment-a ở thư mục ../app-a rồi chạy từ repo B: `node scripts/browser-check.mjs a ../app-a evidence/a`. Chạy kiểm B trước khi ghép lại ảnh.

Không có khóa API, mật khẩu, MCP config, node_modules, DB hoặc .env trong các file được theo dõi. Phần nâng cao .agents/rules không thực hiện.
