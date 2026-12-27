# Demo 4A · Tầng 0

[Issue #75](https://github.com/Tuankien111/Keneji_rougelike_project/issues/75) · [Kế hoạch 4A–4E](../../PHASE-04.md) · [Hướng dẫn chơi](../../HUONG-DAN-CHOI.md)

Mục tiêu 4A là kiểm tra đường đi qua 14 trận, chuyển vai trò Varkha sang mini boss và so sánh cách chơi ở hai địa hình với cùng đội hình quái.

## Thử trong game

Mở **Demo 4A** (`?encounter=run4a`), chọn hệ và bấm **Sẵn sàng**. Để chơi trọn lượt, bắt đầu phòng 1. Để kiểm tra nhanh, mở **Bảng test**, chọn phòng có dấu ★, bấm **Vào thử** rồi bắt đầu trận.

![Bắt đầu Demo 4A với Thunder](intro.png)

### Phòng 2 · Khu phong tỏa

Hai làn đường chia bởi năm đoạn rào màu cam. Giữ rào để chắn đạn Gai Nhãn hoặc đánh vỡ một đoạn để vòng ra sau Khiên Thép. Thử phá ở giữa rồi vào lại để mở đường bên hông.

![Rào ngăn hai làn đường](room2.png)

### Phòng 7 · Giao lộ Khe Nứt

Sau cổng thứ sáu, trạm tiếp tế hồi tối đa 30% máu tối đa một lần mỗi lượt. Varkha ngủ đông 5 giây khi còn nửa máu và sinh ba trứng. Muốn thử cơ chế này, hãy đánh bình thường vì nút Dọn quái cho kết thúc nhanh. Tơ ở bốn góc là cảnh trang trí. Đòn bắn tơ thuộc 4B.

![Varkha ở ga phủ tơ](room7.png)

Hạ Varkha, chọn một trong hai nâng cấp ngay trên sân rồi sang Bờ tổ. Nếu vào thử từ phòng 7, bảng cổng đếm bảy lần chọn còn lại trong đoạn 7–13.

![Hai cổng sau Varkha](gates.png)

### Phòng 11 · Kho nhựa cứng

Cùng vị trí xuất phát của Gai Nhãn, Khiên Thép, Liềm Tốc và Liềm Gác như phòng 2. Bốn kiện hàng cố định buộc người chơi chọn lối vòng. Đợi Liềm Gác khóa hướng rồi lách qua hông để tránh cả hai nhát.

![Lối đi giữa các kiện hàng](room11.png)

## Quy tắc và kiểm tra

- Cả lượt có 13 lần chọn, mỗi lần hai cổng khác nhau. Bỏ qua phòng bằng **Vào thử** cũng bỏ qua phần thưởng tại đó. Lịch Rare và giới hạn Uncommon vẫn tính theo tầng. Bộ đếm trận và thời gian của đoạn thử bắt đầu lại tại phòng vừa chọn.
- Qua cổng và vào thử đều giữ HP hiện có, chỉ số, các thưởng đã chọn, Nhựa Sống và thời gian hồi Dash cùng kỹ năng. Mana tự đầy. Earth hồi đầy Giáp theo mức tối đa đã nâng cấp. Aero bắt đầu mỗi phòng với đủ 8 lông và vẫn cần nhấn phải để thu lông trong trận. Nhấn **R** để khởi tạo lượt mới.
- [Kiểm tra mô phỏng](../../tests/phase-4a.test.ts) đi hết tuyến bằng Dọn quái với sáu hệ, thử Strike của từng hệ với rào, đánh Varkha bằng kỹ năng Thunder với chỉ số tăng và kiểm tra chuyển phòng. [Kiểm tra Chromium](../../scripts/kiem-tra-hanh-trinh.mjs) chạy ở 1366 × 768 và 1280 × 820.
- Các phòng ngoài ba mẫu dùng bố cục tạm. Phòng 14 có Hộ Vệ và hai Liềm Gác để thử kết thúc lượt. Sẽ thử Kharvex ở 4C. Cân bằng độ khó toàn tuyến qua sáu lượt thắng thực chiến thuộc 4E.
