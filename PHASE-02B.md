# Hành trình 2B · Từ tiền tiêu đến Hộ Vệ

Phạm vi đợt này gồm 2B.01–06. Mỗi lượt có bốn phòng thường, bốn lần chọn cổng và một trận tinh anh. Hạ Hộ Vệ để thắng bản thử. Phòng nghỉ và trận Varkha trong hành trình thuộc các phần sau. Giữ đường dẫn `?encounter=run` để chơi lại bản 2A.

## Kế hoạch tích hợp

- [2B.01 · Quản lý hành trình nhiều phòng](https://github.com/Tuankien111/Keneji_rougelike_project/issues/1) — Đi qua bốn phòng thường và một phòng tinh anh. Giữ HP, chống chọn lại cổng cũ, xử lý thắng/thua và đặt lại. Duy trì chế độ 2A.
- [2B.02 · Bố cục và đội hình theo lộ trình](https://github.com/Tuankien111/Keneji_rougelike_project/issues/2) — Tạo sáu bố cục, thay đổi đội hình theo lượt và nhánh. Dự báo đúng đội hình, kiểm tra vị trí sinh, dọn phòng và đạn còn lại.
- [2B.03 · Liềm Tốc áp sát theo đàn](https://github.com/Tuankien111/Keneji_rougelike_project/issues/3) — Quái cận chiến nhanh có cảnh báo, ngắt đòn, tương tác Mjölnir, mô hình riêng và kiểm thử.
- [2B.04 · Bào Tử kiểm soát khu vực](https://github.com/Tuankien111/Keneji_rougelike_project/issues/4) — Quái đánh dấu vị trí rồi phát nổ theo vùng. Có thể né hoặc ngắt, dọn dấu khi chết. Kiểm thử mô phỏng và hiển thị.
- [2B.05 · Hộ Vệ Khe Nứt tinh anh](https://github.com/Tuankien111/Keneji_rougelike_project/issues/5) — Đối thủ phòng năm có hai kiểu đòn, giáp chống choáng theo trạng thái và thời điểm phản công. Kiểm tra cả thắng và thua.
- [2B.06 · Cổng và phần thưởng tích lũy](https://github.com/Tuankien111/Keneji_rougelike_project/issues/6) — Mở Hành trình 2B từ bảng Chế độ, dự báo phòng và thưởng, giới hạn cộng dồn, xóa thưởng khi chơi lại. Thử qua giao diện và hồi quy 2A.

Ghép theo thứ tự trên. Mỗi nhánh bổ sung kiểm thử riêng. Mục 06 nối chế độ mới với giao diện sau khi có đủ đội hình. Các thông số chiến đấu là giá trị chơi thử.

## Tiêu chí xuyên suốt

- Giới thiệu từng phòng trước khi giao chiến. HP theo người chơi, sang phòng trả búa về tay, nạp 70 năng lượng và hồi đủ Dash.
- Mỗi bảng cổng có mã riêng. Nhấn lặp, thao tác từ bảng trước hoặc lượt trước đều bị từ chối. Khi hết quái, chờ đạn biến mất. Nếu Keneji gục cùng lúc vẫn tính thua.
- Thưởng chỉ tồn tại trong lượt. Chơi lại và tải lại đều về phòng đầu. Đo lại thời lượng sau khi có phòng nghỉ và boss.
- Kiểm tra kiểu, mô phỏng 60 Hz, build, thao tác cổng trên Chromium và các chế độ đã có.
