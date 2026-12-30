# Thử đồ họa Pixel · #115 và #117

Nhánh `experiment/pixel-art` bắt đầu từ `release/playtest` tại `15b889e`. Thử cùng hệ ở phòng 1, sau đó vào phòng 14 để xem các đòn báo trước của Kharvex. [Từ điển đồ họa](TU-DIEN.md) có ví dụ góp ý bằng tiếng Việt.

## Cách so sánh

Chạy `npm ci` rồi `npm run dev` và mở địa chỉ Vite in ra. Các đường dẫn dưới đây đều tính từ thư mục đang phục vụ game.

| Đường dẫn | Mục đích |
| --- | --- |
| `?encounter=run4c` | Demo 4C mặc định dùng Pixel, camera xoay 0°, nghiêng 49°, thu phóng 92% |
| `?encounter=run4c&art=classic` | Bản 3D với góc máy và màu cũ |
| `?encounter=training` | Thử sáu hệ trong phòng tập |
| `?encounter=dodge` | Tập né chiêu của năm loại quái, không thể gục |
| `tu-dien.html` | Tìm thuật ngữ và xem minh họa viền nét, bóng mềm, quầng sáng và ánh sáng viền |

**Đồ họa → Xem 3D gốc** mở thêm tab để giữ nguyên lượt đang chơi. Mỗi tab bắt đầu một lượt riêng nên số quái có thể khác nhau. Chọn **Cỡ điểm ảnh** để thay độ chi tiết trong cùng lượt. Ba mức lớn, vừa và nhỏ nhắm tới 192, 288 và 384 ô ở cạnh ngắn, giới hạn cạnh dài 960 ô và tối đa bằng kích thước hiển thị. Trên màn hình nhỏ, hai mức có thể trông giống nhau.

## Hình ảnh từ trận đấu

Ảnh chụp vùng chơi trong Chromium trên màn hình giả lập 1440 × 900. Bộ chụp điều khiển số bước mô phỏng để dừng đúng lúc quái báo đòn.

### Phố vỡ · Pyro · Pixel

![Keneji và đường húc trên sàn có rêu](pixel.png)

### Phố vỡ · Pyro · 3D gốc

![Cùng phòng với góc nhìn ban đầu](classic.png)

### Đỉnh tháp neo · Aero · Pixel

![Kharvex báo đường lao trước mặt Keneji](boss.png)

### Màn chọn hệ · Pixel

![Keneji trước khi chọn hệ](attunement.png)

![Keneji hệ Aero với đôi cánh lông vũ](aero.png)

### Phòng 6 · Hộ Vệ và đội hình quái mới

![Hộ Vệ cùng bốn quái thường quanh Keneji](guard.png)

### Phòng 7 · Varkha

![Varkha khóa hướng húc về phía Keneji](varkha.png)

## Phạm vi

- Trong trận, Keneji là sprite tám hướng có màu theo hệ và tư thế theo hành động. Vũ khí, quái, boss và phần lớn kỹ năng vẫn dùng hình học 3D. Màn chọn hệ dùng sprite riêng mịn hơn gấp đôi, mỗi hệ có kiểu tóc, biểu cảm, trang phục, dáng đứng và hạt nguyên tố riêng. Đồng hồ chỉ hiện khi chưa chọn hệ. Hạt nguyên tố không xuất hiện trong trận để giữ rõ các vùng báo đòn. Tám loài quái, Varkha và Kharvex dùng mẫu mới nhất qua bộ lọc Pixel.
- Nền đá, kim loại, cây, đuốc và phế tích được vẽ bằng mã trong máy. Các chi tiết quanh rìa hạ thấp khi có thể che sân. Bộ lọc tạo đường viền từ độ sâu rồi phóng to bằng cách giữ nguyên màu từng ô. HUD nằm ngoài bộ lọc để đọc được chữ.
- Kiểm tra bằng `npm run test:types`, `npm test` và `npm run build`. Khi đã cài Playwright cùng Chromium, đặt `PLAYWRIGHT_PATH` tới gói Playwright và `PIXEL_URL` tới máy chủ thử, rồi chạy `node scripts/test-pixel.cjs` và `node scripts/test-pixel-roster.cjs`. Dùng `VITE_MOBILE_URL` trỏ tới Vite dev để chạy `node scripts/test-mobile-landscape.cjs` trên Chromium và WebKit.
- Cần chơi thử trên điện thoại thật và đánh giá độ rõ của các chiêu khi nhiều quái cùng tấn công. Chưa đo FPS dài hạn trên GPU thật.
