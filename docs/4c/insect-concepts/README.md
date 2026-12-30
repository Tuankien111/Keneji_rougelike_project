# Keneji · Quái tầng 0

Demo 4C đã dùng mô hình 3D và hiệu ứng mới cho bảy quái thường và một tinh anh. Chỉ số, vùng trúng đòn và thời gian báo chiêu giữ nguyên.

## Ảnh từ bản dựng

![Bốn trận trong Demo 4C](playtest.png)

Hàng trên là phòng 1 và 6. Hàng dưới là phòng 11 và 13. Các ảnh này chụp trực tiếp trên bản đóng gói bằng Chromium. Dùng bảng test để vào thử từng phòng. Đội hình quái thường có thể khác theo lượt.

![Mô hình Three.js ở góc cận](models.png)

![Hiệu ứng Three.js ở góc cận](effects.png)

Hai bảng cận cảnh dùng chính mô hình và hiệu ứng của game trên nền trơn, ẩn thanh máu, đặt trước tư thế và thời điểm tung chiêu. Từng ô có độ phóng đại riêng. Kích thước vùng trúng đòn theo số liệu trong game.

## Bản vẽ tham khảo

[Bảng concept](floor-zero.png) được tạo bằng imagegen tích hợp với [prompt gốc](prompt.txt). Game dựng các khối giáp, chi và hiệu ứng bằng Three.js.

![Tám mẫu quái tầng 0](floor-zero.png)

## Nhìn hình dáng để đoán đòn

Các mẫu cùng có khớp chân màu than và một hạch hổ phách hình thoi. Chi tiết này gợi liên hệ giữa đàn quái ở Phố vỡ và nguồn nhựa sống trong Vườn ươm. Nhìn từ trên cao, mỗi loài có một bộ phận nổi bật gắn với cách tấn công.

| Quái | Dấu hiệu nhận dạng | Chuyển động đề xuất theo chiêu hiện có |
| --- | --- | --- |
| Húc Giáp | Bọ tê giác đỏ, sừng ngà chẻ ngọn | Ghì các chân trước, hạ sừng theo hướng lao. Khi khóa hướng, sừng ngừng xoay theo người chơi. |
| Gai Nhãn | Ve sầu một mắt, ba gai dài trên lưng | Gai dựng khi ngắm, cụp lần lượt theo từng viên đạn. Khi cả ba nằm xuống, người chơi biết đã có thể áp sát. |
| Khiên Thép | Bọ cuốn chiếu với hai mảnh giáp xanh lam che mặt | Khép giáp khi tiến. Sau cú húc, hai mảnh tách sang bên để lộ thân mềm trong 1,6 giây hở khiên. |
| Phóng Mìn | Bọ cạp đuôi cong ôm bầu nhựa cam | Đuôi cuộn lên, vẩy về điểm đặt mìn. Bầu nhựa tối đi khi mìn đã rời đuôi. |
| Liềm Gác | Bọ ngựa xanh, đôi liềm ngà lớn | Giơ hai liềm rồi chém lần lượt. Liềm còn lại giữ nguyên trục sau nhát đầu để người chơi nhận ra hướng nhát thứ hai. |
| Liềm Tốc | Dế săn màu vàng, chân sau gập cao | Ép thân sát đất khi áp sát. Chân sau duỗi nhanh và móc trước xòe ra khi chém. |
| Bào Tử | Bướm đêm tím, hai đốm mắt tròn trên cánh | Xòe cánh khi khóa vị trí. Đốm mắt co đồng bộ với vòng báo nổ trên sàn. Độ cao lơ lửng chỉ mang tính tạo hình. |
| Hộ Vệ Khe Nứt | Bọ kẹp kìm đen, vành tinh thể xanh ngọc | Chống hai chân trước khi dậm, dựng gai từ gốc ra ngoài trước đòn vành gai. Giữ tinh thể tối lúc thủ để dành ánh xanh sáng cho lúc giáp hở. |

## Bảng xem trước hiệu ứng

Ba bảng dưới đây là ảnh ý tưởng tĩnh từ imagegen tích hợp. [Prompt tạo ảnh](vfx-prompts.txt). Các vệt sáng minh họa chuyển động. Khi dựng trong game, vùng cảnh báo cần bám theo phạm vi sát thương trong mô phỏng.

![Húc Giáp, Gai Nhãn, Khiên Thép và Phóng Mìn](vfx-01-04.png)

Ba gai của Gai Nhãn bay nối đuôi theo một hướng khóa. Vệt xanh của Khiên Thép ôm sát mặt giáp. Vòng đỏ của Phóng Mìn cần hiện trước khi mìn vỡ.

![Liềm Gác, Liềm Tốc, Bào Tử và Hộ Vệ Khe Nứt](vfx-05-08.png)

Liềm Gác chém hai lần theo cùng trục. Vệt đầu mờ dần khi nhát ngược xuất hiện. Liềm Tốc chỉ để lại một nét móc ngắn. Bào Tử có vòng tím cố định dưới mục tiêu trước khi bùng lên thành hình cánh bướm.

![Đánh dấu, Dấu kép, Dậm giáp và Vành gai của Hộ Vệ Khe Nứt](vfx-warden.png)

Vòng cam báo đòn có thể ngắt. Ở 50% HP trở xuống, Dấu kép báo vị trí thứ hai sau khi vòng thứ nhất đã nổ. Dậm giáp phủ kín bán kính 3,4 m. Vành gai chỉ gây sát thương từ 2,4 m đến 5,6 m quanh Hộ Vệ, nên cần giữ phần sàn ở tâm trống.

## Cách thử trong game

Vào phòng 1 để so sánh hướng lao và hướng bắn. Ở phòng 6 và 13, giữ khoảng cách trung bình sau lần đánh dấu để dụ Hộ Vệ dùng Vành Gai. Lần kế tiếp, áp sát để xem Dậm Giáp. Khi Hộ Vệ còn nửa máu, di chuyển ngang để thấy dấu thứ hai xuất hiện phía trước hướng chạy.
