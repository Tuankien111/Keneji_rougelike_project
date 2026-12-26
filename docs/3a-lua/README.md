# Demo 3A · Mưa tên và phòng chiến đấu mở rộng

[Hướng dẫn chơi](../../HUONG-DAN-CHOI.md) · [Thông số kỹ năng](../../PHASE-03.md) · [Yêu cầu #41](https://github.com/Tuankien111/Keneji_rougelike_project/issues/41)

Ảnh chụp từ game chạy trên Chromium ở 1366 × 768. Để so sánh hiệu ứng, bản kiểm thử điều khiển từng bước thời gian và trì hoãn cú húc đầu phòng 1.

## Lửa

Nhấn chuột phải rồi di chuyển điểm ngắm. Đợt tên thứ hai rơi đúng chỗ đợt đầu sau 0,8 giây. Khi giữ trái, vòng lửa theo Keneji và liên tục làm mới hiệu ứng đốt trên địch ở gần.

![Đợt tên thứ hai và vòng lửa](arrows.png)

Thả trái hoặc giữ đủ 4 giây. Sóng mở rộng từ vị trí phát chiêu và quét tới góc xa nhất.

![Sóng lửa sau khi thả chuột](wave.png)

## Điện và địch mới

Sét trắng xanh lóe trên đầu búa khi quét ngang. Khiên Thép ở cánh trái và hai đĩa gai nằm giữa sân.

![Đòn quét búa ở phòng 1](bash.png)

Phòng 2 có năm địch. Chú ý vòng đỏ của Phóng Mìn dưới chân Keneji và đĩa gai đang sáng ở phía trái.

![Mìn và bẫy gai trong phòng 2](mine2.png)

## Kiểm tra

- Chạy kiểm thử TypeScript, mô phỏng và đóng gói bằng các lệnh trong [README](../../README.md).
- Chạy `node scripts/kiem-tra-hanh-trinh.mjs` với Chromium. Kiểm tra kích thước sân khi chuyển phòng, năm lần chọn thưởng và vòng ngắm Varkha.
- Bài thử đi qua sáu phòng có sử dụng nút **Dọn quái**. Cần chơi thêm các lượt chiến đấu bình thường để đánh giá độ khó từng hệ, nhất là phòng 5.
