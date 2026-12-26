# Hành trình 2B · Từ tiền tiêu đến Hộ Vệ

Phạm vi đợt này gồm 2B.01–06. Mỗi lượt có bốn phòng thường, bốn lần chọn cổng và một trận tinh anh. Hạ Hộ Vệ để thắng bản thử. Phòng nghỉ và trận Varkha trong hành trình thuộc các phần sau. Giữ đường dẫn `?encounter=run` để chơi lại bản 2A.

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

- Giới thiệu từng phòng trước khi giao chiến. HP theo người chơi, sang phòng trả búa về tay, nạp 70 năng lượng và hồi đủ Dash.
- Mỗi bảng cổng có mã riêng. Nhấn lặp, thao tác từ bảng trước hoặc lượt trước đều bị từ chối. Khi hết quái, chờ đạn biến mất. Nếu Keneji gục cùng lúc vẫn tính thua.
- Thưởng chỉ tồn tại trong lượt. Chơi lại và tải lại đều về phòng đầu. Đo lại thời lượng sau khi có phòng nghỉ và boss.
- Kiểm tra kiểu, mô phỏng 60 Hz, build, thao tác cổng trên Chromium và các chế độ đã có.

## Cách chơi bản 2B.01–06

Mở `?encounter=run2b` hoặc chọn **Hành trình 2B**. Lượt đi qua Trạm tiền tiêu, Khu phong tỏa, hai sân giữa và Chốt Khe Nứt. Có sáu bố cục tính cả hai biến thể của Khu phong tỏa. Khi bắt đầu lượt, game chọn một trong tám tổ hợp của ba yếu tố gồm nhánh ở phòng hai, hướng xuất hiện và thứ tự Ga đổ nát – Đường vành đai. Cổng hiển thị đúng đội hình của lựa chọn đó. Cả Hộ Vệ lẫn quái đi cùng phải gục mới thắng.

Sinh lực tăng 25 HP mỗi lần. Nhánh sấm lần lượt mở Dash thứ ba, sát thương 32/16 khi ném/thu, khoảng chờ Dash 0,35 giây và sát thương 36/18. Có thể kết hợp hai nhánh theo [hướng dẫn chơi](HUONG-DAN-CHOI.md). Thời gian hồi từng lượt Dash vẫn là 1,5 giây.

## Kiểm chứng

- `npm run test:types`, `npm test` và `npm run build` đạt. 78 ca Node gồm đủ 16 chuỗi chọn cổng ở bốn lần rẽ. Kiểm tra riêng sát thương hai chiều của Búa sấm II, ngắt đòn, miễn choáng và thua khi đứng yên.
- Dùng [môi trường Playwright của #42](docs/kiem-tra-42/README.md#tái-hiện). Chạy `node scripts/kiem-tra-cong.mjs` và `node scripts/kiem-tra-hanh-trinh.mjs`. Ca 2B ở 1366×768 chọn Sinh lực, ca 1280×820 chọn nhánh sấm. Bản kiểm tra dùng một đòn dàn dựng để dọn từng phòng, dùng chuột và bàn phím Chromium để kiểm tra cổng, dự báo, HP, số quái, Dash, kết quả và lượt mới.
- Một phép thử mô phỏng riêng điều khiển bằng di chuyển, Dash, chạm trái và ném/thu búa. Chạy ba chuỗi chọn cổng trên tám lộ trình, thắng 22 lượt, thua hai lượt ở phòng bốn. Điều khiển tự động kiểm tra khả năng đi hết lượt. Độ khó và thời lượng thực tế cần người chơi đánh giá.
- Phần tiếp theo theo kế hoạch là điểm nghỉ 2B.07.
