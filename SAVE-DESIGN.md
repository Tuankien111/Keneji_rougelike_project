# Keneji · Trạng thái trong một lượt chơi

[Phase 3](PHASE-03.md) bỏ kế hoạch tích lũy nguyên liệu và mua sức mạnh vĩnh viễn. Đổi hệ trên đồng hồ chỉ cập nhật phần xem trước. Nút **Sẵn sàng** chốt hệ và khởi tạo lượt. Mọi nâng cấp chỉ tồn tại trong bộ nhớ của lượt đó. Demo 4A giữ cả chỉ số chỉnh bằng bảng test. Nâng cấp từ cổng cộng tiếp trên các giá trị này. Chơi lại xóa cả phần đã chỉnh và phần thưởng.

## Vòng đời dữ liệu

| Thời điểm | Giữ lại | Khởi tạo hoặc thay đổi |
| --- | --- | --- |
| Bắt đầu lượt | Không mang theo sức mạnh của lượt trước | Chọn hệ, nhận thần binh, chỉ số gốc, hai lượt Dash và tài nguyên tương ứng. |
| Bắt đầu tầng | Hệ, chỉ số và nâng cấp đã nhận trong lượt | Đặt bộ đếm từng Uncommon về 0. Chặn Rare đã hiện ở tầng ngay trước. Nếu còn Rare hợp lệ và có phòng thưởng, chọn ngẫu nhiên một phòng trong số đó để hiện Rare. |
| Dọn phòng còn ải tiếp theo | HP còn lại, nâng cấp, đường đi và đội hình kế tiếp | Rút hai thưởng khác nhau, ghi nhận cả hai lần xuất hiện ngay khi mở cổng. Gắn một mã cho lần chọn. |
| Chọn cổng | Thông tin về cả hai thưởng đã hiện | Chỉ áp dụng nâng cấp được chọn một lần. Cả hai cổng cùng dẫn tới nơi đã định. |
| Qua phòng hoặc Vào thử trong 4A | HP, chỉ số đã chỉnh, thưởng đã chọn, Nhựa Sống, thời gian hồi Dash và kỹ năng | Nạp đầy Mana, hồi đầy Giáp của Earth theo mức tối đa hiện tại và cấp đủ 8 lông cho Aero. Trả búa về tay và dọn thực thể, hiệu ứng, thao tác cũ. Vào thử không cấp thưởng cho phòng bỏ qua. |
| Trạm 4A sau phòng 6 | Thưởng phòng 6 áp dụng trước khi hồi HP | Hồi tối đa 30% HP tối đa một lần mỗi lượt. Vào thử lại phòng 6 không hồi lần hai. |
| Hạ tinh anh trên tuyến 2B | Áp dụng nâng cấp thứ năm trước khi vào trạm | Hồi 30% HP tối đa như trạm 2B một lần, làm tròn và không vượt HP tối đa. Rời trạm để vào trận Varkha. |
| Kết thúc lượt | Chỉ giữ thông tin để hiển thị kết quả lượt vừa chơi | Thắng trận cuối hoặc gục không mở cổng. Chơi lại, khởi động lại hoặc tải lại sẽ bắt đầu lượt mới từ đồng hồ. |

Không cần tài khoản, máy chủ hay bản lưu sức mạnh trên máy. Nếu sau này lưu cài đặt hình ảnh hoặc âm thanh, tách chúng khỏi dữ liệu chiến đấu.

## Các tuyến tầng 0 trong [Phase 4](PHASE-04.md)

| Tuyến | Chọn trước Varkha | Sau Varkha | Sau boss cuối tầng 0 |
| --- | --- | --- | --- |
| Demo 3A cũ | 5 lần, vào trạm sau phòng 5 | Kết thúc lượt tại Varkha | Varkha là trận cuối của Demo 3A |
| Demo 4A · 14 trận, một tầng | 6 lần, vào trạm sau phòng 6 | Chọn lần 7 rồi vào phòng 8 cùng tầng | Kết thúc lượt, tổng 13 lần chọn |
| Tầng 0 · 14 trận, còn tầng 1 | Như trên | Như trên, giữ nguyên giới hạn theo tầng | Chọn lần 14, áp dụng thưởng rồi khởi tạo tầng 1 |

Lập danh sách phòng thưởng theo tuyến thực chơi trước khi xếp Rare. Trạm, hạ mini boss và đổi cảnh không đặt lại hạn mức. Varkha chỉ kết thúc nửa đầu của tuyến mới. Đòn tơ, trứng và quái nở không theo sang phòng 8.

## Khi mở rộng tới bốn tầng

[Thiết kế hành trình](HE-KY-NANG-VA-HANH-TRINH.md) áp dụng cho bản nhiều tầng trong tương lai. Demo 4A hiện kết thúc ở phòng 14 và chưa có F.

