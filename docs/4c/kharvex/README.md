# Kharvex · Đại tướng tầng 0

[Issue #111](https://github.com/Tuankien111/Keneji_rougelike_project/issues/111) · [Cập nhật #113](https://github.com/Tuankien111/Keneji_rougelike_project/issues/113) · [Hướng dẫn](../../../HUONG-DAN-CHOI.md#phòng-14--kharvex-đao-dực) · [Thông số](../../../PHASE-04.md#bộ-đòn-thử-nghiệm)

Trong **Demo 4C**, chọn hệ rồi dùng **Bảng test → ★ 14 · Kharvex → Vào thử**. Để thử đúng sức mạnh sau 13 lần chọn thưởng, hãy đi từ phòng 1.

## Hai hình thái

Kharvex có cặp rìu đá đen, giáp nhiều lớp và các đường sáng xanh chạy dọc lưỡi. Ở 70% HP nó đổi thứ tự đòn. Ở 35% HP lớp giáp lưng tách ra, cánh bung trong 1,25 giây. Tốc độ di chuyển tăng 40%. Sau Liệt địa trảm và Song liềm là một cú Lao xuyên. Hãy để dành một lần Dash.

| Khóa điểm đáp | Lột xác | Vồ mồi sau khi mọc cánh |
| --- | --- | --- |
| ![Đường lướt và vòng vàng](base.jpg) | ![Hai càng mở, giáp vỡ](molt.jpg) | ![Cánh hổ phách mở rộng](wings.jpg) |

## Năm đòn

| Động tác | Tín hiệu |
| --- | --- |
| ![Cung đỏ cam quét rộng khi đáp](cut.jpg) | **Vồ mồi** · Mỗi lần áp sát đều ngắm lại. Nhát quét khi đáp phủ gần nửa vòng trước mặt và để lại Vết thương. Đếm đủ ba lần. |
| ![Tụ chữ X, sét chạy quanh thân](cross.jpg) | **Tụ Thập Tự Trảm** · Mảnh tím hút về hai càng, sét vàng bò quanh thân. Rời làn tím ngay, không chờ tới lúc phóng. |
| ![Chữ X pha lê tím bay kín làn](bolt.jpg) | **Thập Tự Trảm** · Lõi trắng, bốn nhánh pha lê và bốn lưỡi cong ở đầu. X rộng 5,6 m. Trúng đòn mất 60 HP, choáng 0,8 giây và nhận ba Vết thương. |
| ![Lưỡi đen trắng bổ xuống](chop.jpg) | **Bổ dọc** · Lưỡi mực đen ánh trắng bổ từ trên xuống, đá vỡ trồi dọc hai mép. |
| ![Dãy đá đen chạy theo làn đỏ](rift.jpg) | **Liệt địa trảm** · Nhát bổ chạy thẳng tới Keneji như dãy băng của Galacier. Trúng đòn mất 26 HP và chậm 30% trong 1 giây. |
| ![Lưỡi đỏ với vệt nhọn](rush.jpg) | **Lao xuyên** · Làn đỏ báo đường lao. Trúng đòn bị choáng 0,4 giây, có bốn sao vàng trên đầu Keneji. |
| ![Dải chém tím hồng, đuôi xanh](normal.jpg) | **Song liềm** · Hai nhát đổi bên, mỗi nhát vươn 2,82 m. Trúng đòn sẽ ngắt vận chiêu và khựng 4 bước (0,067 giây). Vùng đỏ báo nhát kế tiếp. |

Vệt chém dùng [shader nét cọ](../../../src/view/kharvex-slash.ts) riêng. Pha lê lấy từ dãy băng của Galacier rồi đổi màu, đá vỡ và bụi lấy từ Earth, sét lúc tụ lực lấy từ Thunder.

Ảnh chụp từ cảnh Three.js của phòng 14 trên Chromium với camera cận cảnh dành cho kiểm tra. Kịch bản điều khiển bước mô phỏng, tăng HP Keneji, đặt lại vị trí và đưa HP boss xuống 1.800 để chụp lột xác. Camera và chỉ số này không áp dụng trong bản chơi.

## Kiểm chứng

Bộ kiểm thử đạt 278/278. Kiểm tra kiểu và build đều đạt. Chromium và WebKit mô phỏng đạt các ca điều khiển cảm ứng, tạm dừng, xoay màn hình và vào hai phòng boss. Gói JavaScript 973,99 kB trước gzip, 301,31 kB sau gzip, còn cảnh báo kích thước của Vite.

Mỗi hệ được thử 8 lượt ở phòng 14 với 13 lần nhận thưởng không Rare. Các lượt dùng hạt giống từ 31 đến 731, cách nhau 100. Kịch bản kiểm tra cả hai đầu tròn của vùng Lao xuyên khi quyết định né. Kịch bản đi vòng đánh thường, đi ngang khỏi làn chữ X và Dash né nhát Song liềm thứ hai, Bổ dọc, Liệt địa trảm, Lao xuyên. Aero và Pyro còn Dash khi boss áp sát. Người chơi vào phòng với đầy máu.

| Hệ | Thắng |
| --- | ---: |
| Aero | 3/8 |
| Galacier | 5/8 |
| Thunder | 4/8 |
| Nature | 8/8 |
| Earth | 8/8 |
| Pyro | 3/8 |

Kịch bản thắng 31/48 lượt. Bảng ghi nhận mọi trận thắng, kể cả khi Kharvex bị hạ trước lúc dùng đủ năm chiêu. Bộ kiểm thử tự động riêng yêu cầu mỗi hệ thắng trong tối đa bốn hạt giống cố định và gặp đủ năm nhóm đòn ở trận thắng đầu tiên.

Cần thử trên điện thoại thật, kiểm tra độ dễ đọc khi chơi ở góc mặc định và đánh giá độ khó sau phòng 13. Đặc biệt nên thử Earth khi Giáp đã cạn và Aero khi còn ít HP. Tám lượt máy chơi mỗi hệ chưa đủ để kết luận cân bằng.
