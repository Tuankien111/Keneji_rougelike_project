# Demo 4C · Kharvex trên Đỉnh tháp neo

[Thiết kế Phase 4](../../PHASE-04.md) · [Cách chơi](../../HUONG-DAN-CHOI.md) · [Công việc #87](https://github.com/Tuankien111/Keneji_rougelike_project/issues/87)

> Ảnh và số đo dưới đây thuộc bản gốc #87. Xem [tạo hình, năm đòn và các chuỗi sau lột xác](kharvex/README.md) của bản #111.

## Kế hoạch và phạm vi

1. Thay đội hình tạm ở phòng 14 bằng một trận đơn trên thang nâng 34 × 26 m. Giữ Varkha ở phòng 7 và 13 lần chọn thưởng. Các phòng 8–13 sẽ hoàn thiện ở 4D.
2. Dùng tư thế càng và cánh để báo hướng. Vùng báo dưới đất dùng cùng hình và tiến độ với va chạm. Dừng chuẩn bị đòn khi tạm dừng game. Băng vực kéo dài cả hoạt ảnh và thời gian phản ứng.
3. Thử từng chuỗi ở giữa sân, sát biên và góc. Kiểm tra riêng các tương tác kỹ năng, rồi đo sáu hệ sau 13 lượt thưởng hợp lệ, bỏ qua Rare.

## Vào trận

Chọn **Demo 4C**, chọn hệ và nhấn **Sẵn sàng**. Chơi cả tuyến hoặc mở **Bảng test → ★ 14 · Kharvex → Vào thử**. Nhảy phòng giữ HP, chỉ số và các nâng cấp. Mana hồi đầy, Earth hồi đầy Giáp và Aero nhận 8 lông. Các phòng bỏ qua không cấp thưởng. Boss bắt đầu đủ **5.600 HP** trong cả hai trường hợp.

### Đọc tín hiệu

![Vồ mồi có vòng tròn ở cuối làn](pounce.png)

**Trên 70%** · Nếu Keneji ở xa, Kharvex chạy vào tầm 9 m rồi khóa hướng Vồ mồi. Chỉ vòng tròn cuối làn gây sát thương. Khi ở gần, lách qua càng gập để tránh hai nhát Song liềm. Sau hai chuỗi ngắn, boss tìm cơ hội kết thúc bằng Bổ dọc.

![Cánh vàng mở về hướng bật ngang](side.png)

**Từ 70% đến trên 35%** · Sau Song liềm, cánh vàng mở về hướng Đảo sườn. Bước bật ngang 3 m không trừ HP. Boss khóa nhát móc khi đáp. Nếu đường bật bị chặn, nó bỏ cả bước bật và nhát móc.

![Bổ dọc đã khóa dải đỏ](chop.png)

**Từ 35% trở xuống** · Vồ mồi → Song liềm → Đảo sườn và móc → Song liềm → Bổ dọc. Khi hai càng cùng nâng, né ngang dải 4 × 1,8 m. Boss đánh hết nhát đã khóa. Mốc máu đổi chuỗi tiếp theo, không cắt ngang chuỗi hiện tại.

![Khớp vai sáng và lời nhắc phản công](stuck.png)

**Phản công** · Hở sườn 1,4 giây khi hết chuỗi ngắn hoặc khi địch thủ ra khỏi tầm. Kẹt càng 3,6 giây sau cú bổ, đủ thời gian vận Băng vực kể cả sau 0,32 giây khựng vì trúng cú bổ.

Ảnh lấy từ Chromium ở khung 1366 × 768. Kịch bản chụp làm giảm HP boss sau khi đã khóa cú vồ để ghi lại pha 2. Bản chơi không có nút bỏ pha.

## Đo riêng trận phòng 14

[Mô phỏng](../../tests/kharvex.test.ts) dùng hạt giống 31 để rút 13 cặp nâng cấp qua bộ điều khiển lượt. Kịch bản ưu tiên tốc đánh và sát thương, vào phòng 14 đầy HP, di chuyển vòng quanh boss và dùng Strike. Aero có thu lông. Aero và Pyro giữ khoảng cách khoảng 5 m, các hệ khác đánh gần. Thời gian tính từ lúc bắt đầu phòng, với 60 bước mô phỏng mỗi giây.

| Hệ | Thời gian hạ | HP còn lại |
| --- | ---: | ---: |
| Thunder | 22,9 giây | 101/125 |
| Galacier | 35,1 giây | 151/175 |
| Pyro | 63,4 giây | 84/100 |
| Aero | 66,2 giây | 75/75 |
| Earth | 27,1 giây | 200/200 |
| Nature | 31,5 giây | 115/115 |

Với 2.400 HP, Thunder kết thúc trận sau 10,7 giây. Chọn thử 5.600 HP để quan sát được nhiều chuỗi hơn. Chạy vòng liên tục vẫn rất hiệu quả. Thời gian giữa các hệ lệch gần ba lần. Cần đo lại bằng thao tác thật với HP mang từ phòng 13 trước khi chốt cân bằng. Mốc 180 giây trong dự toán 4E chưa được xác nhận.

### Tình huống kiểm tra riêng

- Đứng yên nhận cả chuỗi dài, Aero mất 68 HP và còn 7 HP. Từ giữa sân, sát mép phải và góc phải dưới, chịu nhát đầu rồi Dash sang trái và tiếp tục chạy giúp tránh nhát kế ở cả ba pha. Thử với một và hai lượt Dash sẵn sàng.
- Earth có thể chờ 0,25 giây rồi bước ngang tránh cú vồ. Sau [cập nhật kỹ năng](skills.md), cú húc gây sát thương nhưng không đẩy hay ngắt chuỗi của Kharvex. Thunder ném và thu búa được khi còn 5 Mana.
- Pyro trúng cả hai đợt mưa tên trong lúc hở sườn. Thiêu đốt tiếp tục qua mốc 70%. Nature gieo hạt được, không kéo hay trói boss. Thu lông và lốc Aero không gây thêm sát thương hoặc hất boss.
- [Kiểm tra trình duyệt](../../scripts/kiem-tra-hanh-trinh.mjs) đi qua trạm, Varkha, 13 lần thưởng và màn thắng bằng Dọn quái. Kịch bản này kiểm tra luồng chuyển phòng và tách riêng khỏi số đo giao tranh.
