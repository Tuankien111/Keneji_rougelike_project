# Phase 3 · Sáu dạng của Keneji

**[Demo 3A](https://github.com/Tuankien111/Keneji_rougelike_project/issues/35) thay [2B](PHASE-02B.md) · Sáu hệ chơi được** · [Lộ trình](KE-HOACH-ROGUELITE-WEB.md) · [Checklist](CHECKLIST-PHASE.md) · [Trạng thái lượt](SAVE-DESIGN.md)

[Thiết kế sau Demo 3A](HE-KY-NANG-VA-HANH-TRINH.md) gọi Lửa là Pyro, Điện là Thunder, Băng là Galacier, Gió là Aero, Đất là Earth và Cỏ là Nature. Từ Phase 3F, đồng hồ hiển thị tên tiếng Anh. Tuyến đến Varkha là mốc tham chiếu cho nửa đầu tầng 0. [Phase 4](PHASE-04.md) đã chốt Varkha làm mini boss phòng 7 và boss cận chiến tốc độ cao ở phòng 14.

### [Hai chế độ chơi #59](https://github.com/Tuankien111/Keneji_rougelike_project/issues/59)

- **Demo 3A · Varkha** dùng một lượt xuyên suốt từ phòng 1–5 qua trạm tiếp tế đến Varkha. Cả sáu hệ dùng chung tuyến và giữ nâng cấp đến cuối lượt.
- **Phòng tập** thay sân 1A, dùng chung đồng hồ và bộ chiêu. Kỹ năng và Dash hồi ngay, Mana nạp đầy sau khi dùng. Giữ thời gian vận chiêu, hoạt ảnh, nhịp Strike, thao tác thu lông Aero và hồi Giáp Earth khi đánh trúng.

### Kế hoạch và phạm vi đã bàn giao trong Demo 3A

1. Ưu tiên Gió và nền tảng chỉ số. Giữ Điện làm mốc đối chiếu.
2. Thêm đồng hồ, xem trước sáu dạng, biến thân và bắt đầu lượt. [Đồng hồ mới](docs/3a-dong-ho/README.md) có thêm huy hiệu Cỏ và Đất chơi được từ 3F.
3. Đưa sớm phần cổng của 3B và bộ chiêu Gió của 3C vào cùng bản thử. Dùng một tầng sáu phòng. Kiểm tra nhiều tầng bằng mô phỏng quy tắc rút thưởng.
4. Thêm bảng chỉnh chỉ số và dọn quái, thử cả sáu hệ đến Varkha. [Hướng dẫn thử từng phòng](HUONG-DAN-CHOI.md). Bản phản hồi [#37](https://github.com/Tuankien111/Keneji_rougelike_project/issues/37) đưa bộ chiêu Băng và Lửa vào demo để cân bằng qua chơi thực tế.
5. [Bản cập nhật #41](docs/3a-lua/README.md) mở rộng sân phòng 1–5 lên 34 × 26 m. Số địch lần lượt là 3, 5, 6, 7, 8. Bẫy gai báo trước một giây, gây 12 sát thương một lần mỗi đợt và tắt khi hết địch. Khiên Thép xuất hiện từ phòng 1, Phóng Mìn từ phòng 2. Sân Varkha và các chế độ cũ giữ kích thước 26 × 20 m.

## 1. Trải nghiệm một lượt

1. Trước khi dịch chuyển tới phòng đầu, Keneji mở đồng hồ. Sáu huy hiệu cách nhau 60° trên vành tròn. Theo chiều kim đồng hồ từ vị trí 12 giờ lần lượt là Pyro, Aero, Nature, Galacier, Earth và Thunder. Trước khi chọn, trỏ vào một hệ đã mở để xem vai trò, thần binh và chỉ số khởi đầu. Sau khi chọn, tâm đồng hồ hiển thị huy hiệu và tên hệ.
2. Chọn hệ để xem Keneji với thần binh tương ứng. Có thể đổi hệ tự do đến khi bấm **Sẵn sàng**. Hệ đã chọn quyết định chỉ số, kỹ năng, tài nguyên và các nâng cấp hợp lệ trong lượt.
3. Sau mỗi phòng chiến đấu đã vượt qua mà vẫn còn ải tiếp theo, mở **hai cổng mang hai nâng cấp ngẫu nhiên khác nhau**. Chọn đúng một. Phần thưởng có hiệu lực ngay và tiếp tục qua các phòng sau.
4. Thắng hoặc thua đều kết thúc lượt. Khi chơi lại, mở đồng hồ và bắt đầu từ chỉ số gốc của hệ vừa chọn. Không có tiền nâng cấp, cửa hàng mua chỉ số hay yêu cầu tích lũy để mở hệ. Phối hợp hai nguyên tố là hướng phát triển sau này.

| Mốc trên tuyến hiện có | Bản 2B | Kế hoạch Phase 3 |
| --- | --- | --- |
| Trước phòng 1 | Mặc định dùng búa, 70 Mana | Chọn hệ trên đồng hồ, trang bị thần binh |
| Sau từng phòng 1–4 | Ba cổng theo các nhánh cố định | Mỗi phòng rút hai nâng cấp, chọn một |
| Sau tinh anh phòng 5 | Vào thẳng trạm tiếp tế | Chọn một trong hai cổng rồi vào trạm |
| Trạm tiếp tế | Hồi HP một lần | Giữ trạm hồi HP, không mở thêm cổng thưởng |
| Hạ Varkha ở cuối lượt hoặc gục | Tổng kết | Tổng kết, chơi lại từ đồng hồ |

Mỗi phòng chiến đấu là một round. Mỗi tầng có một hoặc nhiều phòng. Một lượt có thể đi qua nhiều tầng. Trong Demo 3A, dùng tuyến 2B để kiểm tra các quy tắc của một tầng. Hai cổng chỉ quyết định nâng cấp. Phòng và đội hình quái tiếp theo được xác định độc lập.

Trên tuyến này, một lượt thắng có **5 lần chọn, 10 lần hiển thị nâng cấp và 5 nâng cấp được nhận**. Nếu sau này boss kết thúc một tầng nhưng vẫn còn ải trong cùng lượt, phòng đó vẫn có thưởng. Khi ấy tính lần xuất hiện vào tầng vừa đánh xong.

## 2. Chỉ số khởi đầu

| Hệ | HP | Mana | DMG | Sát thương cơ bản | CR | CD | SPD | Tốc độ đi | A.SPD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nature | 90 | 75 | 85% | 17 | 5% | ×1,5 | 125% | 6,25 m/s | 1,25 |
| Earth | 175 | Dùng 50 Giáp | 125% | 25 | 2% | ×1,5 | 70% | 3,5 m/s | 0,8 |
| Điện | 100 | 75 | 100% | 20 | 2% | ×1,5 | 100% | 5 m/s | 1 |
| Băng | 150 | 75 | 150% | 30 | 2% | ×1,5 | 75% | 3,75 m/s | 0,75 |
| Lửa | 75 | 75 | 75% | 15 | 2% | ×1,5 | 100% | 5 m/s | 1 |
| Gió | 75 | Không dùng | 75% | 15 | 4% | ×1,5 | 150% | 7,5 m/s | 1,2 |

- **DMG** lấy 100% bằng 1/3 HP Gai Nhãn. [Gai Nhãn hiện có 60 HP](src/game/shooter.ts), nên giá trị chuẩn **cố định là 20 ở mọi tầng**, kể cả khi quái ở tầng sau mạnh hơn. Sát thương cơ bản trong bảng chưa gồm hệ số chiêu, chí mạng hoặc giảm sát thương của mục tiêu.
- **CR** là xác suất chí mạng, tối đa **75%**. **Chỉ đòn đánh thường được chí mạng.** Khi chí mạng, nhân sát thương với **CD**. Ví dụ đòn thường đầu tiên của Điện gây 20, chí mạng gây 30 trước giảm sát thương. Sát thương theo thời gian như đốt và nhiễm điện không chí mạng.
- **SPD** chỉ thay đổi [tốc độ di chuyển](src/modules/player.ts). **A.SPD** chỉ thay đổi [nhịp đánh thường](src/modules/attacks.ts), lấy nhịp hiện tại làm 1 và giới hạn ở **2,5**. Hệ số 1,2 của Gió đã có trong bảng, không nhân lần thứ hai khi trang bị cánh.
- Nâng SPD hay A.SPD vẫn giữ nguyên thời gian vận chiêu, khoảng chờ ném lại búa 1 giây và các thông số Dash. Hai nâng cấp Rare về Dash hoạt động riêng.

### Phân loại đòn theo thao tác

Chỉ đòn tấn công bằng **một lần chạm nhanh chuột trái** mới được xét chí mạng và tăng nhịp đánh theo A.SPD. Áp dụng cùng quy tắc cho cả sáu hệ.

| Thao tác | Ví dụ | Có thể chí mạng | Hưởng A.SPD |
| --- | --- | --- | --- |
| **Strike** · Chạm chuột trái | Từng đòn quật búa trong combo Điện, bắn lẻ một lông của Gió, móc bằng găng băng hoặc bắn cầu lửa | Có | Có |
| **Dash-Strike** · Chạm chuột trái ngay sau Dash | Cú đập của Điện hoặc Băng, đâm của Nature, húc của Earth | Có | Có |
| **Dash-Strike** · Aero | Lốc xoáy chỉ khống chế | Không | Không |
| **Omega Strike** · Nhấn giữ chuột trái | Vận chiêu lao theo búa, bắn quạt của Gió khi thả hoặc tự bắn | Không | Không |
| **Special** · Chuột phải | Ném và thu búa, thu lông vũ | Không | Không |

Khi Gió chỉ còn một lông, **nhấn giữ** để bắn quạt vẫn được tính là vận chiêu. Đòn này không thể chí mạng và không hưởng A.SPD. Với Dash-Strike, A.SPD không thay đổi thời gian lướt, hồi Dash hay khoảng thời gian cho phép chạm trái sau Dash.

## 3. Thần binh và lối đánh

### Điện · Mijonia

Đấu sĩ toàn diện, chuyển linh hoạt giữa cận chiến và đánh xa. Mijonia là cây búa đang gọi là Mjölnir trong mã và hướng dẫn 2B. Đầu búa bằng thép sẫm với họa tiết vàng trên cả hai mặt, cán quấn da và quai đeo. Sét vàng đánh vào từng địch bị mất máu trực tiếp. Khi lao theo búa, Keneji hóa sét tới điểm đáp rồi hiện lại giữa các nhánh điện. Giữ combo ba đòn, Dash-Strike, ném và thu búa, bãi điện, vận chiêu và lao theo búa.

- Mỗi nhát Strike hồi 3 Mana cho từng mục tiêu bị mất máu, tối đa bằng trần hiện tại. Dash-Strike, ném, thu búa, lao và nhiễm điện không hồi Mana.
- Búa ném xuống đất tạo bãi có viền sét vàng. Bãi chỉ gây hiệu ứng khống chế. Đòn trượt, đòn bị chặn hết sát thương và nút Dọn quái không gọi sét.
- Sau cú lao, địch nhiễm điện giữ vòng xanh và hai nhịp điện cũ, có thêm tia vàng chạy quanh thân. Mỗi nhịp sát thương theo thời gian chỉ phát hiệu ứng nhỏ.
- Khi chưa nâng cấp và không chí mạng, đối chiếu combo 20/25/35, Dash-Strike 20, ném đi 28, thu về 14 và vùng mạnh của cú lao 40. Giữ tỉ lệ sát thương của từng chiêu khi DMG thay đổi.
- Chờ 1 giây từ khi búa về tay mới ném lại. Lao tốn 35 Mana, dùng hai lần từ 75 còn 5. Giữ vòng ngắm xanh khi trỏ lên Varkha.

### Băng · Frostmaul

[Hiệu ứng Galacier](docs/3a-galacier/README.md) · Mảnh băng bay theo găng, trụ lớn đánh dấu Dash-Strike. Ấn tuyết dưới chân báo tiến độ vận chiêu. Vòng tinh thể lúc đủ 3 giây chỉ báo Băng vực bắt đầu. Trong cuồng nộ, hơi lạnh cuộn theo Strike và dãy Special. Vệt nứt khi đánh trúng chia ba mức theo sát thương thực nhận, với hai mốc 20 và 50.

- Móc trái, phải luân phiên bằng găng. Vệt lạnh quét ngang, tầm ngoài 2,82 m tính từ tâm Keneji. Mỗi cú chỉ gây sát thương một lần trên từng địch.
- Chạm trái ngay sau Dash để đập hai tay xuống đất, gây ×1,25 sát thương và hất tung. Chuột phải dựng dãy tinh thể từ Keneji đến điểm ngắm, tối đa 13 m. Mỗi địch dọc đường nhận sát thương và bị hất tung một lần. Bình thường, dãy rộng 1,64 m và gây ×0,45 sát thương. Nếu bấm phải trong 10 giây cuồng nộ, dãy rộng 2,46 m, cao gấp 1,5 lần và gây 100% sát thương cơ bản sau thưởng Mana. Kích thước và sát thương được xác định lúc bấm, kể cả khi cuồng nộ kết thúc giữa đường. Hồi 3 giây, không tốn Mana.
- Giữ trái 3 giây khi còn Mana. Khi game nhận diện vận chiêu, sát thương nhận vào giảm 50%. Thả sớm hoặc Dash sẽ hủy. Khi đủ thời gian, tiêu hết Mana và tạo Băng vực toàn sân trong 10 giây.
- Khi Băng vực hoạt động, Keneji vào cuồng nộ, giáp đổi sang trắng xanh, găng lớn hơn và tinh thể xoay quanh người. Băng vực giảm dần tốc độ di chuyển và nhịp tấn công của địch, từ chậm 30% lên chậm 90%. Keneji đánh thường nhanh gấp đôi. Cộng nửa số Mana đã tiêu vào sát thương cơ bản trước khi nhân hệ số chiêu. Ví dụ tiêu 100 Mana đổi đòn 30 thành 80.

### Lửa · Ignivar

[Omega Strike trong Phòng tập](docs/3a-vine-pyro/pyro.webp) · [Cầu lửa và mưa tên](docs/3a-lua/pyro.webp)

- Cầu lửa có lõi trắng vàng, đuôi đỏ cam và tàn lửa. Khi chạm địch hoặc vật cản, vụ nổ tắt dần thành khói. Vụ nổ chỉ là hiệu ứng hình ảnh.
- Ấn lửa đánh dấu vùng mưa tên xuyên suốt hai đợt. Mũi tên rực sáng theo hướng rơi, mặt đất lóe lên khi tên chạm sân.
- Khi vận Omega Strike, ấn lửa hiện dưới chân Keneji và một vòng lửa mảnh lớn dần. Bán kính thiêu đốt luôn là 2,95 m từ lúc vòng xuất hiện. Khi thả, ấn tắt và các ngọn lửa tỏa ra mọi hướng. Địch trúng sóng có ngọn lửa lớn hơn khi bị đốt thường.

Pyro mặc áo choàng đỏ viền vàng dài tới chân, có mũ trùm đầu. Giữ mặt nạ, áo giáp bên trong và gậy Ignivar.

- Chạm trái bắn cầu lửa gây ×0,65 sát thương trực tiếp. Chuột phải khóa một vùng bán kính 3,15 m tại điểm ngắm. Mưa tên rơi ở giây 0,4 và 1,2. Mỗi đợt gây ×0,65 sát thương. Cả chiêu tốn 15 Mana và hồi 4 giây.
- Giữ trái tiêu 30 Mana một lần, tạo vòng lửa bán kính 2,95 m di chuyển cùng Keneji và đốt địch ở gần. Thả hoặc giữ đủ 4 giây để phát sóng từ vị trí hiện tại. Sóng quét toàn sân với tốc độ 24 m/s, gây ×1,4 sát thương một lần mỗi địch. Hồi 7 giây từ khi phát sóng. Dash hoặc đòn nặng ngắt vòng đang hoạt động và bắt đầu hồi chiêu.
- Cầu lửa, mưa tên và sóng lửa hồi 3 Mana mỗi mục tiêu trúng trực tiếp. Đốt thường kéo dài 3 giây, gây 2 cộng 1,2% HP tối đa mỗi 0,5 giây, tối đa 14 mỗi nhịp trước giảm sát thương. Vòng Omega để lại đốt trong 2 giây. Sóng lửa tăng mức đốt lên ×1,75 trong 2 giây, tối đa bốn nhịp. Đốt không cộng dồn, không hồi Mana, không chí mạng. Bắn thường chỉ làm mới thời lượng đốt thường.
- [Thử nghiệm 4C](docs/4c/elemental-vfx/README.md) · Dash-Strike bắn một mũi tên gây sát thương trực tiếp và lan, không gây đốt, không chí mạng và không thay đổi Mana.

### Nature · Sylvaris

[Roi dây leo gai](docs/3f/nature-whip.png) · [Special](docs/3a-vine-pyro/nature.webp) · [Strike](docs/3f/nature-strike.png) · [Dash-Strike](docs/3f/nature-dash.png) · [Omega Strike](docs/3f/nature-storm.png)

- **Sylvaris** là roi dây leo gai. **Strike** quất roi phóng kiếm khí hình lưỡi liềm 8 m theo hướng ngắm. Bốn nhịp gây lần lượt 100%, 100%, 120%, 150% sát thương cơ bản. Mỗi nhát xuyên nhiều mục tiêu, mỗi mục tiêu chỉ trúng một lần. Mỗi nhát trúng hồi 2 Mana và thêm một tầng Nhựa Sống.
- **Nhựa Sống** tăng 5% tốc đánh mỗi tầng, tối đa năm tầng và giới hạn A.SPD 2,5. Từ nhát đạt năm tầng, mỗi Strike trúng hồi 2 HP. Sau 4 giây hụt nhịp, mất một tầng rồi giảm mỗi giây một tầng.
- **Dash-Strike** đâm xuyên 7 m theo vệt lá, gây 140% sát thương và gieo hạt. **Special** quăng roi tới một mục tiêu gần điểm ngắm trong 10 m. Tốn 15 Mana và hồi 4 giây kể cả khi hụt. Đòn trúng gây 80% sát thương và gieo hạt. Quái thường bị kéo về gần Keneji, bị trói và choáng 1,5 giây tính từ lúc trúng. Tinh anh và boss chỉ nhận sát thương và hạt. Trong 5 giây, Strike trúng mục tiêu có hạt kích nổ một lần, gây thêm 60% trong bán kính 2 m.
- **Omega Strike** tốn 30 Mana, hồi 6 giây tính từ lúc tung chiêu. Giữ rồi thả hoặc tự tung sau 2 giây. Keneji tự quất roi tạo bão kiếm bán kính 5 m trong 3 giây. Được di chuyển và Dash, các đòn khác tạm khóa. Bão đi theo Keneji và kiểm tra lại mục tiêu mỗi 0,25 giây, tổng cộng 12 nhịp. Mỗi nhịp gây 40–75% sát thương cơ bản tùy thời gian vận. Đủ 5 tầng Nhựa Sống sẽ tiêu hết, cộng 25 điểm phần trăm mỗi nhịp. Phòng tập cho dùng lại ngay khi bão kết thúc.

### Earth · Titanheart

- **Giáp Địa Tầng** nạp đầy đầu phòng. Khi còn Giáp, giảm 15% sát thương trước khi trừ Giáp rồi mới trừ HP. Giáp chống ngắt do quái thường. Strike trúng hồi 3 Giáp một lần mỗi đòn.
- **Strike** đấm kéo quái phía trước, vỗ hai tay ép mục tiêu vào giữa rồi chụm hai nắm tay thành búa đập đất. Hệ số lần lượt là 100%, 110%, 160%. Hai đòn đầu có tầm 3,25 m. Tinh anh và boss miễn kéo. Cú đập tạo sóng bán kính 3,9 m quanh Keneji. Cú đập và Dash-Strike gây Rạn Nứt trong 5 giây, mỗi tầng tăng 8% sát thương nhận từ Earth, tối đa ba tầng.
- **Dash-Strike** húc kèm một dãy cột đá trồi lên trong tầm 3,25 m theo hướng ngắm, gây 150% sát thương, đẩy quái thường tới 3 m. Va tường gây thêm 50% và choáng 0,75 giây.
- **Special** húc thẳng 5 m trong 0,4 giây, dừng ở biên và vật cản. Mỗi địch trúng một lần, nhận 60% sát thương. Quái thường bị đẩy tới 3 m và choáng 0,75 giây. Tinh anh và boss miễn đẩy và choáng. Hồi 5 giây.
- **Omega Strike** tự bắt đầu sau khi giữ trái khoảng 0,18 giây. Tiêu tối đa 30 Giáp, cộng nửa số Giáp đã tiêu vào sát thương cơ bản. Ba cú giậm cách nhau 0,4 giây, lần lượt gây 70%, 90%, 140% giá trị đó trong bán kính 3,9 m, 6,5 m và 9,1 m. Hai nhịp đầu tại chỗ, nhịp cuối cho phép di chuyển ở 50% tốc độ. Không Dash hay dùng chiêu khác trong chuỗi. Hồi 8 giây.

### Gió · Skyreaver

Xạ thủ cơ động, vừa di chuyển vừa tấn công từ xa. Đôi cánh sau lưng giúp Keneji lơ lửng. Khung cơ khí sẫm màu ánh xanh ngọc có hai lõi phát sáng và **8 lông vũ** tạo từ gió, mỗi bên bốn lông. Chỉ lông vũ rời khung khi tụ lực hoặc bắn. HUD thể hiện số lông sẵn sàng thay cho thanh Mana.

| Thao tác | Hành vi |
| --- | --- |
| Chạm chuột trái | Tốn một lông, bắn theo hướng vòng ngắm, tầm bắn toàn bản đồ. |
| Dash rồi chạm trái | Vỗ cánh tạo lốc bay tối đa 10 m theo hướng ngắm, dừng ở vật cản hoặc biên sân. Cuốn và hất tung mỗi địch có thể khống chế một lần trong 0,6 giây. Không gây sát thương, không tiêu lông và dùng được khi hết lông. |
| Chuột phải | Thu tất cả lông đã bắn. Mỗi lông liên tục đổi hướng theo vị trí hiện tại của Keneji như lúc thu Mijonia. |
| Giữ rồi thả chuột trái | Bắt đầu với một lông, thêm một lông mỗi 0,25 giây. Thả để bắn số lông đã vận cùng lúc theo hình quạt, tối đa bằng số lông sẵn sàng. |
| Giữ đủ 2 giây | Tự bắn toàn bộ lông còn sẵn sàng một lần. Thả nút sau đó không phát sinh đợt bắn thứ hai. |

**Số lông khi thả.** Với thời gian giữ `t` tính bằng giây từ lúc nhấn nút, số lông bắn ra là `min(số lông sẵn sàng, 1 + floor(t / 0.25))`. A.SPD không làm ngắn các mốc dưới đây.

| Thời gian giữ (giây) | 0 | 0,25 | 0,50 | 0,75 | 1,00 | 1,25 | 1,50 | 1,75 | 2,00 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Có đủ 8 lông | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | Tự bắn 8 |
| Còn 3 lông | 1 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | Tự bắn 3 |

Từng lông bay từ lưng đến trước mặt và xếp thành quạt. Đủ 8 lông ở giây 1,75, có thể thả ngay hoặc chờ đến giây thứ 2. Giữ góc giữa hai lông liên tiếp là 0,15 radian. Quạt đủ 8 lông rộng 1,05 radian (khoảng 60°).

**Sát thương.** Mỗi lông lượt đi gây 75% sát thương cơ bản cho cả bắn lẻ và bắn quạt. Ở chỉ số khởi đầu, một lông gây 15 × 0,75 = 11,25 sát thương trước chí mạng và giảm trừ. Cả 8 lông cộng lại bằng 90 nếu đều trúng, tương đương bộ 6 lông cũ. Khi nâng DMG lên 85%, mỗi lông gây 12,75 và cả bộ gây 102. Chỉ bắn thường mới có thể chí mạng.

**Cánh và vệt gió.** Tám lông xanh ngọc có mũi nhọn, uốn dần từ gốc tới ngọn. Mỗi lông đang bay có mũi gió sáng và ba dải gió xoắn vào nhau, giống nhau ở bắn lẻ và bắn quạt. Khi lông chạm biên hoặc vật cản, vệt tan trong khoảng 0,25 giây. Khi lông quay về, vệt ngắn và mảnh hơn. Trong lúc tụ, gió cuộn vào quanh Keneji và dày dần theo số lông.

**Đường bay và thu hồi.** Lượt đi xuyên qua quái, dừng ở vật cản hoặc biên sân và chờ thu. Trong phòng, chỉ bấm chuột phải mới thu lông. Hết lông thì không bắn được và không tự thu. Sang phòng chiến đấu mới, Keneji có lại đủ 8 lông.

**Thu lông.** Lông về không gây sát thương. Mỗi đợt thu hất nhẹ mỗi quái có thể bị khống chế một lần trong 0,24 giây, kể cả khi lông chạm lần lượt.

Mỗi lông chỉ ở một trạng thái tại một thời điểm. Tổng số lông sẵn sàng, đang bay ra, chờ thu và đang bay về luôn bằng 8. Thử thu khi đang chạy hoặc Dash, thu liên tiếp và bắn lúc hết lông.

## 4. Chín nâng cấp dùng chung

Aero và Earth bỏ cổng Mana. Earth có cổng Địa tầng thay thế, tăng 15 Giáp tối đa, thuộc Uncommon và xuất hiện tối đa ba lần mỗi tầng. Loại nâng cấp đã chạm trần trước khi rút.

| Độ hiếm | Nâng cấp | Hiệu lực khi nhận |
| --- | --- | --- |
| Rare | #1 · Thêm lượt Dash | +1 lượt, từ 2 lên tối đa 3. |
| Rare | #2 · Bỏ khoảng chờ Dash | Từ 0,5 giây xuống 0. Phải hoàn thành cú lướt trước, từng lượt vẫn hồi độc lập sau 1,5 giây. |
| Uncommon | #3 · HP | +25 HP hiện có và +25 HP tối đa. |
| Uncommon | #4 · Mana | +35 Mana tối đa. Hồi đầy theo mức mới khi vào phòng chiến đấu tiếp theo. |
| Uncommon | Địa tầng · Earth | +15 Giáp tối đa. Hồi đầy khi sang phòng. |
| Common | DMG | +10 điểm phần trăm sát thương cơ bản, tương đương +2 trước hệ số chiêu. |
| Common | CR | +3 điểm phần trăm xác suất chí mạng, tối đa 75%. |
| Common | CD | +0,25 vào hệ số sát thương chí mạng. |
| Common | SPD | +25 điểm phần trăm tốc độ di chuyển, tương đương +1,25 m/s theo mốc hiện tại. |
| Common | A.SPD | +0,25 vào hệ số tốc độ đánh thường, tối đa 2,5. |

Cộng thẳng từng nâng cấp vào chỉ số. Ví dụ nếu Gió lần lượt nhận mỗi Common một lần qua năm phòng, DMG từ 75% lên 85% (sát thương cơ bản từ 15 lên 17, mỗi lông từ 11,25 lên 12,75), CR từ 4% lên 7%, CD từ ×1,5 lên ×1,75, SPD từ 150% lên 175% và A.SPD từ 1,2 lên 1,45.

Khi A.SPD đạt 2,5, loại nâng cấp này khỏi các lần rút sau trong lượt. Từ chỉ số ban đầu, Nature cần 5 lần nâng, Gió, Điện và Lửa cần 6 lần, Băng và Earth cần 7 lần. Gió đạt 2,45 sau 5 lần chọn và chạm trần 2,5 ở lần thứ 6. Muốn thử đủ số lần cần mô phỏng nhiều tầng hoặc dùng bảng test.

**Cổng CR.** Khi CR dưới 75%, cổng CR vẫn có thể xuất hiện. Nếu được chọn, tính `CR mới = min(75%, CR hiện tại + 3 điểm phần trăm)`. Gió từ 73% lên 75% (+2 điểm), Điện, Băng và Lửa từ 74% lên 75% (+1 điểm). Khi đã đạt 75%, loại cổng CR từ lần rút tiếp theo đến hết lượt. Nếu người chơi bỏ qua cổng khi còn dưới trần, cổng vẫn có thể xuất hiện lại.

### Cách tạo đúng hai cổng

1. **Khi vào tầng**, liệt kê các phòng chiến đấu có thưởng. Loại Rare đã hiện ở tầng liền trước, kể cả khi người chơi bỏ qua. Nếu còn Rare hợp lệ và có phòng thưởng, chọn ngẫu nhiên một phòng để hiện đúng **một** Rare trong toàn tầng. Nếu hết Rare hợp lệ, bỏ suất đó. Không thay bằng một nâng cấp đã chạm trần.
2. **Khi dọn phòng**, nếu đến phòng đã định thì dành một trong hai vị trí cho một Rare hợp lệ. Gộp Common và Uncommon hợp lệ vào một danh sách. Rút ngẫu nhiên cho từng vị trí còn lại, **mỗi nâng cấp có cơ hội ngang nhau**. Bỏ mục vừa rút khỏi danh sách của lần chọn này trước khi rút tiếp. Mỗi Uncommon được xuất hiện tối đa **ba lần riêng cho từng nâng cấp trong một tầng**. Common luôn tham gia danh sách rút khi hợp lệ, không giới hạn số lần theo tầng.
3. **Khi mở cổng**, hai nâng cấp phải khác nhau. Một nâng cấp có thể lặp lại ở phòng sau nếu còn hợp lệ. Ghi nhận cả hai lần xuất hiện, kể cả nâng cấp không được chọn. Không rút lại khi tạm dừng hoặc mở lại giao diện.
4. **Khi chọn**, áp dụng đúng một thưởng. Không thay đổi đường đi hoặc đội hình. Sau tinh anh, tính HP mới rồi mới hồi ở trạm. Khi sang tầng, giữ sức mạnh và đặt lại các giới hạn theo [vòng đời dữ liệu](SAVE-DESIGN.md).

**Ví dụ xác suất.** Nếu còn 5 Common, HP và Mana, mỗi mục có xác suất 1/7 ở lần rút đầu từ danh sách này. Với hai vị trí trống, sau khi rút HP, xác suất rút Mana ở vị trí còn lại là 1/6. Cặp HP và Mana có thể xuất hiện theo cả hai thứ tự, tổng xác suất là 1/21. Với Gió, khi cả 5 Common và HP đều hợp lệ, mỗi mục có xác suất 1/6 ở lần rút đầu.

Ví dụ trong hành trình dự kiến, nếu tầng 0 đã hiện #1 và người chơi chọn thưởng khác, tầng 1 chỉ có thể hiện #2. Tầng 2 có thể hiện lại #1 vì vẫn còn hai lượt Dash. Nếu đã nhận cả hai Rare, các cổng còn lại chỉ rút Common và Uncommon. Tầng 3 chỉ có trận cuối nên không mở cổng.

### Ví dụ kiểm thử trên tuyến hiện tại

Điện vào tầng với 100 HP tối đa, 75 Mana và hai lượt Dash. Đây là một kết quả rút hợp lệ để kiểm thử, không ấn định thứ tự thưởng trong game.

| Sau phòng | Cổng trái | Cổng phải | Người chơi chọn | Điều cần kiểm tra |
| --- | --- | --- | --- | --- |
| 1 | HP | DMG | DMG | DMG lên 110%, HP đã xuất hiện một lần. |
| 2 | CR | HP | CR | CR lên 5%, HP đã xuất hiện hai lần. |
| 3 | Thêm Dash | SPD | SPD | SPD lên 125%. Vẫn có hai Dash nhưng đã hết suất Rare. |
| 4 | HP | Mana | Mana | Mana tối đa lên 110. HP đã xuất hiện đủ ba lần dù chưa từng chọn. |
| 5 · Tinh anh | CD | DMG | DMG | DMG lên 120%, sát thương cơ bản 24. HP và Rare đều không còn hợp lệ. |

Vào trạm rồi tới Varkha, giữ đủ năm lần tăng chỉ số. Đổi một lần chọn trong ví dụ phải giữ nguyên đội hình phòng sau. Chơi lại bằng Điện thì DMG trở về 100%, CR 2%, SPD 100%, Mana 75 và mọi bộ đếm xuất hiện bắt đầu lại.

## 5. Varkha sau cập nhật

Húc xa tối đa 12 m. Hai pha lần lượt tạo 5 và 7 bãi nổ, 2 và 3 đợt sóng lan tới 10,5 m. Varkha dừng ở 825 HP kể cả khi trúng đòn kết liễu, ngủ đông đúng 5 giây và miễn sát thương. Ba trứng có 100 HP mỗi quả. Hết giờ, boss thức dậy ngay và mỗi quả còn sống nở thành Húc Giáp, Gai Nhãn, Liềm Tốc hoặc quái bào tử. Hạ Varkha kết thúc lượt. Dọn quái trong bảng test bỏ qua ngủ đông.

## 6. Thứ tự thực hiện và nghiệm thu

| Mốc đề xuất | Việc chính | Kiểm tra trước khi chuyển bước |
| --- | --- | --- |
| 3A · Nền tảng và Điện | Dữ liệu bốn hệ, đồng hồ, trang bị và vòng đời lượt. Ưu tiên Gió, dùng Điện để đối chiếu. | Kiểm tra cả bốn hàng chỉ số. Giữ nhịp combo, ném, thu và chi phí lao. Chơi lại về đồng hồ. |
| 3B · Hai cổng | Thay thưởng cố định bằng chín nâng cấp. Tách đội hình khỏi cổng. Thêm bước chọn trước trạm. | Thử nhiều tầng giả lập, đủ và hết Rare, bỏ qua Uncommon, hai cổng HP và Mana cùng lúc, đạt trần Dash, CR và A.SPD, Gió không có Mana, nhấp đúp và chuyển phòng. Cùng hành trình cho ra cùng đội hình dù chọn cổng khác nhau. |
| 3C · Gió | Cánh, HUD, tấn công và thu lông. | Chơi đến Varkha. Kiểm tra 0/1/8 lông, thả ngay trước và sau mốc 2 giây, thu khi di chuyển, không nhân đôi lông. |
| 3D · Băng | Frostmaul và Băng vực. | Kiểm tra 150 HP, 30 sát thương cơ bản, tốc độ đi 3,75 m/s, A.SPD 0,75 và khả năng đánh chậm trước tinh anh. |
| 3E · Lửa | Ignivar và đốt theo thời gian. | Kiểm tra đốt theo % HP, Mana hồi mỗi lần trúng, giới hạn Mana và tương tác với boss. Kiểm thử lại cả bốn hệ. |
| 3F · Nature và Earth | Sylvaris, Titanheart, đồng hồ sáu hệ và cổng Giáp. | Kiểm tra combo, dấu hạt, Giáp, húc và năm lần chọn trước Varkha. |

**Tích hợp.** [Chỉ số và nâng cấp](src/game/elements.ts) dùng chung cho bảng test và cổng. [Quản lý lượt](src/game/run.ts) xử lý thưởng trước trạm. [Bộ chiêu Gió](src/modules/wind.ts) dùng mô phỏng 60 Hz. [Kiểm thử Demo 3A](tests/demo-3a.test.ts) bao gồm bốn lượt dọn nhanh tới Varkha.

**Bàn giao cuối Phase 3.** Chơi đủ sáu hệ từ đồng hồ tới Varkha, kiểm tra thắng, thua, đổi hệ và khởi động lại. Giữ vòng ngắm, phong cách hình ảnh và tín hiệu báo đòn đã có. [Checklist](CHECKLIST-PHASE.md) theo dõi từng việc. Chỉ cập nhật hướng dẫn thao tác mới khi có bản chơi được.
