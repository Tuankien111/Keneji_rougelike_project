# Bàn giao Hành trình 2B

Chọn **Hành trình 2B** hoặc mở `?encounter=run2b`. Lượt thắng có 19 đối thủ trên sáu sân chiến đấu. Điểm nghỉ nằm giữa trận Hộ Vệ và Varkha. [Cách chơi](../../HUONG-DAN-CHOI.md#hành-trình-2b--qua-bốn-cổng-tới-varkha) · [Kế hoạch và các issue](../../PHASE-02B.md)

## Sau phản hồi Phase 2 · [#25](https://github.com/Tuankien111/Keneji_rougelike_project/issues/25)

[Ảnh ba cổng](ba-cong.png) · Phím 2 đổi sang Búa sấm khi đã có ba Dash. Phím 3 tăng 35 năng lượng. Kiểm tra 81 tổ hợp, kể cả đặt lại. Với 210 năng lượng có thể lao sáu lần. Thử ném búa mỗi bước sau khi thu, 59 lần đầu bị chặn và bước 60 được phép. Kiểm tra vùng an toàn của vành gai, ngắt dấu kép và hiệu ứng Varkha.

Chromium đã kiểm tra chọn Mana bằng phím và thẻ, năng lượng tối đa qua trạm tới phòng 6, con trỏ chữ thập và thời gian chờ ném. [Bản sửa #27](https://github.com/Tuankien111/Keneji_rougelike_project/issues/27) sau đó ẩn con trỏ hệ thống khi ngắm và kiểm tra trực tiếp màu vòng ngắm trên Varkha trong phòng 6 và trận riêng. [Ảnh vòng ngắm nằm trên Varkha và vùng báo đòn](vong-ngam-varkha.png). Sau ba lượt, số tài nguyên lần lượt là 331 hình học, 6 texture và 26 chương trình WebGL tại mỗi lần về phòng đầu.

Bộ điều khiển thử nghiệm đã bổ sung lao theo búa ở các phòng trước Varkha để thích nghi với thời gian chờ mới. Kết quả 16/24 lượt thắng, 80,7–89,8 giây chiến đấu. Cả tám lần thua đều ở phòng 4. Do đã đổi cách điều khiển, cần thêm phản hồi người chơi để đánh giá độ khó.

## Đường đi và độ khó ở bản gốc trước #25

Ở 60 bước mô phỏng mỗi giây, [bài thử hành trình](../../tests/journey-play.test.ts) chọn đối thủ gần nhất, đọc vị trí và thời điểm ra đòn, di chuyển, Dash, chạm trái và ném/thu búa. Đến phòng 6, bài thử dùng [cùng cách điều khiển như khi đánh boss riêng](../../tests/control-varkha.ts), gồm cả giữ chuột trái và né sóng. HP và sát thương do mô phỏng xử lý. Mỗi chuỗi đi qua tám lộ trình.

| Thứ tự bấm cổng | Thắng | Thời gian chiến đấu khi thắng |
| --- | --- | --- |
| 1 → 1 → 1 → 1 | 6/8 | 78,8–84,0 giây |
| 2 → 1 → 2 → 1 | 8/8 | 78,0–82,0 giây |
| 2 → 2 → 2 → 2 | 8/8 | 80,0–82,0 giây |

Cả hai lượt thua đều ở phòng 4. Thời gian đánh Varkha trong lượt thắng đầu tiên của mỗi nhóm là 51,5 giây. Bộ điều khiển đọc trực tiếp trạng thái mô phỏng và có thể phản ứng rất nhanh. Chưa có dữ liệu từ người chơi để kết luận nhánh nào mạnh hơn. Giữ chỉ số Varkha như trận riêng. Cần đo thêm khả năng đọc đòn ở phòng 4 và tỷ lệ đến được boss khi chơi bằng chuột và bàn phím. Mục tiêu 10–15 phút là của demo Phase 5.

## Hình ảnh và kiểm tra giao diện ở bản gốc

Chromium 1366×768 chọn Sinh lực, đi hết lượt và bấm chơi lại ba lần trong cùng một trang. Chromium 1280×820 chọn nhánh sấm, thua ở pha hai và nhấn R. Kiểm tra cả hai nhánh khi thiếu 74 HP trước trạm, lần lượt hồi 60 và 30 HP. Bản dựng kiểm thử chỉ thêm lệnh dàn dựng trong bộ nhớ để điều khiển số bước và sát thương. Đồng hồ trong ảnh phản ánh kịch bản rút ngắn này.

[Phòng bốn](pho-do-nat.png) · [Hộ Vệ](ho-ve.png) · [Trạm tiếp tế](tiep-te.png) · [Trận cuối](varkha.png) · [Tổng kết](ket-qua.png)

![Varkha khóa hướng húc tại Giao lộ Khe Nứt](varkha.png)

Đã giảm khoảng cách bảng điều khiển bên phải để các nút nằm trọn màn hình laptop. Kiểm tra vùng hiển thị ở cả hai kích thước. Đã tắt nhịp nhấp nhô của đầu búa khi chọn giảm chuyển động. Kiểm tra hình chiếu của tám cụm cảnh vật tại 37 góc xoay với góc nghiêng 30°.

## Hiệu năng và hồi quy ở bản gốc

- Sau mỗi lần trở về phòng đầu trong ba lượt 2B trên Chromium SwiftShader, Three.js ghi nhận 311 tài nguyên hình học, 6 texture và 26 chương trình WebGL. Phép đếm ngắn này chưa đánh giá được rò rỉ bộ nhớ khi chơi lâu.
- Bản đóng gói trên Chromium 156, Intel UHD Graphics qua D3D11, 1366×768, vào phòng đầu rồi Dash. Sau 0,5 giây, đếm 237 khoảng giữa hai lần gọi `requestAnimationFrame` trong 4.001,6 ms, tương đương khoảng 59,2 lần/giây. Phân vị 95 là 16,8 ms. Mẫu chỉ phản ánh phòng đầu trên máy thử.
- 83 ca Node, gồm 16 chuỗi cổng với sát thương dàn dựng cùng 24 lượt điều khiển độc lập bên trên. Kiểm tra kiểu và đóng gói đạt. Vite cảnh báo gói JavaScript vượt 500 kB.
- Chromium có 6 ca chọn cổng, 28 ca giao diện và 5 ca trên bản đóng gói 2A cùng các chế độ cũ. Có kiểm tra tái đấu Varkha riêng, mất tiêu điểm, tạm dừng, tải lại và tài nguyên qua tám lượt 2A.

## Tái hiện

Dùng Node 22.12 trở lên và [thiết lập Playwright như đợt 2A](../kiem-tra-42/README.md#tái-hiện). Đặt biến môi trường `ANH_2B` trỏ tới thư mục ảnh nếu muốn chụp lại. Bản đồ nguồn ẩn phục vụ đầu dò của bộ thử 2A. Chạy lại lệnh build thông thường sau khi thử.

```sh
npm ci
npm run test:types
npm test
node --import tsx --test tests/journey-play.test.ts
node scripts/kiem-tra-cong.mjs
node scripts/kiem-tra-hanh-trinh.mjs
npm run build -- --sourcemap hidden
node scripts/kiem-tra-2a.mjs
npm run build
npm run preview
```
