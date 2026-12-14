# So sánh lượt A và lượt B

Thực hiện ngày 14/12/2026. A: commit `89ce29a`, không có AGENTS.md hay docs/design. B ban đầu: `ccf8347`; B cuối: có bản sửa ngày/giờ và validation sau kiểm thử. Hai agent được mở với ngữ cảnh trống (`fork_turns: none`), cùng một câu giao việc; không phải hai cửa sổ chat Antigravity do người học tự mở. A bị giới hạn chỉ đọc app-a; B chỉ đọc app-b. Tin nhắn nhóm nằm ngoài hai repo. Prompt được lưu nguyên văn trong [prompt-a.txt](evidence/prompt-a.txt) và [prompt-b.txt](evidence/prompt-b.txt).

Đạt nghĩa là đáp ứng **toàn bộ** nội dung một quyết định; “Một phần” không tính vào tổng đạt. Các dòng dưới chép quyết định trước sửa; dòng 7 trong AGENTS.md cuối bổ sung lỗi locale tái hiện được.

| # | Quyết định từ AGENTS.md | Cách kiểm trên web | A | B ban đầu → B cuối | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Có ba mục Đặt phòng, Phòng họp, Lịch của tôi; mục chọn đỏ gạch chân; nút chính/mục chọn #b3121b. | Bấm các mục, đọc computed style. | Chưa đạt: hai mục, xanh rgb(35,99,79). | Đạt → Đạt | [Phòng họp cạnh nhau](evidence/compare-rooms.png), results.json |
| 2 | Thanh điều hướng trắng phía trên, nền xám nhạt, tiêu đề trái, thẻ trắng bo góc viền mảnh; ba cột trên màn rộng, xuống hàng trên màn hẹp. | Xem 1100px và 390px, kiểm tràn ngang. | Một phần: có thẻ responsive nhưng header khác thiết kế. | Đạt → Đạt | rooms.png và rooms-mobile.png của mỗi lượt |
| 3 | Danh sách dùng thẻ không bảng; phòng có tên, sức chứa, lịch ngày, nút đặt; lịch có nội dung, phòng, ngày, giờ, trạng thái. | Đọc từng thẻ phòng/lịch. | Một phần: thiếu lịch phòng và trạng thái. | Đạt → Đạt | [Lịch cạnh nhau](evidence/compare-my-bookings.png) |
| 4 | Phòng họp có chọn ngày; đổi ngày tải lịch API tương ứng; chỉ báo trống khi không có lịch hiệu lực. | Chọn 14/12 rồi ngày khác; đối chiếu giờ Sen/Trúc và API. | Chưa đạt: không có chọn ngày hay lịch phòng. | Đạt → Đạt | [B rooms](evidence/b/rooms.png), mã API và browser script |
| 5 | Đặt phòng này mở form, điền đúng phòng và ngày đang xem, cho nhập nội dung/giờ và gửi. | Bấm cả ba nút phòng, kiểm giá trị form, gửi. | Một phần: đúng phòng, không có ngày đang xem để kế thừa. | Đạt → Đạt | results.json: all three room buttons |
| 6 | Phòng, sức chứa và lịch lấy API thực; ảnh chỉ tham chiếu bố cục, không chép người/ảnh/dữ liệu giả. | Đối chiếu dữ liệu seed/API; tạo lịch mới, tải lại; không có Ôn tập sprint của mockup. | Đạt | Đạt → Đạt | browser results; server/db.js |
| 7 | Ngày dd/mm/yyyy, API ISO yyyy-mm-dd, giờ 24h. | Xem form thực; nhập ngày, đối chiếu JSON gửi và thẻ sau đặt. | Một phần: thẻ đúng ngày, form vẫn 12/14/2026, 09:00 AM. | Một phần → Đạt | [Form cạnh nhau](evidence/compare-booking-form.png), [B trước sửa](evidence/b-before-fix/booking-form.png) |
| 8 | Chỉ người thử Nam, không đăng nhập; Lịch của tôi chỉ có Nam, gồm lịch đã hủy. | Seed có Hà nhưng không xuất hiện trong lịch Nam; hủy rồi reload. | Một phần: đúng Nam, nhưng mất lịch hủy. | Đạt → Đạt | [Sau tải lại](evidence/compare-cancel-reload.png) |
| 9 | Hủy chỉ trên lịch hiệu lực, cần xác nhận; bỏ xác nhận giữ lịch, đồng ý chuyển Đã hủy và bỏ nút. | Thử bỏ/đồng ý hộp xác nhận, xem lại thẻ. | Một phần: có xác nhận nhưng xóa thẻ. | Đạt → Đạt | results.json; after-cancel.png |
| 10 | Hủy đổi trạng thái, không xóa; reload vẫn còn; nếu có tổng vẫn tính; không chiếm giờ, đặt lại được. | Hủy Họp nhóm tuần, reload, đặt lại Sen 09:00–10:00 cùng ngày. | Chưa đạt: đặt lại được do bản ghi bị xóa. | Đạt → Đạt | cancel-reload.png; results.json |
| 11 | Thông báo tải/trống/thành công/lỗi/xác nhận tiếng Việt; đặt/hủy cập nhật màn liên quan từ API. | Gửi form trống/sai ngày/giờ/trùng, chặn mạng rồi Thử lại. | Một phần: native validation theo ngôn ngữ trình duyệt. | Một phần → Đạt | [B trước sửa](evidence/b-before-fix/booking-form.png), B form noValidate/validation, load-error.png |
| 12 | Không có thêm/sửa/xóa phòng; chỉ xem/chọn đặt. | Kiểm toàn bộ điều hướng, thẻ và nút. | Đạt | Đạt → Đạt | Hai màn và mã nguồn |

