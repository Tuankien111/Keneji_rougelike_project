# Demo 3A · Bốn hệ Keneji

[Bản cập nhật #37](https://github.com/Tuankien111/Keneji_rougelike_project/issues/37) · [Hướng dẫn chơi](../../HUONG-DAN-CHOI.md) · [Thông số chiêu](../../PHASE-03.md)

## Kiểm tra

- `npm run test:types` và `npm run build` thành công. Vite cảnh báo gói JavaScript chính vượt 500 kB.
- `npm test` đạt 107/107. Bao gồm sáu lông và hất nhẹ khi thu, Băng vực, đốt, hồi Mana, ngưỡng 825 HP và ngủ đông 300 bước mô phỏng. Thử phá 0, 1 và 3 trứng để kiểm tra số quái nở. Kiểm tra cả thời hạn ngắt cú húc khi Băng vực kéo dài thời gian lấy đà của Varkha.
- `node scripts/kiem-tra-hanh-trinh.mjs` đạt 31/31 trên Chromium. Thử Gió và Băng ở 1366×768, Điện và Lửa ở 1280×820. Kiểm tra sáu ô đồng hồ, biến thân, chỉnh chỉ số, dọn quái, năm cặp cổng, trạm nghỉ, tâm ngắm trên Varkha và chơi lại.
- Đã thử thêm bằng lệnh di chuyển, đánh thường và chuột phải trong phòng đầu. Bốn hệ đều hạ được cả hai quái với chỉ số gốc.
- Các lượt đi qua cổng dùng **Dọn quái**. Để đánh giá cân bằng, cần chơi từng hệ từ đầu tới Varkha với chỉ số gốc và theo dõi thời gian dọn phòng, sát thương nhận, số trứng phá kịp và lượng Mana còn lại.

## Ảnh từ game

Ảnh lấy từ Chromium ở 1366×768. Khi chụp chiêu, công cụ kiểm tra trì hoãn cú húc đầu để giữ vận chiêu và dừng mô phỏng tại khung cần xem. Ảnh Varkha dùng một đòn thử để đưa boss về ngưỡng 50% HP.

![Keneji và đồng hồ sáu phần](dong-ho.png)

![Gió xếp sáu lông thành quạt](gio.png)

![Khối băng trong Băng vực](bang.png)

![Lửa thi triển Mặt trời](lua.png)

![Varkha miễn sát thương trong khi ba trứng đếm ngược](varkha.png)