| Mốc | Cổng và nâng cấp | Elemental Zone (F) |
| --- | --- | --- |
| Bắt đầu tầng 0 hoặc vào tầng mới | Xét phòng thưởng và độ hiếm theo tầng mới. | Đánh dấu chưa dùng ở tầng này. Vẫn phải thỏa điều kiện tích trữ. |
| Kích hoạt F thành công | Giữ nguyên chỉ số và nâng cấp của lượt. | Đánh dấu đã dùng ngay khi thức tỉnh. Chỉ cho di chuyển, Dash né và Strike. |
| Đổi phòng hoặc vào trạm cùng tầng | Theo quy tắc vòng đời ở trên. | Giữ dấu đã dùng kể cả khi trạng thái thức tỉnh kết thúc. |
| Hạ boss tầng 0–2 | Mở hai cổng, tính vào tầng vừa hoàn thành. Chọn thưởng trước khi khởi tạo tầng kế tiếp. | Chỉ cấp lượt dùng mới khi thực sự sang tầng tiếp theo. |
| Tầng 3, DomoGon đổi giai đoạn | Vẫn cùng phòng, không hồi đầy theo quy tắc chuyển phòng. Cả tầng không có cổng hay suất Rare. | Giữ dấu đã dùng. Hai giai đoạn chia sẻ một lần kích hoạt. |
| Chơi lại | Xóa nâng cấp và bộ đếm theo lượt. | Xóa trạng thái thức tỉnh, tiến độ tích trữ và dấu đã dùng của lượt trước. |

Giới hạn số lần kích hoạt và lượng tích trữ là hai dữ liệu khác nhau. Cách tích trữ, thời lượng và việc giữ lượng tích trữ khi đổi phòng hoặc tầng còn chờ thiết kế.

## Các quy tắc cần bảo vệ

- **Phân biệt xuất hiện và nhận.** Mở cổng là lúc ghi nhận cả hai nâng cấp đã xuất hiện. Chỉ cộng chỉ số khi chọn. Tạm dừng, vẽ lại giao diện hay đổi kích thước cửa sổ phải hiện đúng cặp cũ và không tăng bộ đếm.
- **Chống nhận hai lần.** Chỉ chấp nhận một trong hai lựa chọn của đúng lần đang mở. Sau khi xác nhận, bỏ qua sự kiện nhấp đúp, phím bấm lặp và yêu cầu từ phòng trước.
- **Qua tầng.** Dùng hai giá trị riêng cho Rare đã hiện tầng trước và Rare đã hiện tầng này. Nếu tầng này không có Rare, tầng kế tiếp không bị chặn bởi Rare từ hai tầng trước. Nâng cấp đã đạt trần vẫn bị loại suốt lượt.
- **Qua phòng.** Tính chỉ số từ dữ liệu gốc và số lần đã nhận. Tránh cộng thưởng lại khi dựng phòng hoặc mở HUD. Ví dụ Điện còn 40/100 HP, nhận +25 HP thành 65/125. Nếu chọn ngay sau tinh anh, trạm hồi 38 để vào trận Varkha ở 103/125.
- **Tách thưởng và đường đi.** Xác định phòng và đội hình độc lập với lựa chọn thưởng. Khi dùng cùng dữ liệu kiểm thử cho hành trình, đổi lựa chọn hoặc đổi hệ không được làm thay đổi kết quả rút đội hình do số lần rút thưởng khác nhau.

## Kiểm tra chuyển trạng thái

1. Tầng 0 hiện Rare thêm Dash và HP. Chọn HP. Vẫn tính một lần HP, hết suất Rare tầng 0 và loại Rare thêm Dash ở tầng 1. Tầng 2 xét lại nếu chưa đạt trần.
2. Bỏ qua cùng một Uncommon ba lần trong tầng. Từ lần thứ tư không được đưa nó vào hai cổng. Sang tầng mới xét lại từ 0.
3. Chọn +35 Mana cho Điện khi đã tiêu gần hết Mana. Phòng kế tiếp bắt đầu với 110/110. Bắt đầu lượt khác bằng Gió phải mất cả chỉ số lẫn cổng Mana.
4. Dùng Gió nâng A.SPD từ 1,2 lên 2,45 qua năm lần chọn. Lần thứ sáu trên tuyến dài hoặc trong mô phỏng sẽ chạm trần 2,5. Qua phòng hoặc tầng vẫn giữ 2,5 và không hiện lại cổng A.SPD. Thử cổng CR ở 73% và 74%. Nếu bỏ qua, giữ nguyên CR và cho phép rút lại. Nếu chọn, cả hai trường hợp đều đạt 75% và cổng CR biến mất từ lần rút kế tiếp, kể cả khi sang tầng.
5. Bắn hết 8 lông trong một phòng. Chờ không tự thu. Kiểm tra chuột phải thu được lông và khi chuyển phòng không còn lông cũ bay về làm tăng số lông quá 8. Kiểm tra Băng vực, trứng và sát thương đốt cũng được xóa khi chơi lại.
6. Thử thua, thắng, chơi lại giữa trận, tải lại khi đang chọn thưởng và đổi hệ. Kiểm tra không mang HP, nâng cấp, lịch xuất hiện Rare hay mã chọn cũ sang lượt mới.
7. Ở tuyến mới, hạ Varkha rồi chọn cổng, xác nhận phòng 8 vẫn thuộc tầng 0 và giữ lịch Rare. Hạ boss cuối tầng 0 trong bản nhiều tầng, kiểm tra cặp cổng tính vào tầng 0. Chọn một thưởng, vào tầng 1 và xác nhận chỉ cộng đúng một lần. Thử tương tự khi vào tầng 3, nơi không còn cổng nào.
8. Khi có F, dùng trước trạm, thử dùng lại sau trạm và ở phòng boss cùng tầng. Kiểm tra sang tầng mới có thể dùng lại khi đủ tích trữ. Dùng ở giai đoạn đầu của DomoGon rồi thử lại ở giai đoạn hai, lần sau phải bị chặn.
