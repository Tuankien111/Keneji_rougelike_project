# Phase 4 · Hoàn thiện tầng 0

[Phản hồi sau Phase 3 · #73](https://github.com/Tuankien111/Keneji_rougelike_project/issues/73) · [Lộ trình](KE-HOACH-ROGUELITE-WEB.md) · [Checklist](CHECKLIST-PHASE.md) · [Bộ chiêu hiện hành](PHASE-03.md) · [Vòng đời lượt chơi](SAVE-DESIGN.md)

**Trạng thái** · Đây là kế hoạch sau Phase 3. Demo 3A đang chơi được vẫn có năm phòng trước Varkha, một trạm tiếp tế và trận Varkha cuối lượt.

## Đích đến của Phase 4

- **Giữ** nhịp nhanh, cảm giác né và ngắm, tạo hình Keneji, bộ chiêu, sát thương và hiệu ứng sáu hệ làm mốc. Dùng Varkha làm chuẩn về dáng, động tác báo đòn và cá tính của quái.
- **Thay đổi** cách chơi từng phòng qua địa hình, mục tiêu và nhịp giao tranh. Hạ Varkha mới là qua nửa tầng 0. Phần sau dẫn đến một boss mạnh hơn, buộc người chơi học cách điều khiển vị trí giao tranh.
- **Quy mô đề xuất** cho tầng 0–2 là 12–15 phòng chiến đấu mỗi tầng, tính cả một mini boss và một boss cuối. Tầng 0 thử 14 phòng, gồm 10 phòng thường, 2 tinh anh, Varkha và boss cuối. Trạm tiếp tế tính riêng. Tầng 3 giữ ngoại lệ một trận DomoGon hai giai đoạn.
- **Phạm vi thử** · Tên mới, thứ tự, thông số và thời lượng dưới đây dùng để chơi thử. Thử tuyến cố định trước khi thêm biến thể ngẫu nhiên để biết phòng nào cần sửa.

## Bốn cảnh nối liền trên mặt đất

Từ giao lộ, người chơi thấy một chiến hạm hút nhựa sống qua đường ống. Ở ga, đường ống biến mất dưới lớp tơ. Khi Varkha ngã xuống, tấm màn tơ rách để lộ đường gom nhựa. Cuối tầng, Kharvex canh chân thang nâng lên chiến hạm. Mỗi lần đổi cảnh dùng chuyển động môi trường ngắn trong lúc mở cửa, giữ quyền điều khiển và hướng ngắm. Màu sàn, kiến trúc và âm thanh đổi cùng cách di chuyển.

| Phòng | Cảnh và dấu mốc | Quyết định người chơi phải đưa ra |
| --- | --- | --- |
| **1** | **Phố vỡ · Trạm tiền tiêu.** Biển báo đổ, góc phố mở, xe chắn một bên. | Lách ngang cú lao của Húc Giáp, chọn vòng sau xe hay áp sát Gai Nhãn. Dành một vùng trống để làm quen hệ. |
| **2** | Khu phong tỏa. Hai làn đường song song ngăn bởi rào vỡ được. | Phá rào để tạt sườn Khiên Thép hoặc giữ rào chắn đạn và đi vòng. |
| **3** | Đường vành đai. Một vòng đường ôm hố sụt, hai lối cắt ngang. | Bãi mìn lần lượt khóa một lối tắt. Chọn chạy vòng hay băng qua trước lúc nổ. |
| **4** | **Ga phủ tơ · Sân ga.** Hai sân chờ nối bằng các đoạn ray. | Đèn ray sáng tuần tự trước đợt phóng điện. Chọn sân an toàn hoặc vượt ray để diệt quái bắn xa. |
| **5** | Phòng điều độ. Tơ căng giữa các trụ tín hiệu, ổ tơ lộ rõ ở hai đầu. | Đánh vỡ một ổ để mở đường né hoặc giữ tơ làm chướng ngại cho quái lao. Dạy cách nhận ra tơ căng. |
| **6** | Chốt Khe Nứt · **Tinh anh**. Sàn tròn bị chia bởi hai toa tàu vỡ. | Dụ Hộ Vệ Khe Nứt rời toa tàu, chọn đứng trong hay ngoài vành đánh, phản công đúng lúc nó hồi sức. |
| **7** | Giao lộ Khe Nứt · **Mini boss Varkha**. Mái tơ rung trên sân quen thuộc. | Đối phó cú húc, bãi nổ và sóng chấn. Chọn đường phá ba trứng khi ngủ đông, né tơ khi đứng xa. |
| **8** | **Vườn ươm · Bờ tổ.** Tơ rách mở ra lòng chảo sáng xanh, cụm kén nằm rải rác. | Chủ động phá kén trước khi nở hoặc gom quái để đánh diện rộng. Đây là nhịp hạ nhiệt sau Varkha. |
| **9** | Ruộng nhựa. Lối đất khô đan qua các túi nhựa sắp vỡ. | Kích vỡ túi từ xa để đổi hướng đàn quái hoặc giữ đường khô cho chính mình. Vũng nhựa ảnh hưởng cả hai phía. |
| **10** | Cầu rễ. Hai cầu nối ba đảo, ổ phóng gai ở hai đầu. | Đọc khe trong loạt gai, chọn đổi đảo hay đánh vỡ ổ. Giới thiệu đòn cánh của boss cuối. |
| **11** | **Bãi tiếp vận · Kho nhựa cứng.** Ánh đèn chiến hạm quét qua bốn trụ hổ phách. | Dụ Liềm Gác ghim vào trụ để quái mắc kẹt. Nhìn trụ nứt và nghe tiếng khớp gãy để biết lúc phản công. |
| **12** | Trạm kéo. Những móc kéo hàng tạo đường chéo giữa các sàn. | Né đường thu lưỡi có báo trước trong lúc giao tranh. Đường đứt đoạn chỉ vị trí, đường liền báo sắp cắt. |
| **13** | Cổng thang nâng · **Tinh anh**. Bệ nâng chia đôi, khe sáng ở giữa. | Đọc cánh mở của Bọ Kèn và dụ Liềm Gác mắc trụ. Hai loại thay phiên ra đòn, không khóa cả hai nửa sân. |
| **14** | Đỉnh tháp neo · **Boss cuối Kharvex**. Sân mở nhìn lên chiến hạm, còn hai trụ nhựa. | Kết hợp các bài học phòng 10–13, dụ ghim, né đường thu di động và tận dụng lúc boss khựng. |

**Trạm và thưởng.** Thử giữ một trạm sau khi chọn thưởng phòng 6, hồi 30% HP tối đa một lần như hiện tại. Đo HP còn lại sau Varkha và trước Kharvex trước khi quyết định thêm trạm. Không đếm trạm là phòng chiến đấu. Kén phải vỡ hoặc nở hết, quái sinh ra phải bị hạ trước khi mở cổng. Dọn bẫy, đạn và vùng sát thương khi chuyển sang lựa chọn.

**Varkha ở giữa tầng.** Giữ hình dáng, hai giai đoạn, mốc 50% HP, giáp miễn sát thương 5 giây và ba trứng 100 HP. Thử bắn tơ khi người chơi ở xa hơn 8 m liên tục 1,5 giây. Bụng nhện co lại và vạch tơ khóa hướng 0,85 giây trước khi bắn. Trúng làm chậm chạy 25% trong 1,5 giây, vẫn Dash được. Hồi 7 giây, không bắn trong ngủ đông hoặc khi đang có sóng chấn. Đo độ khó với sáu nâng cấp trước khi đổi HP hay sát thương của Varkha.

## Tạo hình và nhận diện quái

Dùng dáng và chuyển động để phân biệt ở góc nhìn thật. Kiểm tra bằng cách tắt tên, chuyển ảnh thử sang thang xám và yêu cầu người chơi chỉ ra kẻ sắp tấn công. Giữ nền sân ít tương phản hơn đường báo đòn. Không để cánh, toa tàu hay tán rễ che vị trí đứng và điểm ngắm.

| Quái | Dáng nhìn từ trên cao | Động tác báo đòn |
| --- | --- | --- |
| Húc Giáp | Bọ tê giác thân bè, sừng dài, hai hàng giáp lưng | Hạ sừng, cào chân, bụi rẽ theo hướng húc |
| Gai Nhãn | Mắt lớn trên thân ve nhỏ, gai xếp hình quạt | Đồng tử thu lại, gai cùng chĩa vào đường bắn |
| Khiên Thép | Bọ cuốn chiếu có mai bán nguyệt, lưng mềm lộ khe | Hai nửa mai khép về trước, nhìn rõ bên hở |
| Phóng Mìn và Bào Tử | Một con đeo các túi tròn tách rời, một con có tán nấm rộng | Túi tách khỏi lưng khi phóng mìn, tán nấm phồng trước khi rải bào tử |
| Liềm Tốc và Hộ Vệ | Một thân mảnh, chân dài, một thân nặng với vành giáp đồng tâm | Liềm Tốc chùng chân trước khi bật, vành giáp Hộ Vệ mở từ tâm ra ngoài |
| Liềm Gác · mới | Một càng móc khổng lồ, bên kia cụt, đốt dây lộ rõ | Giơ móc, đóng ghim xuống sàn, kéo căng rồi thu. Dạy một phần kỹ năng Kharvex. |
| Bọ Kèn · tinh anh mới | Hai cánh hình quạt, bụng rỗng như loa | Cánh mở lần lượt để lộ khe an toàn giữa hai dải gai. Dạy cách đọc hướng quét. |

## Boss cuối đề xuất · Kharvex, Đao Dực

Varkha bảo vệ ổ trứng. Kharvex là bọ ngựa khổng lồ canh đường lên chiến hạm, đầu tam giác thấp, hai càng lưỡi hái lệch nhau và hai cánh dài như kính hổ phách. Khi khép cánh, thân nó hẹp như một mũi giáo. Khi mở cánh, người chơi nhìn thấy ngay bên nào sắp quét. Càng gãy để lộ khớp sáng. Giữ thân và bóng chân trong khung hình, làm mờ đầu cánh nếu che vòng ngắm.

**Đòn đặc trưng là ghim lưỡi rồi thu về.** Khi Kharvex giương càng, người chơi được chọn nơi lưỡi ghim xuống. Lúc nó đổi vị trí, đường thu lưỡi cũng đổi. Dụ nó ghim vào một trong hai trụ nhựa cứng ở mép sân sẽ giữ chân nó khi thu lưỡi. Người chơi giỏi có thể chủ động tạo khoảng trống để tung đòn mạnh. Trụ đã vỡ để lại đế tối màu, lượt sau dùng trụ còn lại hoặc né đường thu như bình thường. Mỗi trụ dùng một lần trong trận.

### Đọc đòn và phản công

Các mốc dưới đây là thông số thử đầu tiên. Thời gian báo tính từ khi hướng hoặc vùng sát thương đã khóa. Đồng bộ động tác, dấu trên sàn và va chạm kể cả khi bị làm chậm.

| Đòn | Dấu hiệu và áp lực | Người chơi có thể làm gì |
| --- | --- | --- |
| Ghim liềm | Giơ một càng, dấu móc bám vị trí gần nhất của Keneji rồi đứng yên 0,85 giây. Va chạm trong đĩa bán kính 1,5 m. Chỉ giữ một lưỡi trên sân. | Dẫn dấu lên trụ rồi bước ngang. Tránh lùi dọc đường nối. Vệt nối nét đứt chưa gây sát thương. |
| Bổ cánh | Khi đứng xa, Kharvex nghiêng đầu, khóa một làn lao rộng 2,6 m trong 0,9 giây. Nó lướt đến điểm đã báo và dừng lại 1,3 giây. | Cắt ngang làn hoặc Dash qua hông rồi đánh vào lưng. Đây là cơ hội đặt bãi điện, mưa tên hoặc áp sát. |
| Song trảm | Ở gần, càng cao quét hình quạt phía trước sau 0,8 giây. Nếu càng kia còn tự do, nó lóe lên và quét ngược sau 0,9 giây. | Lách sang bên cánh gập. Nếu một càng đã ghim, chỉ có nhát đầu. Nhìn tư thế để quyết định đánh tiếp hay rút. |
| Thu liềm | Sau khi đổi vị trí, boss đứng yên. Đường nối tới lưỡi chuyển thành dải liền rộng 1,6 m, sáng dần trong 0,9 giây trước khi cắt một lần. | Bước khỏi đường nối. Nếu lưỡi mắc trụ, đường báo đứt, đòn thu bị hủy và boss khựng 3,6 giây. |
| Mưa gai cánh | Hai cánh mở, ba loạt gai tỏa thành nan quạt, cách nhau 0,85 giây. Mỗi loạt để một khe rộng, dấu rẻ quạt cho biết khe kế tiếp. | Đi theo khe, núp trụ còn nguyên hoặc dùng tường Earth chặn đạn. Sau loạt cuối, khớp cánh mở trong 1,6 giây. |

**Nhịp trận dự kiến**

1. **100–70% HP.** Mở trận bằng Ghim liềm rồi Thu liềm để dạy cơ chế. Sau đó chọn Bổ cánh khi Keneji ở xa hoặc Song trảm khi áp sát. Có một nhịp nghỉ sau mỗi chuỗi.
2. **70–35% HP.** Kharvex di chuyển giữa lúc ghim và thu. Ví dụ, ghim bên phải, lao sang trái rồi thu chéo sân. Mưa gai xen giữa các chuỗi khi cả hai càng đã về. Người chơi phải để ý cả điểm ghim và vị trí mới của boss.
3. **Dưới 35% HP.** Một cánh rách, đổi bên khởi đầu chuỗi. Có thể nối Bổ cánh → Song trảm một càng → Thu liềm. Giữ thời gian báo từng đòn, giảm khoảng nghỉ giữa các đòn trong chuỗi. Sau chuỗi dài, Kharvex kiệt sức 3,4 giây ngay cả khi đã hết trụ.

Chọn chuỗi theo khoảng cách, hướng, số càng rảnh và đòn vừa dùng. Không đọc nút bấm hay đổi luật theo hệ. Hoàn tất đòn đã báo khi vượt ngưỡng HP, dọn dấu cũ trước chuỗi mới. Mỗi nhát chỉ trừ HP một lần. Ban đầu thử 10–14 HP cho đòn nhẹ, 20–24 HP cho đòn nặng, tránh để một lần trúng dẫn đến chuỗi chết bắt buộc với hệ 75 HP. Chốt HP boss bằng thời gian hạ thực tế sau khi có dữ liệu nâng cấp cả tầng.

### Sáu lối chơi đối đầu cùng một bộ chiêu

| Hệ và lợi thế hiện có | Áp lực từ boss | Cơ hội người chơi tự tạo |
| --- | --- | --- |
| Thunder · ném, thu búa và hóa sét tới điểm đáp | Đường thu liềm có thể cắt qua búa đang nằm trên sân. | Đặt búa lệch khỏi đường nối, quyết định thu về hoặc lao qua lúc boss vừa dừng. Thử cả khi chỉ còn 5 Mana, không đủ 35 Mana để lao. |
| Galacier · móc gần, vận 3 giây, Băng vực 10 giây | Gồng ngay trước Song trảm buộc phải chịu đòn hoặc hủy. | Gài trụ rồi vận trong 3,6 giây khựng. Dùng dãy băng 13 m lúc boss tách xa. Băng vực vẫn làm chậm, vệt báo chạy cùng nhịp đã giảm. |
| Pyro · đốt, mưa tên cố định, sóng toàn sân | Bổ cánh có thể đưa boss ra khỏi đợt tên thứ hai. | Đặt mưa tên ngay trước lúc nó dừng 1,3 giây để đón cả hai đợt ở giây 0,4 và 1,2. Có thể xả vòng lửa sớm rồi né. Giữ sát thương đốt đang có qua mốc đổi chuỗi. |
| Aero · tốc độ cao, tám lông phải thu thủ công | Chạy men tường dễ bị chặn giữa làn lao và đường thu. | Dùng tốc độ cắt ngang, thu lông khi đổi hướng, bắn quạt vào sườn gần. Lốc và thu lông không gây sát thương, không yêu cầu hất boss để phá chiêu. |
| Nature · roi 8 m, hạt, Nhựa Sống, bão đi theo người | Đứng lì trong bán kính bão 5 m dễ ăn nhát quét ngược. | Gieo hạt từ 10 m rồi kích bằng Strike. Dùng Dash đưa bão theo hông boss. Boss vẫn nhận hạt và sát thương, miễn kéo và trói như quy tắc hiện có. |
| Earth · hồi Giáp khi đánh trúng, tường đá và ba nhịp địa chấn | Tốc đi gốc 3,5 m/s khiến đổi hướng muộn dễ mắc kẹt. Đổi Giáp lấy địa chấn lúc boss chuẩn bị lao có thể hụt hai nhịp sau. | Chặn gai bằng tường 4 giây, kích nổ khi boss đến gần, tích Rạn Nứt và đánh đủ ba nhịp lúc nó khựng. Cho thấy rõ đòn thu liềm là quét mặt sân, tường chỉ chặn đạn gai. |

**Giới hạn khi ghép chiêu.** Thử đường né bằng Earth ở tốc độ gốc trước. Với 0,9 giây báo trước và 0,25 giây phản ứng, Earth đi ngang được 2,275 m. Từ giữa làn cần vượt 1,75 m, gồm nửa bề rộng 1,3 m và bán kính nhân vật 0,45 m. Dư 0,525 m trên sân trống. Thử lại khi vướng địa hình. Nếu không đủ, tăng báo trước hoặc thu hẹp làn. Luôn thử với hai Dash gốc, nghỉ giữa hai lần 0,5 giây và hồi mỗi lượt 1,5 giây. Khi một chuỗi buộc Dash, kiểm tra cả tình huống vừa dùng một lượt. Cấm xếp chồng hai vùng sát thương khóa mọi đường thoát. Không yêu cầu Rare, F, Q, Omega Special hoặc một hệ cụ thể để thắng.

## Thứ tự bàn giao để chơi thử

| Mốc | Phạm vi | Điều kiện đi tiếp |
| --- | --- | --- |
| **4A · Tuyến và ba phòng mẫu** | Tách phòng, trạm, thưởng và kết thúc lượt. Dựng thử phòng 2, 7 và 11 với hình khối đơn giản. Dự kiến thêm công cụ test vào thẳng từng phòng. | Mô phỏng đủ tuyến 14 phòng với dữ liệu tạm. Hạ Varkha đi tiếp, chọn thưởng không lặp. Người chơi nhận ra cách xử lý khác nhau ở hai phòng thường khi dùng cùng một đội hình. |
| **4B · Từ phố đến Varkha** | Hoàn thiện phòng 1–7 và trạm. Làm lại dáng quái cũ, thử tơ Varkha và đường tránh. | Chơi từ đồng hồ đến hết Varkha với sáu hệ. Kiểm tra tơ, ngủ đông, trứng và cổng sang 8. Ghi lại số lần trúng đòn vì khó nhìn. |
| **4C · Thử boss sớm** | Thử riêng Kharvex, trụ nhựa và từng chuỗi đòn ở phòng 14. Dùng bộ chỉ số sau 13 lượt chọn thưởng hợp lệ. | Cả sáu hệ đều có cách thắng, có thể né khi hết trụ. Kiểm tra cả kiểu đánh gần, đánh xa, đứng góc và chạy vòng. Chốt các dấu báo trước khi làm phòng dạy cơ chế. |
| **4D · Đường lên chiến hạm** | Hoàn thiện phòng 8–13, Liềm Gác và Bọ Kèn, ghép phòng 14 vào tuyến. | Cơ chế ghim, thu và khe gai có cùng quy luật ở quái lẫn boss. Không kẹt phòng khi đánh vỡ kén hoặc hạ quái lúc đang kéo móc. |
| **4E · Cân bằng cả tầng** | Chạy toàn tuyến, cân lại chiêu, vị trí trạm, số địch và nhịp nghỉ theo dữ liệu, cập nhật hướng dẫn. | Đủ sáu lượt thắng thực chiến, ít nhất một lượt mỗi hệ, không dùng Dọn quái hay chỉnh chỉ số. Chơi lại, thua ở cả hai boss và đổi hệ đều làm sạch trạng thái. |

### Các điểm cần sửa trong source khi bắt đầu 4A

- [Quản lý lượt](src/game/run.ts) đang giới hạn phòng 1–6, nghỉ sau 5, thắng tại 6. Dùng danh sách phòng có vai trò, mã cảnh, điều kiện hoàn thành và điểm chuyển tiếp. Tách **kết quả trận boss**, **hết tầng** và **hết lượt**. Giữ cấu hình tuyến cũ cho kiểm thử.
- [Bố cục](src/modules/run-rooms.ts), [chiến đấu](src/modules/run-combat.ts) và [điểm vào game](src/main.ts) có nhánh riêng cho phòng 6. Chọn sân, camera, HUD, bàn giao HP và bộ điều khiển boss theo dữ liệu phòng. [Varkha](src/game/boss.ts) hiện dùng tên, mã và thứ tự đòn cố định. Kharvex cần hành vi riêng, dùng lại phần báo đòn, nhận sát thương và kết thúc trận phù hợp.
- [Cổng](src/game/elements.ts) mặc định xếp Rare trong 5 lần thưởng. Lập danh sách các phòng có cổng trước khi rút Rare. Tuyến một tầng có **13 lần chọn**, gồm cả phòng 6, 7 và 13. Tuyến còn tầng 1 có **14 lần chọn** tại tầng 0. Mỗi lần hiện hai nâng cấp khác nhau. Cổng sau boss tính vào tầng vừa xong. Trạm không tạo cổng.
- Varkha không đặt lại Rare, giới hạn ba lần hiện của từng Uncommon, chỉ số hoặc quyền dùng F trong tương lai. Giữ cổng độc lập với đường đi. Thử Rare ở đầu tuyến, ngay sau Varkha, ở phòng thưởng cuối và khi hết Rare hợp lệ. Giữ điều kiện Giáp của Earth, không hiện Mana cho Earth và Aero.
- Khi thử đòn, đối chiếu [Thunder](src/modules/attacks.ts), [búa](src/modules/hammer.ts), [cú lao](src/modules/special.ts), [Pyro và Galacier](src/modules/casting.ts), [Aero](src/modules/wind.ts), [Nature và Earth](src/modules/fighter.ts), [tường đá](src/modules/earth-wall.ts) và [di chuyển](src/modules/player.ts). Kiểm tra cả sát thương theo thời gian, đổi giai đoạn, xử lý đạn gặp tường và các kỹ năng còn hoạt động lúc kết thúc phòng.

### Kiểm tra sơ bộ sức mạnh từ cổng

Đã gọi riêng `createFloor`, `offer` và `applyUpgrade` của [bản 1b2911c](https://github.com/Tuankien111/Keneji_rougelike_project/blob/1b2911c/src/game/elements.ts) cho 5, 13 và 14 lần chọn. Mỗi cấu hình chạy 1.000 lượt mỗi hệ, chọn ngẫu nhiên một trong hai cổng, bắt đầu ở chỉ số gốc. Để lặp lại, đặt hạt giống bằng số lượt 1–1.000 nhân 48.271, mỗi lần rút nhân 16.807 lấy dư 2.147.483.647, trừ 1 rồi chia 2.147.483.646. Dùng cùng bộ sinh số cho rút thưởng và chọn cổng trái khi giá trị dưới 0,5.

| Chỉ số trung bình | Sau 5 lần chọn | Sau 13 lần chọn | Tình huống cần thử |
| --- | --- | --- | --- |
| Tốc chạy Aero | 169,0% | 206,2% | Chạy sát biên có né được mọi chuỗi mà không cần đọc hướng ghim không? |
| Tốc chạy Earth | 86,3% | 120,7% | Thử cả Earth ở 70% gốc để đảm bảo không buộc lấy cổng tốc độ. |
| Tốc đánh Galacier | ×0,91 | ×1,23 | Đo số cú móc trong một lần boss mắc trụ khi có Băng vực. |
| HP tối đa Pyro | 91,8 | 110,1 | So sánh rủi ro trúng đòn với lượt chỉ có 75 HP. |

Cả 18.000 lượt rút đều có hai lựa chọn khác nhau mỗi lần, đúng một Rare hợp lệ mỗi lượt và đúng giới hạn từng Uncommon. Đây là mô phỏng thưởng độc lập cho tầng đầu. Chưa có số đo thắng thua hay thời lượng của tuyến 14 trận.

### Đo độ khó và khả năng học đòn

1. Lưu mã lượt thử, hệ, thưởng đã chọn, thời gian từng phòng, HP lúc vào và ra, đòn gây chết, số Dash còn lại, thời gian khựng đã tận dụng, số lần mắc trụ và lần thử thứ mấy. Tách lượt dọn nhanh kiểm tra luồng khỏi lượt thực chiến.
2. Mỗi hệ thử ít nhất ba lần trên cùng một tuyến, thêm một lượt không lấy Rare và một lượt không dùng trụ. So sánh Varkha với Kharvex qua thời gian giao tranh, lượng HP mất theo phần trăm và số lần phải chơi lại. Kiểm tra người chơi có né tốt hơn khi gặp lại cùng dấu báo. Nếu chỉ kéo dài trận, sửa nhịp và cách nối đòn trước khi tăng HP.
3. Dự toán một lượt thắng khoảng **16–22 phút**. Mốc giữa gồm 10 phòng thường × 50 giây, hai tinh anh × 75 giây, Varkha 90 giây, Kharvex 180 giây và 180 giây cho đồng hồ, trạm, cổng, chuyển cảnh. Tổng 18 phút 20 giây. Đo lại sau khi chơi thử, không đặt đồng hồ đếm ngược.
4. Trên PC mục tiêu, kiểm tra góc nhìn mặc định và góc thấp với bão Nature, Băng vực, sóng Pyro và đường thu liềm cùng các hiệu ứng của trận. Đo riêng từng hệ, hướng tới 60 FPS, ưu tiên giữ rõ điểm ngắm và cảnh báo. Chỉ chuyển sang nâng cấp riêng theo hệ khi phân biệt được lỗi đọc đòn, chênh lệch sức mạnh do cổng và độ khó của boss.
