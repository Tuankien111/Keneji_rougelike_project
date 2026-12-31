# Keneji · Sáu hệ, kỹ năng và hành trình bốn tầng

[Thiết kế #49](https://github.com/Tuankien111/Keneji_rougelike_project/issues/49) · [Lộ trình](KE-HOACH-ROGUELITE-WEB.md) · [Bản chơi được](docs/4a/README.md) · [Trạng thái lượt](SAVE-DESIGN.md)

**Demo 4A** có sáu hệ, 14 trận và 13 lần chọn nâng cấp. Qua Varkha ở phòng 7, người chơi chọn cổng để vào phòng 8. Trận 14 dùng đội hình tạm trong lúc chờ Kharvex ở 4C.

## Sáu hệ của Keneji

Đầu lượt, người chơi xem và đổi hệ trên đồng hồ trước khi nhấn **Sẵn sàng**. Keneji giữ hệ đã chọn và tích lũy sức mạnh qua các cổng trong lượt. Chơi lại sẽ trở về đồng hồ.

| Tên chuẩn | Tên tiếng Việt | Mã hiện tại | Vai trò và trang bị hiện có |
| --- | --- | --- | --- |
| **Pyro** | Lửa | `fire` | Pháp sư dùng Ignivar, đốt theo thời gian và hồi Mana khi đánh trúng |
| **Thunder** | Điện | `storm` | Đấu sĩ dùng Mijonia, chuyển giữa cận chiến và ném búa |
| **Galacier** | Băng | `ice` | Đấu sĩ đỡ đòn dùng cặp găng Frostmaul |
| **Aero** | Gió | `wind` | Xạ thủ cơ động dùng cánh Skyreaver và tám lông vũ, không dùng Mana |
| **Earth** | Đất | `earth` | Người đá dùng lõi Titanheart, húc đẩy và gây Rạn Nứt |
| **Nature** | Cỏ | `grass` | Đấu sĩ dùng roi dây leo gai Sylvaris, gieo hạt và tích Nhựa Sống |

Bảng trên dùng để đối chiếu tên. [Thứ tự trên đồng hồ](src/ui/watch.ts) vẫn là Pyro, Aero, Nature, Galacier, Earth, Thunder theo chiều kim đồng hồ từ vị trí 12 giờ.

## Quy chuẩn kỹ năng

| Nhóm | Thao tác | Chức năng |
| --- | --- | --- |
| **Strike** | Chạm chuột trái | Đòn đánh thường |
| **Dash-Strike** | Space rồi chạm chuột trái ngay sau cú lướt | Đòn đánh tiếp nối Dash |
| **Omega Strike** | Giữ chuột trái | Vận chiêu, thường là đòn mạnh nhất trong bộ cơ bản và thường tốn năng lượng |
| **Special** | Chạm chuột phải | Đòn đặc biệt, có thể gây hiệu ứng, đánh xa hoặc thu hồi vũ khí |

### Đối chiếu với sáu hệ đang chơi được

Xem [bảng chỉ số gốc và thông số từng chiêu](THONG-SO-KY-NANG.md).

| Hệ | Strike | Dash-Strike | Omega Strike | Special |
| --- | --- | --- | --- | --- |
| Pyro | Bắn mũi tên lửa | Bắn một mũi tên mạnh, lan sát thương trong bán kính 2 m | Tạo vòng lửa đốt địch gần, thả hoặc đủ 4 giây để quét cả sân và đốt mạnh 2 giây | Hai đợt mưa tên lửa cách nhau 0,8 giây tại cùng điểm ngắm |
| Thunder | Combo ba đòn búa, hồi 3 Mana mỗi địch trúng từng nhát | Đập búa gây choáng | Xoay búa, thả để hóa sét lao theo búa | Ném búa tạo bãi điện, bấm lại để thu |
| Galacier | Móc trái và phải luân phiên | Đập hai tay xuống đất, hất tung | Vận 3 giây, tiêu toàn bộ Mana để mở Băng vực 10 giây | Dựng dãy băng đến điểm ngắm, tối đa 13 m |
| Aero | Bắn một lông vũ | Lốc 10 m cuốn và hất, không gây sát thương hay tốn lông | Xếp lông thành quạt, thả để bắn hoặc tự bắn sau 2 giây | Thu lông, hất mỗi địch một lần và không gây sát thương |
| Nature | Quất roi phóng kiếm khí 8 m theo chuỗi bốn nhát | Đâm xuyên 7 m và gieo hạt | Bão kiếm bán kính 5 m theo Keneji trong 3 giây, cường hóa khi đủ Nhựa Sống | Roi 10 m gây sát thương và gieo hạt lên một địch, chỉ kéo và trói quái dưới tinh anh |
| Earth | Đấm kéo, vỗ ép rồi đập đất | Húc kèm cột đá, đẩy quái thường | Giậm ba lần, di chuyển chậm ở nhịp cuối | Húc 5 m, đẩy và làm choáng quái thường |

Áp dụng [quy tắc chí mạng và tốc độ đánh của Demo 3A](PHASE-03.md) cho các đòn hiện có. Tên nhóm kỹ năng không làm thay đổi chỉ số hay chi phí. Trong mã hiện tại, [special.ts](src/modules/special.ts) xử lý cú lao của Thunder, thuộc **Omega Strike**. Lệnh `secondary` từ [chuột phải](src/modules/player-input.ts) tương ứng với **Special**.

### Ba kỹ năng mở rộng trong tương lai

| Thao tác | Tên hoặc mã tạm | Thiết kế |
| --- | --- | --- |
| Giữ chuột phải | **Omega Special** | Tuyệt kỹ có uy lực rất lớn. Bộ chiêu và chi phí từng hệ còn mở. |
| Q | **[name#6]** | Triệu hồi một thực thể hỗ trợ. Chưa chốt tên, thực thể và hành vi. |
| F | **[name#7]** · Elemental Zone | Keneji thức tỉnh thành thực thể nguyên tố. Strike tăng mạnh cả sát thương lẫn hiệu ứng. Tên chiêu chính thức còn mở. |

### Elemental Zone

- Cần thời gian tích trữ trước khi kích hoạt. Mỗi tầng dùng tối đa **một lần**. Chuyển phòng trong cùng tầng hay chuyển giai đoạn của boss đều giữ trạng thái đã dùng.
- Trong lúc thức tỉnh, người chơi có thể **di chuyển, Dash để né và đánh bằng Strike**. Chạm trái ngay sau Dash vẫn chỉ được ra Strike. Khóa Dash-Strike, Omega Strike, Special, Omega Special, triệu hồi Q và kích hoạt F lần nữa.
- Ví dụ, dùng F đánh Varkha thì không thể dùng lại khi gặp boss cuối tầng 0. Sang tầng 1 có một lượt dùng mới khi đủ điều kiện tích trữ. Dùng F ở giai đoạn đầu của DomoGon sẽ hết lượt dùng cho cả trận.
- Băng vực của Galacier vẫn là **Omega Strike**. Trong 10 giây cuồng nộ của Băng vực, Galacier vẫn có thể dùng Special cường hóa. Cần chốt cách xử lý nếu hai trạng thái trùng nhau trước khi triển khai F.

## Hành trình từ mặt đất tới DomoGon

Một **lượt** đi qua bốn **tầng** đánh số 0–3. Mỗi tầng gồm các phòng. Một trận boss có thể đổi **giai đoạn** ngay trong cùng phòng. Các mốc **Phase** trong lộ trình chỉ tiến độ phát triển game.

Theo [kế hoạch sau Phase 3](PHASE-04.md), tầng 0–2 có 12–15 phòng chiến đấu mỗi tầng, gồm một mini boss và một boss cuối. Chia mỗi tầng thành nhiều cảnh, mỗi cảnh thay đổi cả địa hình lẫn cách xử lý giao tranh. Trạm tiếp tế tính riêng.

| Tầng | Bối cảnh và đối thủ | Trận boss |
| --- | --- | --- |
| **0 · Mặt đất** | Phố vỡ, ga phủ tơ, vườn ươm và bãi tiếp vận của bầy côn trùng. | **Varkha** thành mini boss phòng 7, giữ ngủ đông và ba trứng, dự kiến thêm tơ. Boss cuối phòng 14 (tên tạm **Kharvex**) áp sát tốc độ cao và nối chuỗi chém liên tục. |
| **1 · Chiến hạm không gian** | Keneji lên chiến hạm của địch, đối đầu các robot. | **Đại tướng robot** dùng kiếm, chém nhanh gây sát thương cao và tung liên tiếp các đòn quét diện rộng. |
| **2 · Tổng căn cứ** | Côn trùng tầng 0, robot tầng 1 và các sinh vật bậc cao hình người cùng xuất hiện. | **Một thanh niên đã thức tỉnh** giống Keneji, có bộ chiêu kết hợp cả sáu nguyên tố. |
| **3 · Trận cuối** | Chỉ có một phòng đánh boss. | **DomoGon** chiến đấu qua hai giai đoạn trong cùng trận. Tạo hình, bộ chiêu và điều kiện chuyển giai đoạn còn mở. |

**Cổng thưởng.** Demo 3A giữ năm lần chọn trước Varkha. Tuyến 14 trận của tầng 0 cho chọn sau Varkha và đi tiếp trong cùng tầng. Có 13 lần chọn nếu kết thúc lượt tại boss tầng 0. Trong hành trình đầy đủ, hạ boss tầng 0, 1 hoặc 2 vẫn còn ải tiếp theo nên mở hai cổng và tính lượt xuất hiện vào tầng vừa kết thúc. Chọn một thưởng rồi mới sang tầng. Tầng 3 không có phòng đủ điều kiện mở cổng, vì vậy không xếp suất Rare. Chuyển giai đoạn của DomoGon không nạp lại tài nguyên theo quy tắc sang phòng. Hạ DomoGon kết thúc lượt.

## Những điểm cần chốt trước khi phát triển

1. **Bộ chiêu.** Khi thêm Omega Special, phân biệt chạm và giữ chuột phải để một lần giữ không đồng thời ném búa, thu lông hoặc tung Special.
2. **Thức tỉnh.** Chốt cách tích trữ, phần tích trữ mang qua phòng hoặc tầng, thời lượng và hiệu ứng Strike từng hệ. Thử trường hợp Aero đã bắn hết lông hoặc Thunder đang để búa trên sân vì F khóa thao tác thu hồi. Xác định cách xử lý thực thể Q đã triệu hồi trước F.
3. **Quái và bản đồ.** Thử thông số bắn tơ và các chuỗi đòn Kharvex trong Phase 4. Chốt số phòng cụ thể, trạm nghỉ, tinh anh và mini boss riêng của tầng 1–2 sau khi đo nhịp tầng 0.
4. **Boss cuối.** Thiết kế hai giai đoạn của DomoGon sau khi phân biệt rõ cách đánh của hắn với đối thủ sáu hệ ở tầng 2.