## Kiểm thử và hồi quy

- Màn đặt phòng cũ còn hoạt động ở cả hai bản: đặt thành công, báo trùng giờ, dữ liệu còn sau tải lại. A đưa form vào cuối màn phòng; B giữ mục Đặt phòng riêng.
- Đã bấm các mục điều hướng, ba nút Đặt phòng này, gửi đặt phòng, Hủy lịch với hai nhánh xác nhận và Thử lại sau mất mạng. Đã kiểm desktop 1100px, mobile 390px, không lỗi JavaScript, không tràn ngang.
- B giữ dữ liệu hủy sau reload; đặt lại cùng phòng/ngày/giờ thành công, đặt trùng tiếp báo lỗi tiếng Việt. Xem [kết quả A](evidence/a/results.json), [B cuối](evidence/b/results.json), [B trước sửa](evidence/b-before-fix/results.json).
- A tự thêm slogan tiếng Việt, nhãn WORKSPACE và biểu tượng trang trí; không được yêu cầu trong prompt. B không thêm đăng nhập hoặc quản lý phòng.
- Giới hạn: kiểm tự động bằng Chrome và xem ảnh, chưa có người học thao tác thủ công trên thiết bị thật; dữ liệu demo gốc được giữ, không sao chép dữ liệu từ ảnh.

## Kết luận

A đạt trọn vẹn **2/12**, có nhiều quyết định đạt một phần; B trước sửa **10/12**, B cuối **12/12** theo cách chấm nghiêm toàn bộ từng dòng.
Màu công ty, định dạng ngày, giữ lịch đã hủy và ảnh bố cục là thông tin prompt ngắn không cung cấp; A vẫn tự suy ra xác nhận hủy, thẻ và người dùng Nam từ code.
AGENTS.md chưa bảo đảm đúng ngay: B vẫn dùng date/time native phụ thuộc hệ thống và validation của trình duyệt. Đã sửa form, bổ sung lỗi locale vào dòng 7 và kiểm lại.
Đây là một lần thử với hai ngữ cảnh độc lập, không chứng minh mọi khác biệt đều chỉ do AGENTS.md.
