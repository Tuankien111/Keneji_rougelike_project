# Demo 4B · Từ Phố vỡ đến Varkha

[Thiết kế Phase 4](../../PHASE-04.md) · [Hướng dẫn chơi](../../HUONG-DAN-CHOI.md) · [Kiểm thử](../../tests/phase-4b.test.ts) · [#83](https://github.com/Tuankien111/Keneji_rougelike_project/issues/83)

Mở `?encounter=run4b` hoặc link cũ `?encounter=run4a`. Chọn hệ, nhấn **Sẵn sàng** và bắt đầu phòng 1. Trong bảng test, **Vào thử** cho phép chuyển nhanh tới từng phòng, giữ HP và nâng cấp đang có. Bỏ qua phòng sẽ bỏ qua cả thưởng của phòng đó.

## Tiếp viện trong phòng thường

[Phản hồi #85](https://github.com/Tuankien111/Keneji_rougelike_project/issues/85) áp dụng cho phòng 1–5 và 8–12. Bắt đầu với 3–5 trong tổng 10–15 quái. Đội hình tiếp viện lấy từ các loại quái của chính phòng đó. Cứ hạ đủ ba con, tối đa ba vòng tím hiện ở những điểm trống ngẫu nhiên trong 0,8 giây. Nếu điểm bị chắn hoặc Keneji đến quá gần, vòng sẽ chuyển vị trí và báo lại. Đợt cuối chỉ gọi đủ số còn thiếu.

![Vòng tím tại ba vị trí tiếp viện và bộ đếm quái](reinforcements.png)

Thử dùng một đòn diện rộng hạ hết nhóm đầu. Cổng vẫn đóng trong lúc chờ. Dùng **Dọn quái** để bỏ qua các đợt còn lại khi kiểm thử nâng cấp. Các ảnh bố cục bên dưới được chụp trước khi thêm tiếp viện.

## Kế hoạch và cách thử

| Chặng | Thao tác nên thử | Kết quả |
| --- | --- | --- |
| 1–3 · Phố vỡ | Nấp sau xe, phá rào, đi đường vòng hoặc cắt qua hố sụt | Xe giữ nguyên. Rào vỡ từng đoạn. Mìn ở hai lối tắt thay nhau sáng rồi nổ. |
| 4–6 · Ga phủ tơ | Đợi đèn ray, dụ Húc Giáp lao vào dây, phá một ổ ở đầu dây, lách qua hai toa tàu | Ray báo trước một giây. Tơ cản quái lao. Keneji đi xuyên được nhưng chậm 25% khi tiếp xúc và trong 1,5 giây sau đó. Dash qua dây để tránh dính tơ. |
| Sau trận 6 | Nhận thưởng và kiểm tra HP tại trạm | Trạm hồi một lần 30% HP tối đa, không vượt mức đầy. Khi rời trạm có sáu nâng cấp nếu chơi từ đầu. |
| 7 · Varkha | Giữ khoảng cách trên 8 m trong 1,5 giây, né ngang sau khi thấy vạch tơ | Khi rảnh, Varkha khóa hướng 0,85 giây rồi bắn. Tơ hồi 7 giây, chỉ giảm 25% tốc chạy trong 1,5 giây. Dash vẫn hoạt động. |
| Sang phòng 8 | Đưa Varkha xuống 50% HP, phá trứng rồi hạ Varkha | Giáp kéo dài 5 giây. Ba trứng có 100 HP mỗi quả, trứng còn sống sẽ nở. Chọn cổng thứ bảy để vào Bờ tổ. |

Mìn và ray dùng mức 12 sát thương mỗi đợt của bẫy cũ. Hai lối lệch nhau hai giây, mỗi lối lặp sau bốn giây. Đèn chạy dọc ray trước khi toàn đoạn phóng điện. Cổng xuất hiện khi hết quái, lúc đó bẫy đã tắt. Phòng 14 vẫn dùng trận tạm. Kharvex thuộc 4C.

## Ảnh trong game

| Phố vỡ | Ga phủ tơ |
| --- | --- |
| [![Xe chắn một bên đường](room1.png)](room1.png) 1 · Trạm tiền tiêu | [![Đèn báo dọc ray](room4.png)](room4.png) 4 · Sân ga |
| [![Hai làn và rào cam](room2.png)](room2.png) 2 · Khu phong tỏa | [![Hai cặp ổ tơ](room5.png)](room5.png) 5 · Phòng điều độ |
| [![Hố sụt và hai lối tắt](room3.png)](room3.png) 3 · Đường vành đai | [![Vành giáp Hộ Vệ và hai toa tàu](room6.png)](room6.png) 6 · Chốt Khe Nứt |

[Phòng 7 khi vào sân](room7.png) · Ảnh dưới ghi lại lúc khóa hướng. Trong lần chụp này, kịch bản trình duyệt đặt Keneji ở góc xa để Varkha tự kích hoạt đòn.

![Đường tơ khóa hướng của Varkha](web.png)

## Kiểm chứng và phần cần chơi thử

- Chạy `node --import tsx --test tests/phase-4b.test.ts`. Sáu lượt mô phỏng điều khiển Keneji bằng di chuyển, ngắm và Strike, thêm thu lông cho Aero. Chỉ số test gồm 500 HP, 500% DMG, 170% SPD, A.SPD ×2,5, CR 75% và CD ×4. Cả sáu hệ đã đi qua trạm và vào được phòng 8.
- Các ca riêng dùng dọn quái và đòn kiểm thử để kiểm tra mốc ngủ đông, miễn sát thương, ba trứng và cổng. Từng hệ dùng Strike thật để phá ổ tơ. Kiểm tra trên Chromium ở 1366 × 768 và 1280 × 820 gồm đổi chế độ, đường dẫn cũ, bảng test, cổng và tâm ngắm.
- Cần chơi bằng chỉ số gốc để đánh giá nhịp độ. Mỗi lượt ghi hệ, HP còn lại khi vào trạm và khi hạ Varkha, phòng bị trúng đòn, tên đòn và số lần khó thấy tín hiệu. Tách trường hợp đã nhìn thấy nhưng né muộn. Chưa có số liệu từ người chơi cho mục này.
