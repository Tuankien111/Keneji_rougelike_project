# Kiểm thử Demo 3A

[Đồng hồ chọn hệ](dong-ho.png) · [Gió và bảng test](gio.png) · [Hai cổng nâng cấp](cong.png)

## Phạm vi bản thử

Chọn **Demo 3A** hoặc mở `?encounter=run3a`. Đường dẫn `?encounter=run2b` cũng đưa đến đồng hồ. Có thể xem trước bốn dạng, chọn Gió hoặc Điện để biến thân và đánh tới Varkha. Băng và Lửa sẽ được triển khai khi có bộ kỹ năng.

## Kết quả

- Kiểm tra kiểu của mã game và kiểm thử đều đạt. `npm test` đạt 97/97, gồm 9 ca mới trong [demo-3a.test.ts](../../tests/demo-3a.test.ts). `npm run build` thành công. Vite cảnh báo gói JavaScript chính lớn hơn 500 kB.
- [Kiểm thử Chromium](../../scripts/kiem-tra-hanh-trinh.mjs) đạt 29/29, gồm kiểm thử tổng và 28 tình huống trên hai kích thước 1366×768 và 1280×820. Chạy bằng `node scripts/kiem-tra-hanh-trinh.mjs` với Playwright và Chromium có sẵn. Có thể đặt biến môi trường `PLAYWRIGHT_41` trỏ đến gói Playwright.
- Hai tuyến Gió và Điện đều nhận đủ năm lần chọn thưởng, qua trạm rồi hạ Varkha bằng nút dọn quái. Đã thử giới hạn CR, A.SPD, điều chỉnh khi chiến đấu, nâng tiếp DMG, chọn lại hệ, ẩn bảng, nhấn R giữa lúc chọn cổng và ngắm lên boss.
- Thử riêng thao tác kéo thanh chỉ số rồi dùng Space để Dash, thu gọn bảng bằng bàn phím, giữ chuột trái để bắn quạt. Ảnh Gió chụp trong lượt chỉnh HP và DMG.

## Cần đánh giá khi chơi tay

Các lượt dùng nút dọn quái kiểm tra chuyển phòng và chọn thưởng. Cần chơi tay để đánh giá thời gian hạ boss, tốc độ bắn, góc xòe và khả năng sống sót. Bản thử dùng góc cách nhau khoảng 8,6° giữa hai lông, tốc độ bay đi 24 m/s và thu về 26 m/s. Đường về bám Keneji và xuyên vật cản như thu búa. Ngưỡng kéo thanh chỉ số phục vụ thử nghiệm, các cổng vẫn cộng tiếp theo [quy tắc Phase 3](../../PHASE-03.md).
