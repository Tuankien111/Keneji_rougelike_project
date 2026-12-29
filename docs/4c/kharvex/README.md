# Kharvex · Đại tướng tầng 0

[Issue #111](https://github.com/Tuankien111/Keneji_rougelike_project/issues/111) · [Hướng dẫn](../../../HUONG-DAN-CHOI.md#phòng-14--kharvex-đao-dực) · [Thông số](../../../PHASE-04.md#bộ-đòn-thử-nghiệm)

Trong **Demo 4C**, chọn hệ rồi dùng **Bảng test → ★ 14 · Kharvex → Vào thử**. Để thử đúng sức mạnh sau 13 lần chọn thưởng, hãy đi từ phòng 1.

## Hai hình thái

Kharvex có cặp rìu đá đen, giáp nhiều lớp và các đường sáng xanh chạy dọc lưỡi. Ở 70% HP nó đổi thứ tự đòn. Ở 35% HP lớp giáp lưng tách ra, cánh bung trong 1,25 giây. Tốc độ di chuyển tăng 40%. Sau Địa chấn và Song liềm là một cú Lao xuyên. Hãy để dành một lần Dash.

| Khóa điểm đáp | Lột xác | Vồ mồi sau khi mọc cánh |
| --- | --- | --- |
| ![Đường lướt và vòng vàng](base.jpg) | ![Hai càng mở, giáp vỡ](molt.jpg) | ![Cánh hổ phách mở rộng](wings.jpg) |

## Năm đòn

| Động tác | Tín hiệu |
| --- | --- |
| ![Cú quét khi đáp](cut.jpg) | **Vồ mồi** · Mỗi lần áp sát đều ngắm lại. Chỉ nhát quét khi đáp mới trừ máu. Đếm đủ ba lần. |
| ![Chữ X](bolt.jpg) | **Kiếm khí chữ X** · Tránh làn tím. Hai lưỡi cong bay cùng nhau, gây sát thương một lần. |
| ![Vết nứt và vành tiếp theo](ring.jpg) | **Địa chấn** · Vết nứt màu vàng đánh dấu phần đất vừa vỡ. Vành đỏ sẽ nổ tiếp. Ra khỏi hình quạt hoặc đi ngược chiều sóng. |
| ![Lưỡi đỏ với vệt nhọn](rush.jpg) | **Lao xuyên** · Làn đỏ báo đường lao. Lưỡi đỏ và các tia kéo về sau đi cùng Kharvex. |
| ![Vệt quét xanh trắng](normal.jpg) | **Song liềm** · Hai nhát đổi bên, mỗi nhát vươn 2,82 m. Trúng đòn sẽ ngắt vận chiêu và khựng 4 bước (0,067 giây). Vệt xanh là đòn vừa đánh. Vùng đỏ báo nhát kế tiếp. |

Ảnh chụp từ cảnh Three.js của phòng 14 trên Chromium với camera cận cảnh dành cho kiểm tra. Kịch bản điều khiển bước mô phỏng, tăng HP Keneji, đặt lại vị trí và đưa HP boss xuống 1.800 để chụp lột xác. Camera và chỉ số này không áp dụng trong bản chơi.

## Kiểm chứng

Bộ kiểm thử đạt 271/271. Kiểm tra kiểu và build đều đạt. Chromium và WebKit mô phỏng đạt các ca điều khiển cảm ứng, tạm dừng, xoay màn hình và vào hai phòng boss. Gói JavaScript 962,89 kB trước gzip, 296,57 kB sau gzip, còn cảnh báo kích thước của Vite.

Mỗi hàng dưới đây là một lượt mô phỏng phòng 14 với 13 lần nhận thưởng không Rare, cùng hạt giống ngẫu nhiên và chiến thuật đi vòng đánh thường. Khi Dash sẵn sàng, kịch bản dùng nó để né nhát Song liềm thứ hai, làn chữ X và làn Lao xuyên. Aero có dùng thêm đòn phụ. Các phòng trước được đánh dấu hoàn tất, nên người chơi không bị mất máu trên đường tới boss.

| Hệ | Thời gian mô phỏng | HP còn lại |
| --- | ---: | ---: |
| Aero | 65,7 giây | 23/75 |
| Galacier | 44,0 giây | 59/175 |
| Thunder | 29,3 giây | 57/125 |
| Nature | 32,9 giây | 115/115 |
| Earth | 33,0 giây | 200/200 |
| Pyro | 61,4 giây | 58/100 |

Cần thử trên điện thoại thật, kiểm tra độ dễ đọc khi chơi ở góc mặc định và đánh giá độ khó sau phòng 13. Đặc biệt nên thử Earth khi Giáp đã cạn và Aero khi còn ít HP. Một lượt mỗi hệ chưa đủ để kết luận cân bằng.
