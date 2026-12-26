# Hành trình 2B · Từ tiền tiêu đến Varkha

**Hồ sơ bản cũ.** Đường dẫn `?encounter=run2b` hiện mở [Demo 3A](PHASE-03.md). Mô tả sau áp dụng cho bản 2B trước khi thay thế. Dọn bốn phòng, chọn cổng sau từng phòng, hạ đội tinh anh và ghé trạm tiếp tế trước trận Varkha hai pha. Giữ đường dẫn `?encounter=run` để chơi lại bản 2A. Xem [hướng dẫn](HUONG-DAN-CHOI.md) và [ảnh cùng báo cáo kiểm thử](docs/kiem-tra-2b/README.md).

## Kế hoạch 2B.07–12

- [2B.07 · Điểm nghỉ sau trận tinh anh](https://github.com/Tuankien111/Keneji_rougelike_project/issues/13) — Hồi 30% HP tối đa một lần, giới hạn ở mức đầy. Xem thưởng, chủ động đi tiếp hoặc đặt lại, chặn thao tác lặp.
- [2B.08 · Môi trường thành phố hậu tận thế](https://github.com/Tuankien111/Keneji_rougelike_project/issues/14) — Phân biệt các sân bằng vạch đường, phế tích, phương tiện và dấu vết Khe Nứt. Giữ lối đi, vùng báo và cổng rõ ở góc thấp.
- [2B.09 · Tạo hình Keneji, Mjölnir và quái](https://github.com/Tuankien111/Keneji_rougelike_project/issues/15) — Tăng độ rõ của giáp, búa, chân và dấu hiệu chuẩn bị tấn công. Chia sẻ tài nguyên và kiểm tra giảm chuyển động.
- [2B.10 · Đưa Varkha vào cuối Hành trình](https://github.com/Tuankien111/Keneji_rougelike_project/issues/16) — Từ điểm nghỉ sang Giao lộ Khe Nứt, mang theo HP và nâng cấp. Hai pha, điều kiện thắng thua, đặt lại và hồi quy trận đấu riêng.
- [2B.11 · HUD và tổng kết hành trình](https://github.com/Tuankien111/Keneji_rougelike_project/issues/17) — Hiển thị tiến độ, thưởng, thời gian chiến đấu và kết quả. Phối hợp thanh boss, màn nghỉ và điều khiển chơi lại.
- [2B.12 · Kiểm thử và bàn giao toàn khu](https://github.com/Tuankien111/Keneji_rougelike_project/issues/18) — Thử chiến đấu từ đầu tới cuối, cả hai kết quả, 16 chuỗi thưởng, hiệu năng, hình ảnh, cập nhật hướng dẫn và checklist.

Thứ tự ghép từ 07 đến 12. Sau khi tích hợp Varkha, lượt gồm sáu phòng chiến đấu và một trạm nghỉ giữa tinh anh và boss. Mỗi phần được kiểm thử và review độc lập trước khi tích hợp.

## Kế hoạch tích hợp

- [2B.01 · Quản lý hành trình nhiều phòng](https://github.com/Tuankien111/Keneji_rougelike_project/issues/1) — Đi qua bốn phòng thường và một phòng tinh anh. Giữ HP, chống chọn lại cổng cũ, xử lý thắng/thua và đặt lại. Duy trì chế độ 2A.
- [2B.02 · Bố cục và đội hình theo lộ trình](https://github.com/Tuankien111/Keneji_rougelike_project/issues/2) — Tạo sáu bố cục, thay đổi đội hình theo lượt và nhánh. Dự báo đúng đội hình, kiểm tra vị trí sinh, dọn phòng và đạn còn lại.
- [2B.03 · Liềm Tốc áp sát theo đàn](https://github.com/Tuankien111/Keneji_rougelike_project/issues/3) — Quái cận chiến nhanh có cảnh báo, ngắt đòn, tương tác Mjölnir, mô hình riêng và kiểm thử.
- [2B.04 · Bào Tử kiểm soát khu vực](https://github.com/Tuankien111/Keneji_rougelike_project/issues/4) — Quái đánh dấu vị trí rồi phát nổ theo vùng. Có thể né hoặc ngắt, dọn dấu khi chết. Kiểm thử mô phỏng và hiển thị.
- [2B.05 · Hộ Vệ Khe Nứt tinh anh](https://github.com/Tuankien111/Keneji_rougelike_project/issues/5) — Đối thủ phòng năm có hai kiểu đòn, giáp chống choáng theo trạng thái và thời điểm phản công. Kiểm tra cả thắng và thua.
- [2B.06 · Cổng và phần thưởng tích lũy](https://github.com/Tuankien111/Keneji_rougelike_project/issues/6) — Mở Hành trình 2B từ bảng Chế độ, dự báo phòng và thưởng, giới hạn cộng dồn, xóa thưởng khi chơi lại. Thử qua giao diện và hồi quy 2A.

Ghép theo thứ tự trên. Mỗi nhánh bổ sung kiểm thử riêng. Mục 06 nối chế độ mới với giao diện sau khi có đủ đội hình. Các thông số chiến đấu là giá trị chơi thử.

## Tiêu chí xuyên suốt

- Giới thiệu từng phòng trước khi giao chiến. HP theo người chơi, sang phòng trả búa về tay, nạp đầy năng lượng theo mức tối đa và hồi đủ Dash.
- Mỗi bảng cổng có mã riêng. Nhấn lặp, thao tác từ bảng trước hoặc lượt trước đều bị từ chối. Khi hết quái, chờ đạn biến mất. Nếu Keneji gục cùng lúc vẫn tính thua.
- Thưởng chỉ tồn tại trong lượt. Chơi lại và tải lại đều về phòng đầu. Đo thời lượng chiến đấu qua cả sáu phòng.
- Kiểm tra kiểu, mô phỏng 60 Hz, build, thao tác cổng trên Chromium và các chế độ đã có.

## Cách chơi toàn khu

Mở `?encounter=run2b` hoặc chọn **Hành trình 2B**. Lượt đi qua Trạm tiền tiêu, Khu phong tỏa, hai sân giữa và Chốt Khe Nứt. Năm phòng đầu có sáu bố cục tính cả hai biến thể của Khu phong tỏa. Khi bắt đầu lượt, game chọn một trong tám tổ hợp của ba yếu tố gồm nhánh ở phòng hai, hướng xuất hiện và thứ tự Ga đổ nát – Đường vành đai. Cổng hiển thị đúng đội hình của lựa chọn đó. Hạ cả Hộ Vệ và quái đi cùng để mở trạm. Trạm hồi một lần 30% HP tối đa, giới hạn ở mức đầy. Người chơi tự chọn lúc sang Giao lộ Khe Nứt. Hạ Varkha khi còn HP để thắng toàn khu.

Sau [phản hồi chơi thử](https://github.com/Tuankien111/Keneji_rougelike_project/issues/25), mỗi bảng có ba lựa chọn. Sinh lực tăng 25 HP. Bước sấm mở Dash thứ ba rồi nhường chỗ cho Búa sấm. Các cấp búa tăng sát thương ném/thu lên 32/16, 34/17 và 36/18. Từ cấp II có thêm lợi ích rút khoảng chờ Dash xuống 0,35 giây. Cổng Mana tăng 35 năng lượng tối đa mỗi lần. Xem [hướng dẫn chơi](HUONG-DAN-CHOI.md).

## Kiểm chứng

- Sau điều chỉnh, mô phỏng bao gồm đủ 81 tổ hợp cổng, hai pha, HP, nâng cấp, đồng hồ, kết quả và đặt lại.
- Chromium kiểm tra 2B ở 1366×768 và 1280×820 cùng 2A và năm chế độ khác. Bản kiểm tra giao diện 2B điều khiển thời gian và sát thương. Kiểm tra thêm bản đóng gói chạy ở tốc độ thực.
- Ở bản bàn giao ban đầu trước khi thêm thời gian chờ ném búa, trong 24 lượt mô phỏng chỉ dùng lệnh chơi, 22 lượt thắng trong 78–84 giây chiến đấu. Hai lượt thua ở phòng bốn. Cần người chơi đánh giá độ khó và nhịp độ. Mốc 10–15 phút thuộc demo Phase 5.
- [Phase 3](PHASE-03.md) dự kiến cho chọn hệ trước trận và chọn một trong hai cổng ngẫu nhiên sau mỗi phòng thường và tinh anh. Nâng cấp chỉ có hiệu lực trong lượt.
