# Phase 4 · Hoàn thiện tầng 0

[Phản hồi sau Phase 3 · #73](https://github.com/Tuankien111/Keneji_rougelike_project/issues/73) · [Lộ trình](KE-HOACH-ROGUELITE-WEB.md) · [Checklist](CHECKLIST-PHASE.md) · [Bộ chiêu hiện hành](PHASE-03.md) · [Vòng đời lượt chơi](SAVE-DESIGN.md)

**Trạng thái** · [Demo 4C](docs/4c/README.md) có Kharvex ở phòng 14. Tuyến 14 trận giữ 13 lần chọn nâng cấp như [4A](docs/4a/README.md), trạm sau phòng 6 và Varkha ở phòng 7 như [4B](docs/4b/README.md). Tiếp theo là hoàn thiện phòng 8–13 ở 4D.

## Đích đến của Phase 4

- **Giữ** nhịp nhanh, cảm giác né và ngắm, tạo hình Keneji, bộ chiêu, sát thương và hiệu ứng sáu hệ làm mốc. Dùng Varkha làm chuẩn về dáng, động tác báo đòn và cá tính của quái.
- **Thay đổi** cách chơi từng phòng qua địa hình, mục tiêu và nhịp giao tranh. Hạ Varkha mới là qua nửa tầng 0. Phần sau dẫn đến một boss mạnh hơn, buộc người chơi đọc liên tiếp từng nhát chém, đổi hướng né và chọn thời điểm phản công.
- **Đã chốt** · Tầng 0–2 có 12–15 phòng chiến đấu mỗi tầng, gồm một mini boss và một boss cuối. Trạm tiếp tế tính riêng. Tầng 0 có đúng **14 phòng chiến đấu**, **Varkha ở phòng 7**, **boss cận chiến tốc độ cao ở phòng 14**. Tầng 3 chỉ có DomoGon trong một trận hai giai đoạn.
- **Cần chơi thử** · Đề xuất 10 phòng thường và 2 tinh anh ngoài hai trận boss, một trạm sau phòng 6. Kharvex là tên tạm. Các chuỗi đòn, thông số và thời lượng dưới đây dùng để thử và cân bằng.

## Bốn cảnh nối liền trên mặt đất

Từ giao lộ, người chơi thấy một chiến hạm hút nhựa sống qua đường ống. Ở ga, đường ống biến mất dưới lớp tơ. Khi Varkha ngã xuống, tấm màn tơ rách để lộ đường gom nhựa. Cuối tầng, Kharvex canh chân thang nâng lên chiến hạm. Mỗi lần đổi cảnh dùng chuyển động môi trường ngắn trong lúc mở cửa, giữ quyền điều khiển và hướng ngắm. Màu sàn, kiến trúc và âm thanh đổi cùng cách di chuyển.

| Phòng | Cảnh và dấu mốc | Quyết định người chơi phải đưa ra |
| --- | --- | --- |
| **1** | **Phố vỡ · Trạm tiền tiêu.** Biển báo đổ, góc phố mở, xe chắn một bên. | Lách ngang cú lao của Húc Giáp, chọn vòng sau xe hay áp sát Gai Nhãn. Dành một vùng trống để làm quen hệ. |
| **2** | Khu phong tỏa. Hai làn đường song song ngăn bởi rào vỡ được. | Phá rào để tạt sườn Khiên Thép hoặc giữ rào chắn đạn và đi vòng. |
| **3** | Đường vành đai. Một vòng đường ôm hố sụt, hai lối cắt ngang. | Bãi mìn lần lượt khóa một lối tắt. Chọn chạy vòng hay băng qua trước lúc nổ. |
| **4** | **Ga phủ tơ · Sân ga.** Hai sân chờ nối bằng các đoạn ray. | Đèn ray sáng tuần tự trước đợt phóng điện. Chọn sân an toàn hoặc vượt ray để diệt quái bắn xa. |
| **5** | Phòng điều độ. Tơ căng giữa các trụ tín hiệu, ổ tơ lộ rõ ở hai đầu. | Tơ chắn quái lao và làm chậm Keneji 25%. Đánh vỡ một ổ ở đầu dây để mở lối hoặc Dash xuyên tơ. |
| **6** | Chốt Khe Nứt · **Tinh anh**. Sàn tròn bị chia bởi hai toa tàu vỡ. | Dụ Hộ Vệ Khe Nứt rời toa tàu, chọn đứng trong hay ngoài vành đánh, phản công đúng lúc nó hồi sức. |
| **7** | Giao lộ Khe Nứt · **Mini boss Varkha**. Mái tơ rung trên sân quen thuộc. | Đối phó cú húc, bãi nổ và sóng chấn. Chọn đường phá ba trứng khi ngủ đông, né tơ khi đứng xa. |
| **8** | **Vườn ươm · Bờ tổ.** Tơ rách mở ra lòng chảo sáng xanh, cụm kén nằm rải rác. | Chủ động phá kén trước khi nở hoặc gom quái để đánh diện rộng. Đây là nhịp hạ nhiệt sau Varkha. |
| **9** | Ruộng nhựa. Lối đất khô đan qua các túi nhựa sắp vỡ. | Kích vỡ túi từ xa để đổi hướng đàn quái hoặc giữ đường khô cho chính mình. Vũng nhựa ảnh hưởng cả hai phía. |
| **10** | Cầu rễ. Hai cầu nối ba đảo, có khoảng trống ở mỗi đầu cầu. | Dụ Liềm Tốc lao ra khỏi cầu, bước ngang ở đầu cầu rồi phản công từ hông. Tập né cú áp sát bằng di chuyển. |
| **11** | **Bãi tiếp vận · Kho nhựa cứng.** Các kiện hàng tạo hai lối vòng. | Liềm Gác chém hai nhát ngược chiều trên cùng một trục. Thử vòng ra sau để dành Dash cho lần bị ép sát kiện hàng. |
| **12** | Trạm kéo. Móc hàng treo trên cao quét bóng qua sàn, chừa lối giữa. | Bọ Kèn non xòe một cánh trước khi bật ngang rồi móc. Đọc hướng cánh để đổi hướng chạy, tránh lùi vào góc. |
| **13** | Cổng thang nâng · **Tinh anh Bọ Kèn**. Sàn tròn có vành đèn báo biên. | Né cặp chém, đổi hướng theo bước bật, chờ hai càng khép rồi né cú bổ trễ. Tập nhận ra dấu kết thúc chuỗi để phản công. |
| **14** | Đỉnh tháp neo · **Boss cuối Kharvex**. Sân mở nhìn lên chiến hạm, mép sân dễ nhận biết. | Đọc chuỗi cận chiến đổi sườn, xen bước ngang và Dash. Dồn sát thương sau nhát bổ cuối. |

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
| Liềm Gác · mới | Hai càng cong dài ngắn khác nhau, chân bám sàn | Nhấc từng càng lần lượt, giữ trục thân suốt cặp chém như Song liềm. |
| Bọ Kèn · dòng mới | Cánh hổ phách xòe lệch, bụng rỗng như loa. Bản tinh anh có hai càng dày. | Con non báo hướng bật bằng cánh. Tinh anh ghép bước bật với cặp chém và cú bổ trễ, bật tiếng khớp khi hai càng khép. |

## Boss cuối phòng 14 · Kharvex, Đao Dực (tên tạm)

**Hướng đã chốt là cận chiến tốc độ cao, buộc người chơi né liên tiếp.** Kharvex là bọ ngựa khổng lồ. Nó rạp mình, bật tới, chém bằng hai càng rồi đạp cánh đổi sườn. Câu hỏi người chơi phải trả lời sau mỗi nhát là nên bước sang đâu, có cần Dash ngay hay nên để dành cho cú bổ cuối.

Đầu tam giác luôn quay về hướng sắp lao. Càng giơ lên báo bên sắp chém, cánh hổ phách xòe báo hướng bật ngang. Bóng chân và vệt lưỡi giúp đọc đòn khi tắt âm thanh. Kharvex săn đuổi bằng những cú nhảy ngắn và đòn hẹp đổi hướng. Đại tướng robot ở tầng 1 giữ đặc trưng quét kiếm rộng liên tiếp.

### Bộ đòn thử nghiệm

Thời gian dưới đây tính từ lúc khóa hướng đến lúc chạm đòn ở tốc độ gốc. Giữ hướng đã khóa kể cả khi Keneji đổi hướng hoặc Dash. Vệt báo, tư thế và va chạm dùng cùng tiến độ khi bị làm chậm.

| Động tác | Tín hiệu và nhịp | Cách né hoặc phản công |
| --- | --- | --- |
| **Vồ mồi** | Khuỵu cả hai chân, đầu hạ thấp. Khóa làn rộng 2,6 m trong 0,9 giây rồi lao tối đa 9 m. Chỉ cú chạm càng ở cuối đường gây sát thương nhẹ. | Bước ngang khỏi điểm đáp. Nếu ở ngoài tầm, boss phải chạy rút ngắn khoảng cách trước khi vồ. |
| **Song liềm** | Một càng nhấc cao 0,6 giây rồi chém chéo. Càng đối diện lóe lên ngay sau nhát đầu, quét ngược sau 0,55 giây. Cả hai là đòn nhẹ trong tầm 3 m. | Đi vòng qua bên càng đang gập. Nhát sau đảo bên nhưng giữ nguyên trục thân, nên một bước vòng đúng hướng có thể tránh cả hai. |
| **Đảo sườn** | Cánh xòe về một phía, boss bật ngang 3 m trong 0,35 giây và xoay mặt. Bước này không trừ HP. Sau khi đáp, boss khóa hướng trong 0,6 giây rồi dùng càng phía Keneji tung một nhát móc hẹp. | Đổi hướng di chuyển khi thấy cánh mở. Nếu lưng sát biên, đi về khoảng trống giữa sân. Boss phải bỏ bước đảo nếu đường đáp bị chặn. |
| **Bổ dọc** | Hai càng khép trên đầu, giữ thêm một nhịp rồi bổ vào dải dài 4 m, rộng 1,8 m sau 0,85 giây. Đây là đòn nặng duy nhất và luôn kết thúc chuỗi. | Chờ hai càng khép rồi né ngang. Đánh sớm dễ hụt, còn né sớm trước khi khóa hướng có thể bị bắt lại. Sau cú bổ, càng kẹt xuống sàn 3,6 giây. |

### Chuỗi đòn theo HP

| Giai đoạn | Chuỗi mẫu | Bài học |
| --- | --- | --- |
| **Trên 70%** | Song liềm khi ở gần, Vồ mồi → Song liềm khi ở xa. Sau tối đa hai chuỗi ngắn, nối Bổ dọc vào chuỗi kế. | Tập né qua hông, nhận ra khi nào cả hai càng cùng nâng. |
| **Trên 35% đến 70%** | Song liềm → Đảo sườn → Bổ dọc. Đổi bên mở đầu theo vị trí Keneji. | Phải chuyển hướng sau cặp chém. Giữ Dash cho đòn kết thúc nếu còn ở trong vùng bổ. |
| **Từ 35% trở xuống** | Vồ mồi → Song liềm → Đảo sườn → Song liềm → Bổ dọc. Tối đa **7 nhát** nếu người chơi vẫn trong tầm. | Chuỗi dài hơn và ít khoảng nghỉ. Đọc hướng càng, kết hợp bước ngang với Dash rồi phản công khi hai càng mắc sàn. |

**Nhịp phản công.** Sau chuỗi ngắn, boss hạ càng và nghỉ 1,4 giây. Sau Bổ dọc, khớp vai mở sáng trong 3,6 giây dù đòn trúng hay hụt. Nếu Keneji thoát khỏi tầm trước nhát kế, boss ngắt chuỗi và để lộ sườn 1,4 giây. Khi bắt đầu nhát bổ, nó luôn đánh hết đòn đã khóa. Không dịch chuyển tức thì, quay theo người chơi giữa nhát hay chen đòn mới khi vừa vượt ngưỡng HP. Chỉ chọn chuỗi kế tiếp theo khoảng cách, hướng và chuỗi vừa dùng.

**Giới hạn sát thương.** Thử 8 HP cho mỗi nhát nhẹ và 20 HP cho đòn kết thúc. Mỗi nhát chỉ tính một lần. Cả chuỗi dài nhất gây tối đa 68 HP trước giảm trừ. Kiểm tra riêng hệ 75 HP. Các nhát nhẹ cho phép tiếp tục di chuyển và Dash, còn đòn nặng có thể gây khựng sau khi chuỗi đã kết thúc. Bản 4C dùng thử 5.600 HP sau khi đo thời gian hạ với 13 lần chọn thưởng.

### Sáu lối chơi đối đầu cùng một bộ chiêu

| Hệ | Áp lực từ chuỗi cận chiến | Cách phản công cần thử |
| --- | --- | --- |
| Thunder | Lao theo búa quá sớm dễ đáp vào nhát quét ngược. | Ném búa lệch trục, vòng qua hông rồi thu hoặc lao tới khi boss vừa bổ. Thử cả khi còn 5 Mana, không đủ 35 Mana để lao. |
| Galacier | Vận Băng vực giữa chuỗi dễ phải hủy để né. | Dùng dãy băng 13 m khi boss đổi sườn. Vận 3 giây ngay sau Bổ dọc, còn 0,6 giây dự phòng. Kiểm tra Băng vực làm chậm cả hoạt ảnh và nhịp trúng đòn. |
| Pyro | Mưa tên cố định dễ hụt khi boss bật ngang. | Bắt đầu mưa tên khi boss hạ càng để trúng hai đợt ở giây 0,4 và 1,2. Xả vòng lửa sớm trước cú bổ, duy trì đốt qua mốc đổi chuỗi. |
| Aero | Chạy men tường dễ bị ép góc sau Đảo sườn. | Cắt ngang điểm đáp, thu lông khi đổi hướng rồi bắn quạt gần lúc boss mắc càng. Lốc và thu lông vẫn không gây sát thương. |
| Nature | Ở trong bán kính bão 5 m suốt chuỗi dễ trúng nhát móc. | Gieo hạt từ 10 m, kích bằng Strike rồi Dash vòng sang bên cánh gập để bão tiếp tục chạm boss. Giữ miễn kéo và trói của boss. |
| Earth | Đi bộ chậm, dễ mất Giáp nếu cố đánh đủ combo khi boss sắp xoay. | Lách khỏi trục chém, kích nổ tường ở điểm đáp, lấy lại Giáp bằng Strike và dồn ba nhịp địa chấn lúc boss mắc càng. Tường không chặn lưỡi chém. |

### Kiểm tra né chuỗi với hai Dash gốc

- [Dash](src/modules/player.ts) kéo dài 0,2 giây, cách nhau ít nhất 0,5 giây, mỗi lượt hồi 1,5 giây. Hai nhát Song liềm cách nhau 0,55 giây, chỉ dài hơn thời gian chờ giữa hai Dash 0,05 giây. Phải có đường đi bộ tránh cả cặp từ phía hông.
- Thử Earth ở 3,5 m/s. Với 0,9 giây báo Vồ mồi và 0,25 giây phản ứng, Earth có thể đi 2,275 m trên sân trống. Bề rộng cần thoát từ giữa làn là 1,75 m tính cả bán kính nhân vật 0,45 m. Thử lại khi sát tường hoặc bị chắn đường.
- Dựng lại từng chuỗi từ giữa sân, sát biên và trong góc, với hai Dash hoặc chỉ còn một lượt sẵn sàng. Ghi đường né thành công và các nhát trúng liên tiếp sau một sai lầm. Nếu bắt buộc dùng ba Dash liên tiếp hoặc không kịp thoát sau khi trúng nhát nhẹ, chỉnh góc quét, điểm đáp hoặc thời gian khóa hướng trước khi tăng sát thương.
- Thắng được với cả sáu hệ khi không lấy Rare. Không yêu cầu F, Q hay Omega Special. Các mốc trên là giả thuyết để thử trong 4C.

## Thứ tự bàn giao để chơi thử

| Mốc | Phạm vi | Điều kiện đi tiếp |
| --- | --- | --- |
| **4A · Tuyến và ba phòng mẫu** | Tách phòng, trạm, thưởng và kết thúc lượt. Dựng thử phòng 2, 7 và 11 với hình khối đơn giản. Dùng Bảng test vào thẳng từng phòng, giữ HP và chỉ số. | Mô phỏng đủ tuyến 14 phòng với dữ liệu tạm. Hạ Varkha đi tiếp, chọn thưởng không lặp. Người chơi nhận ra cách xử lý khác nhau ở hai phòng thường khi dùng cùng một đội hình. |
| **4B · Từ phố đến Varkha** | Hoàn thiện phòng 1–7 và trạm. Làm lại dáng quái cũ, thử tơ Varkha và đường tránh. | Chơi từ đồng hồ đến hết Varkha với sáu hệ. Kiểm tra tơ, ngủ đông, trứng và cổng sang 8. Ghi lại số lần trúng đòn vì khó nhìn. |
| **4C · Thử boss sớm** | Thử riêng từng chuỗi cận chiến của Kharvex ở phòng 14. Dùng bộ chỉ số sau 13 lượt chọn thưởng hợp lệ. | Cả sáu hệ đều có cách thắng, có thể né bằng bước ngang kết hợp Dash gốc. Kiểm tra cả kiểu đánh gần, đánh xa, đứng góc và chạy vòng. Chốt các dấu báo trước khi làm phòng dạy cơ chế. |
| **4D · Đường lên chiến hạm** | Hoàn thiện phòng 8–13, Liềm Gác và Bọ Kèn, ghép phòng 14 vào tuyến. | Cặp chém, bước bật ngang và bổ trễ có cùng dấu báo ở quái lẫn boss. Kiểm tra đường thoát ở góc và hai đầu cầu. |
| **4E · Cân bằng cả tầng** | Chạy toàn tuyến, cân lại chiêu, vị trí trạm, số địch và nhịp nghỉ theo dữ liệu, cập nhật hướng dẫn. | Đủ sáu lượt thắng thực chiến, ít nhất một lượt mỗi hệ, không dùng Dọn quái hay chỉnh chỉ số. Chơi lại, thua ở cả hai boss và đổi hệ đều làm sạch trạng thái. |

### Tiếp viện sau phản hồi 4B

[Thay đổi #85](https://github.com/Tuankien111/Keneji_rougelike_project/issues/85) áp dụng cho 10 phòng thường. Mỗi lần vào phòng rút tổng 10–15 quái và số mở màn 3–5. Mỗi mốc 3 quái bị hạ gọi thêm tối đa 3 con tại vị trí ngẫu nhiên, giữ tối đa 5 quái sống cùng lúc. Hạ nhiều quái cùng đòn vẫn giữ phần dư sang mốc sau. Hết quái trên sân khi còn dự bị chưa mở cổng. Giữ nguyên tinh anh 6 và 13, Varkha ở 7 và trận cuối 14.

### Kết quả 4B và điểm nối sang 4C

- [Kế hoạch, ảnh và cách thử](docs/4b/README.md) đi theo ba chặng. Phòng 1–3 dạy đổi làn và chọn lối tắt. Phòng 4–6 dạy đọc tín hiệu môi trường và dùng tơ cản quái. Phòng 7 kiểm tra né ngang khi Varkha khóa hướng.
- [Kịch bản mô phỏng](tests/phase-4b.test.ts) kiểm tra hai loại bẫy, hai đầu dây, Strike của sáu hệ, tốc chạy khi dính tơ, giáp, trứng và cổng sau Varkha. Trước khi chốt cân bằng cần ghi số đòn khó nhìn theo hệ và HP còn lại khi thắng bằng thao tác thật.

### Kết quả 4C và điểm nối sang 4D

- [Kế hoạch, ảnh và số đo](docs/4c/README.md) ghi lại trận trên thang nâng. Vào thử giữ HP và chỉ số của Keneji. Kharvex luôn bắt đầu ở 100% HP.
- [Mô phỏng](tests/kharvex.test.ts) kiểm tra sáu hệ không dùng Rare, né sát biên và góc, chuỗi dài nhất và kỹ năng từng hệ. Cần đối chiếu chênh lệch thời gian hạ boss và khả năng chạy vòng né đòn khi người chơi tự điều khiển.
- 4D dùng cùng cách báo hướng càng, cánh và dải bổ cho Liềm Gác và Bọ Kèn ở phòng 8–13. 4E đo lại thời gian cả lượt và cân bằng sau khi có kết quả chơi thực tế.

### Nền tảng từ 4A

- [Dữ liệu tầng 0](src/game/floor-zero.ts) quy định cảnh, vai trò, bố cục, chỉ dẫn và lối ra. [Quản lý lượt](src/game/run.ts) giữ chỉ số và lịch thưởng qua Varkha. Bảng test có thể nhảy đến bất kỳ phòng nào khi còn sống. Giữ HP, chỉ số và các thưởng đã chọn. Vào phòng mới nạp đầy Mana và cấp đủ 8 lông cho Aero.
- [Bố cục](src/modules/run-rooms.ts), [chiến đấu](src/modules/run-combat.ts) và [điểm vào game](src/main.ts) dùng cùng dữ liệu để đổi sân, camera, HUD và cổng. Sân Varkha có tơ trang trí tại bốn góc. Từ 4B Varkha có thể khóa hướng và bắn tơ. Phòng 14 tạm dùng Hộ Vệ và Liềm Gác để kiểm tra kết thúc lượt trước khi thử Kharvex.
- [Cổng](src/game/elements.ts) xếp Rare vào một trong 13 phòng thưởng. Mỗi Uncommon hiện tối đa ba lần. Phòng 6 mở cổng trước trạm, phòng 7 mở cổng ngay tại sân Varkha. Khi có tầng 1, cần tính thêm lượt chọn sau boss cuối tầng 0.
- Khi thử đòn, đối chiếu [Thunder](src/modules/attacks.ts), [búa](src/modules/hammer.ts), [cú lao](src/modules/special.ts), [Pyro và Galacier](src/modules/casting.ts), [Aero](src/modules/wind.ts), [Nature và Earth](src/modules/fighter.ts), [tường đá](src/modules/earth-wall.ts) và [di chuyển](src/modules/player.ts). Kiểm tra cả sát thương theo thời gian, đổi giai đoạn, xử lý đạn gặp tường và các kỹ năng còn hoạt động lúc kết thúc phòng.

### Kiểm tra sơ bộ sức mạnh từ cổng

Đã gọi riêng `createFloor`, `offer` và `applyUpgrade` của [bản 1b2911c](https://github.com/Tuankien111/Keneji_rougelike_project/blob/1b2911c/src/game/elements.ts) cho 5, 13 và 14 lần chọn. Mỗi cấu hình chạy 1.000 lượt mỗi hệ, chọn ngẫu nhiên một trong hai cổng, bắt đầu ở chỉ số gốc. Để lặp lại, đặt hạt giống bằng số lượt 1–1.000 nhân 48.271, mỗi lần rút nhân 16.807 lấy dư 2.147.483.647, trừ 1 rồi chia 2.147.483.646. Dùng cùng bộ sinh số cho rút thưởng và chọn cổng trái khi giá trị dưới 0,5.

| Chỉ số trung bình | Sau 5 lần chọn | Sau 13 lần chọn | Tình huống cần thử |
| --- | --- | --- | --- |
| Tốc chạy Aero | 169,0% | 206,2% | Chạy sát biên có né được mọi chuỗi mà không cần đọc hướng bật ngang không? |
| Tốc chạy Earth | 86,3% | 120,7% | Thử cả Earth ở 70% gốc để đảm bảo không buộc lấy cổng tốc độ. |
| Tốc đánh Galacier | ×0,91 | ×1,23 | Đo số cú móc trong một lần boss mắc càng khi có Băng vực. |
| HP tối đa Pyro | 91,8 | 110,1 | So sánh rủi ro trúng đòn với lượt chỉ có 75 HP. |

Cả 18.000 lượt rút đều có hai lựa chọn khác nhau mỗi lần, đúng một Rare hợp lệ mỗi lượt và đúng giới hạn từng Uncommon. Đây là mô phỏng thưởng độc lập cho tầng đầu. Chưa có số đo thắng thua hay thời lượng của tuyến 14 trận.

### Đo độ khó và khả năng học đòn

1. Lưu mã lượt thử, hệ, thưởng đã chọn, thời gian từng phòng, HP lúc vào và ra, đòn gây chết, số Dash còn lại, thời gian khựng đã tận dụng, độ dài chuỗi trúng liên tiếp và lần thử thứ mấy. Tách lượt dọn nhanh kiểm tra luồng khỏi lượt thực chiến.
2. Mỗi hệ thử ít nhất ba lần trên cùng một tuyến, thêm một lượt không lấy Rare và một lượt bắt đầu chuỗi với một Dash sẵn sàng. So sánh Varkha với Kharvex qua thời gian giao tranh, lượng HP mất theo phần trăm và số lần phải chơi lại. Kiểm tra người chơi có né tốt hơn khi gặp lại cùng dấu báo. Nếu chỉ kéo dài trận, sửa nhịp và cách nối đòn trước khi tăng HP.
3. Dự toán một lượt thắng khoảng **16–22 phút**. Mốc giữa gồm 10 phòng thường × 50 giây, hai tinh anh × 75 giây, Varkha 90 giây, Kharvex 180 giây và 180 giây cho đồng hồ, trạm, cổng, chuyển cảnh. Tổng 18 phút 20 giây. Đo lại sau khi chơi thử, không đặt đồng hồ đếm ngược.
4. Trên PC mục tiêu, kiểm tra góc nhìn mặc định và góc thấp với bão Nature, Băng vực, sóng Pyro và vệt báo nhát chém cùng các hiệu ứng của trận. Đo riêng từng hệ, hướng tới 60 FPS, ưu tiên giữ rõ điểm ngắm và cảnh báo. Chỉ chuyển sang nâng cấp riêng theo hệ khi phân biệt được lỗi đọc đòn, chênh lệch sức mạnh do cổng và độ khó của boss.
