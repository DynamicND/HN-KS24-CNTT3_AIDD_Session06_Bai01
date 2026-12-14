# Quyết định sản phẩm kiểm tra trên web

1. Có ba mục điều hướng chung: **Đặt phòng**, **Phòng họp**, **Lịch của tôi**. Mục đang mở có chữ đỏ và gạch chân; nút chính và trạng thái mục chọn dùng màu công ty `#b3121b`.
2. Hai màn hình trong `docs/design` dùng thanh điều hướng trắng phía trên, nền nội dung xám nhạt, tiêu đề lớn căn trái và các thẻ trắng bo góc, viền mảnh. Ở màn hình rộng, các thẻ xếp thành ba cột; màn hình hẹp tự xuống hàng để đọc và thao tác được.
3. Danh sách phòng và lịch đặt đều dùng thẻ, không dùng bảng. Thẻ phòng hiển thị tên, sức chứa, lịch trong ngày đang chọn và nút **Đặt phòng này**; thẻ lịch hiển thị nội dung, phòng, ngày, giờ và trạng thái.
4. Màn **Phòng họp** có bộ chọn ngày. Đổi ngày phải tải lịch phòng tương ứng từ API; chỉ hiển thị **Còn trống cả ngày** khi dữ liệu xác nhận không có lịch còn hiệu lực trong ngày đó.
5. Bấm **Đặt phòng này** mở màn đặt phòng và điền sẵn đúng phòng cùng ngày đang xem; người dùng có thể hoàn thiện nội dung và giờ để gửi đặt phòng.
6. Phòng, sức chứa và lịch hiển thị lấy từ API thực. Hai ảnh chỉ là tham chiếu bố cục: không chép tên người, ảnh hay dữ liệu giả từ mockup vào giao diện hoặc tạo dữ liệu chỉ để giống ảnh.
7. Ngày hiển thị cho người dùng theo `dd/mm/yyyy`; giá trị ngày lưu trữ và trao đổi với API theo ISO `yyyy-mm-dd`. Giờ hiển thị theo định dạng 24 giờ `HH:mm`. Đã tái hiện trên trình duyệt thật: input date/time gốc vẫn hiện `12/14/2026` và `09:00 AM` dù locale `vi-VN`; vì vậy ô nhập trên form phải hiển thị định dạng rõ ràng, độc lập locale, dùng `noValidate` và kiểm tra dữ liệu với thông báo tiếng Việt.
8. Chỉ dùng người thử **Nam**, không có luồng đăng nhập. **Lịch của tôi** chỉ hiển thị các lịch thuộc Nam, gồm cả lịch đã hủy.
9. Nút **Hủy lịch** chỉ có trên lịch còn hiệu lực và phải yêu cầu xác nhận trước khi thực hiện. Bỏ xác nhận giữ nguyên lịch; xác nhận thành công chuyển lịch sang **Đã hủy** và bỏ nút hủy.
10. Hủy là đổi trạng thái, không xóa bản ghi: tải lại trang vẫn thấy lịch đã hủy và lịch đó vẫn được tính trong tổng số lịch, nếu có hiển thị tổng. Lịch đã hủy không chiếm giờ phòng và không ngăn đặt lại khung giờ đó.
11. Toàn bộ thông báo tải dữ liệu, trống dữ liệu, thành công, lỗi và xác nhận đều bằng tiếng Việt. Sau đặt hoặc hủy thành công, các màn liên quan phải phản ánh dữ liệu mới từ API.
12. Không có chức năng thêm, sửa hoặc xóa phòng trong giao diện; phòng chỉ được xem và chọn để đặt.
