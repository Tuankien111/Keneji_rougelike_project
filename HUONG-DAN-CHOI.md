# Hướng dẫn chơi Keneji

### Thử hình ảnh Pixel

- Chọn **Demo 4C → một hệ → Sẵn sàng**, rồi bắt đầu phòng 1. Để thử hiệu ứng nhiều lần, chọn **Phòng tập**.
- Trong **Đồ họa**, thử đổi **Cỡ điểm ảnh** ngay khi đang tạm dừng. **Lớn** cho ô màu to, **Nhỏ** giữ nhiều chi tiết hơn. Khi đổi cỡ trong trận, bạn có thể dùng WASD và Esc ngay mà không cần nhấp lại vào sân. Trên điện thoại, xoay dọc để thấy bảng chỉnh. Khi xoay ngang, game dành màn hình cho trận đánh.
- **Xem 3D gốc** mở chế độ hiện tại ở một tab mới, bắt đầu lượt riêng. Quay lại tab cũ để tiếp tục trận Pixel. **Từ điển đồ họa** mở trang có thể bật tắt bốn hiệu ứng minh họa.
- Có thể góp ý theo mẫu “Phòng 1, hệ Lửa, ô vừa. Tăng tương phản giữa áo và nền, giảm quầng sáng để thấy đường húc rõ hơn.”


**Chọn Demo 4C để vượt ải hoặc Phòng tập để né đòn, đấu boss và thử kỹ năng trên hình nhân.** Đổi chế độ, tải lại trang hoặc đóng game sẽ kết thúc lượt hiện tại.

Xem [README](README.md) để biết cách mở game và tiến độ của từng phần.

| Chế độ | Địa chỉ khi chạy `npm run dev` |
| --- | --- |
| Demo 4C · Tầng 0 | `http://localhost:5173/?encounter=run4c` |
| Phòng tập | `http://localhost:5173/?encounter=training` hoặc trang gốc |

Đường dẫn cũ `?encounter=dodge` cũng mở Phòng tập này.

Để thêm biểu tượng Thunder vào màn hình chính, mở game trong Safari trên iPhone hoặc Chrome trên Android rồi chọn **Thêm vào màn hình chính** trong menu chia sẻ hoặc menu trình duyệt. Biểu tượng mở trang gốc của game. Vẫn cần truy cập được máy chủ để tải game.

Các liên kết cũ `?encounter=run3a`, `?encounter=boss` và `?encounter=run2b` mở Demo 3A từ đồng hồ. Các trận thử 1B và hành trình 2A vẫn truy cập được bằng địa chỉ cũ.

## Điều khiển trên điện thoại

Chọn hệ rồi nhấn **Sẵn sàng**. Trên điện thoại, game hỏi bạn muốn **Đấu tập** hay **Vào tầng 0** và giữ nguyên hệ vừa chọn. Nhấn **Chọn lại hệ** để quay về đồng hồ. Bản ghim ra màn hình chính cũng có hộp chọn này.

Khi vào trận trong Phòng tập hoặc Demo 4C, bốn nút mờ nằm ở hai góc dưới của sân. Bạn có thể giữ L bằng ngón trái và dùng các nút bên phải cùng lúc.

Thao tác kéo hai ngón trên sân và HUD không phóng to trang ở cả hai hướng màn hình. Khi cầm dọc, vuốt một ngón để cuộn tới bảng test và các tùy chọn bên dưới sân. Bạn vẫn có thể chụm hoặc kéo hai ngón để đổi mức thu phóng ở khu vực ngoài sân và HUD.

| Nút | Thao tác | Tương ứng trên PC |
| --- | --- | --- |
| L | Kéo theo hướng muốn đi. Kéo càng xa tâm, Keneji càng chạy nhanh. Thả để dừng. | WASD |
| R1 | Chạm để đánh thường. Giữ và thả để dùng Omega Strike. | Chuột trái |
| R2 | Dùng Special của hệ đang chọn. | Chuột phải |
| R3 | Lướt theo hướng đang di chuyển. Khi đứng yên, lướt theo hướng Keneji đang nhìn. | Space |

**Trạng thái nút** · Chỉ hiện trên điện thoại.

- **Vùng tối và số giây** · Chiêu đang hồi. R3 chỉ hiện khi đã dùng hết lượt lướt.
- **Gạch chéo** · Chưa đủ điều kiện để dùng. Ví dụ, Aero còn đủ lông thì chưa thu được, hết lông thì chưa bắn được. Thunder chưa cầm lại búa thì chưa đánh thường được.
- **Ω ở góc phải trên R1** · Báo Omega Strike đã dùng được chưa. Vòng tròn quanh Ω đầy dần khi đang hồi.
- **Nút hoặc Ω mờ đi** · Không đủ Mana.

Phòng tập không có thời gian hồi chiêu nên nút không hiện số giây hồi của Special và Omega Strike.

**Ngắm** · Keneji tự ngắm địch còn sống gần nhất hoặc bia gần nhất trong Phòng tập. Chạm một điểm trong sân để chọn vị trí cho lần dùng R1 hoặc R2 tiếp theo. Sau đó game tự ngắm lại. Bạn cũng có thể đổi điểm ngắm trong khi giữ R1.

**Camera** · Màn hình luôn hiện toàn sân, không phóng to khi đang đánh. Khi cầm dọc, sân dịch lên để các nút không che Keneji.

**Dash-Strike** · Kéo L, chạm R3 rồi chạm R1 ngay khi lướt xong.

**Màn hình ngang** · Sân, HUD và các nút cần thiết nằm trong vùng hiển thị của trình duyệt, kể cả khi thanh Safari đang mở. Chạm **Tạm dừng** trên sân rồi chọn **Tiếp tục** hoặc **Chơi lại từ đầu** trong Demo 4C. Trong Phòng tập, chọn **Đổi hệ** để trở về đồng hồ. Khi dọn xong phòng, chạm thẻ thưởng để đi tiếp.

**Màn hình dọc** · Cuộn xuống dưới sân để mở **Bảng test**, **Vào thử** một phòng trong Demo 4C hoặc chỉnh camera. Xoay điện thoại giữ nguyên lượt đang chơi.

## Phòng tập · Sáu hệ

Chọn hệ trên đồng hồ rồi nhấn **Sẵn sàng**. Sân bắt đầu với **1 Húc Giáp và 2 Gai Nhãn**.

1. Chạm **Thêm bot** ở góc trên bên trái. Trận đấu tạm dừng khi bạn chọn loại và số lượng. Mỗi lần mở bảng, số lượng mặc định là 1.
2. Chọn Húc Giáp, Gai Nhãn, Liềm Gác, Liềm Tốc, Khiên Thép, Bào Tử, Phóng Mìn, Hộ Vệ Khe Nứt, Varkha, Kharvex hoặc Hình nhân. Nhấn **Thêm vào sân**. Nếu thiếu chỗ, game báo số bot thực tế đã thêm.
3. Chạm **Dọn bot** để xóa quái, boss, hình nhân, trứng, đạn và các vòng hồi sinh. Muốn thử sát thương trên sân yên tĩnh, dọn bot trước rồi chỉ thêm **Hình nhân**. Mỗi hình nhân có 100 HP.

Quái và boss bị hạ có thể hồi sinh sau 2 giây khi có chỗ trống. Khi còn 1 HP, Keneji hồi đầy sau 1 giây. Mở **Bảng test** để chỉnh chỉ số. Nhấn `R` để chọn lại hệ, đặt lại chỉ số và khôi phục ba quái ban đầu.

- Kỹ năng và Dash hồi ngay. Vẫn cần hoàn thành động tác, vận chiêu đủ lâu và giữ nhịp đánh thường của từng hệ.
- Thunder, Pyro, Galacier và Nature đầy Mana ngay sau mỗi lần dùng chiêu.
- Aero thu lông bằng chuột phải. Earth vẫn tiêu Giáp khi dùng địa chấn và cần đánh trúng để hồi Giáp.
- Phòng tập không có cổng nâng cấp hay trạm tiếp tế.

## Demo 4C · Từ đồng hồ đến Đỉnh tháp neo

1. Rê chuột lên huy hiệu để xem chỉ số. Chọn **Pyro**, **Aero**, **Nature**, **Galacier**, **Earth** hoặc **Thunder**. Đổi hệ tùy ý trước khi nhấn **Sẵn sàng** rồi bấm **Bắt đầu phòng 1**. Dùng `Tab` để di chuyển giữa các huy hiệu và `Enter` để chọn.
2. Di chuyển bằng `WASD`, ngắm bằng chuột, lướt bằng `Space`, tạm dừng bằng `Esc`. Nhấn `R` để bỏ lượt và về đồng hồ.
3. Sau mỗi trận từ 1 đến 13, nhấn `1` hoặc `2`, bấm thẻ hoặc cổng để nhận một trong hai nâng cấp. Hai cổng cùng dẫn tới một nơi. Sau thưởng phòng 6 là trạm tiếp tế. Hạ Varkha ở phòng 7 rồi chọn cổng sang phòng 8. Hạ Kharvex ở phòng 14 để kết thúc lượt.
4. Khi sang phòng hoặc dùng **Vào thử**, Earth hồi đầy Giáp theo mức tối đa hiện tại. Mana tự đầy và Aero nhận đủ 8 lông vũ. HP, Nhựa Sống, thời gian hồi Dash và nâng cấp theo bạn qua phòng. Cổng HP cộng cả máu hiện có và tối đa. Nhấn `R` để chọn hệ và bắt đầu lại.

| Hệ | Chạm trái | Giữ trái | Chuột phải |
| --- | --- | --- | --- |
| Nature · Sylvaris | Quất roi phóng kiếm khí xuyên địch 8 m. Mỗi chuỗi gồm 4 nhát. Lướt rồi chạm để đâm 7 m và gieo hạt. Kiếm khí kích nổ hạt. | Giữ tối đa 2 giây rồi thả. Bão kiếm bán kính 5 m đi theo bạn trong 3 giây. Có thể chạy và Dash khi Keneji tự quất roi. Tốn 30 Mana. Đủ 5 Nhựa Sống sẽ tiêu hết để tăng sát thương. | Ngắm một địch trong 10 m. Roi gây sát thương và gieo hạt. Quái thường còn bị kéo về và choáng 1,5 giây. Tốn 15 Mana kể cả khi hụt. |
| Earth · Titanheart | Đấm kéo rồi vỗ ép địch trong tầm 3,25 m. Đòn thứ ba đập đất trong bán kính 3,9 m. Đánh trúng hồi Giáp. Sau Dash, chạm trái để dựng cột đá trong tầm 3,25 m đẩy địch, va tường gây choáng. | Giữ trái để tự nhảy giậm ba lần, tiêu tối đa 30 Giáp. Hai lần đầu tại chỗ. Lần cuối mạnh nhất, cho phép di chuyển bằng WASD ở 50% tốc độ. Hồi 8 giây. | Húc theo hướng ngắm 5 m trong 0,4 giây, gây 60% sát thương, đẩy quái thường 3 m và choáng 0,75 giây. Hồi 5 giây. |
| Aero · Skyreaver | Bắn một lông xuyên quái tới vật cản hoặc biên sân. Lướt rồi chạm trái để gọi lốc 10 m cuốn và hất tung địch. Không tốn lông, không gây sát thương. | Bắn quạt khi thả. Từ một lông, thêm một mỗi 0,25 giây. Sau 2 giây tự bắn toàn bộ lông sẵn sàng. | Thu tất cả lông về. Mỗi đợt thu chỉ hất nhẹ từng quái một lần, không gây sát thương. |
| Galacier · Frostmaul | Móc luân phiên theo hướng ngắm, tầm 2,82 m. Chạm sau Dash để đập đất hất tung quái. | Giữ 1 giây, tốn 30 Mana để gọi ba rồng băng rồi chạm trái để phóng từng con. | Dựng dãy băng từ chân Keneji tới điểm ngắm, xa nhất 13 m. Mỗi địch trên đường chỉ bị hất một lần. Hồi 3 giây. |
| Pyro · Ignivar | Bắn mũi tên lửa gây đốt. Chạm trái trong 0,25 giây sau khi lướt xong để [bắn một mũi tên mạnh và nhanh hơn](docs/4c/elemental-vfx/README.md). | Vòng lửa đi theo Keneji và đốt địch tới gần. Thả hoặc giữ đủ 4 giây để quét toàn sân. Sóng đốt mạnh trong 2 giây, tối đa 4 nhịp. Tốn 30 Mana một lần, hồi 7 giây từ lúc phát sóng. | Hai đợt mưa tên rơi cách nhau 0,8 giây tại cùng điểm ngắm ban đầu. Tốn 15 Mana, hồi 4 giây. |
| Thunder · Mijonia | Combo ba đòn, mỗi nhát hồi 3 Mana cho từng địch chịu sát thương. Đập sau Dash không hồi Mana. | Thả để lao theo búa, tốn 35 trong 75 Mana ban đầu | Ném và thu búa. Chờ 1 giây sau khi thu mới ném tiếp. |

Gió khởi đầu với A.SPD ×1,2 và tốc chạy 150%. Gió không dùng Mana. Hết lông thì bấm phải để thu. Qua cổng hoặc dùng **Vào thử** sẽ lập tức có đủ 8 lông, kể cả khi chưa thu. Khi giữ, từng lông di chuyển từ khung cánh cơ khí ra trước mặt. Đủ tám lông ở giây 1,75. Khi chưa nâng cấp, mỗi lông gây 11,25 sát thương trước chí mạng và giảm trừ, tổng 90 khi cả quạt trúng. Khi tụ, gió cuộn vào quanh Keneji và dày dần theo số lông. Đủ tám lông thì có vòng gió sáng quanh người. Vệt gió xoắn dài theo lông bắn ra, tan khi lông dừng và thu ngắn khi bay về. Chỉ chạm nhanh chuột trái mới được xét chí mạng và hưởng tốc độ đánh.

**Băng** giảm một nửa sát thương nhận vào khi vận chiêu. Thả sớm sẽ hủy rồng, Lướt cũng hủy. Rồng chỉ hồi Mana khi hạ địch, mỗi con tối đa 15. Trong 10 giây **Băng vực** (phím `F`), không gọi được rồng. Sân phủ pha lê tím và Galacier biến thân thành nhân dạng pha lê với hai găng khổng lồ, trạng thái cuồng nộ. Biến thân chỉ đổi hình ảnh, tầm đánh và vùng trúng đòn giữ nguyên. Băng vực làm chậm di chuyển và nhịp đánh của địch từ 30% lên 90%, nhân đôi tốc độ đánh thường và cộng sát thương bằng nửa Mana đã tiêu, tối đa 50. Tiêu 100 Mana nâng đòn cơ bản từ 30 lên 80. Nhấn phải trong cuồng nộ để dựng dãy băng rộng và cao gấp 1,5 lần. Dãy này gây 100% sát thương sau thưởng Mana (80 trong ví dụ trên), hất mỗi mục tiêu một lần. Dãy thường gây 45%. Cả hai giữ tầm 13 m và hồi 3 giây.

**Pyro** hồi 3 Mana cho mỗi mục tiêu chịu sát thương trực tiếp từ mũi tên thường, mưa tên hoặc sóng lửa. Đốt gây sát thương mỗi 0,5 giây, không hồi Mana và không cộng dồn. Dash-Strike gây 150% sát thương cơ bản lên địch đầu tiên và 60% lên các địch khác trong bán kính 2 m. Đòn này không chí mạng, không gây hoặc làm mới đốt, không tốn hay hồi Mana.

**Nature** chỉ hồi máu khi hạt nổ trúng địch: mỗi lần 5 HP, tối đa 5 HP mỗi trận. Khi đang đầy máu, vụ nổ không tính vào giới hạn này.

### Ulti · Phím F

Cả sáu hệ đều có Ulti. Nhấn `F` hoặc chạm nút **F** trên màn hình cảm ứng rồi chờ 3 giây để vòng phép dưới chân hoàn thành. Lúc vận chiêu bạn vẫn di chuyển được, không dùng được chiêu khác và giảm 50% sát thương nhận. Lướt sẽ hủy chiêu. Đòn nặng chỉ ngắt được ở khoảnh khắc đầu, trước khi giảm sát thương có hiệu lực.

| Hệ | Ulti | Hiệu ứng |
| --- | --- | --- |
| Thunder | Lôi Phạt | Sét liên tục đánh vào địch trong 15 m suốt 6 giây. Tia cuối rất lớn và gây choáng. |
| Nature | Rừng Gai Cổ | Rừng gai bán kính 6 m trong 7 giây. Trói địch lúc mọc, làm chậm, gây sát thương và gieo hạt. |
| Earth | Sơn Băng | Hồi đầy Giáp. Tám tảng đá rơi xuống địch, sau đó là một tảng khổng lồ. |
| Aero | Nhãn Bão | Lốc lớn đuổi theo và hút địch trong 6 giây. Thu toàn bộ lông về. |
| Pyro | Nhật Trụy | Mặt trời rơi xuống điểm ngắm trong 12 m, để lại nền cháy 6 giây. |
| Galacier | Băng vực | Cuồng nộ trong 10 giây, như mô tả ở phần Băng phía trên. |

Thunder, Nature, Pyro và Galacier tiêu toàn bộ Mana để tăng sát thương, phần cộng thêm tối đa 50. Ulti hồi sau 30 giây, riêng Băng vực là 10 giây. Thời gian hồi giữ nguyên khi sang phòng.

### Tầng ngẫu nhiên

Mỗi lượt xáo lại thứ tự 10 phòng thường và không lặp bản đồ. Mỗi phòng rút 3–5 loại quái thường, số lượng và điểm xuất hiện cũng ngẫu nhiên. Phòng tinh anh 6 và 13, Varkha ở phòng 7 và Kharvex ở phòng 14 giữ nguyên vị trí và đội hình.

### Tiếp viện trong phòng thường

Phòng 1–5 và 8–12 có tổng cộng **10–15 quái**. Màn hình đầu phòng cho biết tổng số và số xuất hiện ban đầu, từ 3 đến 5 con. Cứ hạ đủ 3 con, tối đa 3 quái mới được gọi đến các điểm ngẫu nhiên. Vòng tím báo vị trí trước 0,8 giây. Khi số dự bị còn ít, chỉ những con còn lại xuất hiện.

Ví dụ, phòng có 11 quái và mở đầu 4 con sẽ gọi thêm 3, 3 rồi 1 con khi bộ đếm đạt 3, 6 và 9. Kể cả lúc sân trống, bạn cần đợi tiếp viện và hạ đủ 11 con để mở cổng. Các trận tinh anh và boss giữ đội hình riêng.

### Cách thử nhanh 14 phòng và 13 lần nhận thưởng

- Sau **Sẵn sàng**, mở **Bảng test**, chọn phòng rồi nhấn **Vào thử** và **Bắt đầu**. Bạn giữ HP, chỉ số và các nâng cấp đã nhận. Các phòng bỏ qua không cấp thưởng. Bộ đếm phòng tính từ điểm vào thử.
- Thử **Khu phong tỏa** và **Cầu rễ** với cùng một hệ. Tên phòng hiện trong danh sách vì thứ tự đổi theo từng lượt. Ở Khu phong tỏa có thể đánh vỡ từng đoạn rào cam. Ở Cầu rễ phải lách qua khe giữa các kiện hàng. [Xem ảnh và cách đối chiếu](docs/4a/README.md).

- Bấm **Bảng test** để ẩn hoặc hiện. Kéo thanh trước hoặc trong trận để chỉnh HP tối đa, Mana tối đa (Thunder, Galacier, Pyro, Nature), Giáp tối đa (Earth), DMG, CR, CD, SPD và A.SPD. Chỉnh HP và Mana tối đa sẽ thay đổi lượng hiện tại theo chênh lệch. Các giá trị theo bạn sang phòng sau, nâng cấp cộng tiếp trên giá trị đã chỉnh.
- Bấm **Dọn quái** khi đang chiến đấu. Mỗi địch nhận một đòn 9.999 sát thương, kể cả tinh anh và boss. Đạn, vòng triệu hồi và quái dự bị được dọn cùng lúc. Thống kê chỉ tính các quái thực sự bị hạ. Bấm **Bắt đầu phòng** sau khi chọn cổng.
- Thử đặt CR ở 75% và A.SPD ở 2,5. Hai nâng cấp này sẽ bị loại khỏi lần rút tiếp theo. Gió cũng không gặp cổng Mana. Đặt lại bằng `R` rồi chọn hệ mới để đối chiếu chỉ số gốc.

### Từ Phố vỡ đến Ga phủ tơ

Các link cũ `?encounter=run4a` và `?encounter=run4b` mở cùng Demo 4C. [Xem ảnh bảy phòng](docs/4b/README.md).

| Phòng | Cách vượt |
| --- | --- |
| Trạm tiền tiêu | Né ngang Húc Giáp, dùng xe để che đạn rồi vòng ra sau áp sát Gai Nhãn. |
| Khu phong tỏa | Giữ rào cam làm vật chắn hoặc đánh vỡ một đoạn để đổi làn. |
| Đường vành đai | Hai lối tắt qua hố sụt có mìn nổ luân phiên. Đi vòng khi lối gần nhất đang đỏ. |
| Sân ga | Đèn sáng dọc ray báo trước một giây. Khi điện chạy, đi vòng đầu ray hoặc Dash qua. |
| Phòng điều độ | Tơ cản Húc Giáp. Đi xuyên dây làm giảm 25% tốc chạy đến 1,5 giây sau khi rời tơ. Dash xuyên hoặc dùng Strike đánh một ổ vàng để gỡ dây đó. |
| 6 · Chốt Khe Nứt | Dụ Hộ Vệ ra khỏi toa tàu. Đứng trong tâm an toàn hoặc ngoài vành gai. Chọn cổng để đến trạm tiếp tế. |
| 7 · Varkha | Đứng xa hơn 8 m liên tục 1,5 giây khiến Varkha nhắm phun axit khi rảnh. Lách ngang vạch ngắm trong khoảng 0,77 giây. Trúng axit gây độc và giảm 25% tốc chạy trong 1,5 giây. Vẫn Dash được. |

### Phòng 14 · Kharvex, Đao Dực

Trong **Demo 4C**, đi qua 13 cổng thưởng hoặc chọn hệ rồi vào **Bảng test → 14 · Kharvex → Vào thử**. Trên điện thoại, chọn phòng khi đang cầm dọc rồi xoay ngang. Đại tướng tầng 0 có **5.600 HP**. Hãy nhìn màu dưới chân và đếm nhịp trên thanh máu boss.

- **Vồ mồi ×3** — Kharvex ngắm lại trước mỗi lần lướt tối đa 5 m. Vòng vàng chỉ điểm đáp. Nhát quét sau khi đáp phủ gần hết nửa vòng trước mặt, hãy vòng ra sau lưng. Mỗi nhát trúng để lại một Vết thương. Đợi hết nhịp thứ ba rồi mới quay lại.
- **Thập Tự Trảm** — Đòn chí mạng, bắt buộc phải né. Kharvex tụ chữ X trong 1,1 giây (0,83 giây sau lột xác) rồi phóng theo làn tím rộng 5,6 m. Trúng đòn mất 60 HP, choáng 0,8 giây và nhận đủ ba Vết thương. Trong Băng vực của Galacier, làn này đổi sang vàng cam để nổi trên sân tím. Làn bám theo bạn cho tới lúc phóng, nên hãy giữ một lượt Dash và lướt ngang đúng lúc chữ X rời tay.
- **Bổ dọc và Liệt địa trảm** — Né cú bổ, sau đó Kharvex nhắm lại vào bạn và nhát chém chạy thẳng theo mặt đất tối đa 13 m. Bước ngang khỏi làn đỏ rộng 2,7 m. Trúng đòn mất 26 HP, khựng và chậm 30% trong 1 giây. Vết nứt chỉ xoay được 60° so với cú bổ, nên đứng sau lưng là an toàn.
- **Lao xuyên** — Đường đỏ bám theo bạn cho tới lúc lao. Tránh đường đỏ trước khi hai càng vụt qua. Cả đường lao đều nguy hiểm. Nếu boss bị chặn sát tường, nó vẫn chém tại chỗ trong vòng đỏ. Trúng đòn bị choáng 0,4 giây.
- **Song liềm** — Hai nhát chém nặng tầm 2,82 m đổi bên rất nhanh, mỗi nhát quét rộng khoảng 155°. Trúng nhát đầu sẽ ngắt vận chiêu và làm bạn khựng khoảng 0,067 giây. Bạn vẫn có thể Dash né nhát thứ hai sau khi hết khựng. Hãy lách ra sau lưng hoặc lùi khỏi tầm quét.

**Vết thương** cộng tối đa ba tầng trong 4 giây. Mỗi tầng rút 1 HP mỗi giây, xuyên Giáp nhưng không thể kết liễu bạn. Số tầng hiện cạnh thanh máu và thành vết chém đỏ trên người Keneji.

Ở **70% HP**, Kharvex bật khiên, nhảy về giữa sân rồi chém kiếm khí độc về phía bạn trong 3 giây. Khiên miễn mọi sát thương và đẩy người đứng sát ra ngoài. Kiếm khí bay hết sân, hãy chạy vòng liên tục quanh Kharvex để né. Mỗi nhát trúng gây 10 sát thương và một tầng **Độc**. Độc cộng tối đa ba tầng trong 5 giây, mỗi tầng rút 2 HP mỗi giây nhưng không kết liễu bạn. Sau đó Kharvex đổi thứ tự ra đòn.

Tới **35% HP**, nó bỏ dở đòn đang tung, bung cánh và tăng tốc từ 7,5 lên 10,5 m/s. Sau ba cú vồ còn có chữ X. Sau Song liềm hoặc Liệt địa trảm còn có Lao xuyên. Khi đã có cánh, Kharvex còn **Giáng địa chấn**: bay lên, khóa vị trí của bạn rồi lao xuống. Dash ra khỏi vòng đỏ bán kính 3,9 m khi vòng ngừng bám theo. Trúng đòn mất 30 HP và choáng 0,5 giây. Chờ dòng **Hở sườn** trước khi dồn sát thương. [Xem ảnh và nhịp đòn](docs/4c/kharvex/README.md).

### Né bẫy và đối phó với quái

Các phòng ngoài sân Varkha rộng 34 × 26 m. Khi đĩa gai dưới chân sáng đỏ, bạn có một giây để rời vùng hoặc Dash qua lúc gai bật. Mỗi đợt gây 12 sát thương. Bẫy tắt sau khi hết quái. Sân Varkha vẫn rộng 26 × 20 m.

| Đối thủ mới | Cách đối phó |
| --- | --- |
| Khiên Thép | Vòng ra sau hoặc né cú húc rồi tận dụng 1,6 giây hở khiên. Mưa tên rơi từ trên và đốt theo thời gian xuyên khiên. |
| Phóng Mìn | Đổi hướng khi thấy vòng đỏ đón đầu. Mìn nổ sau 1,5 giây. Hạ hoặc làm choáng Phóng Mìn để hủy mìn. |
| Liềm Gác | Lách qua hông sau nhát đầu. Nhát thứ hai vẫn chém theo trục cũ. |
| Liềm Tốc | Chúng áp sát lệch nhịp. Rời vòng cam hoặc dùng Dash Strike ngắt cú chém. |
| Bào Tử | Vòng tím khóa tại vị trí cũ trong một giây. Chạy ra ngoài kể cả khi đang nấp sau tường. |
| Hộ Vệ Khe Nứt | Ngắt dấu cam hoặc đổi hướng để tránh đòn đón đầu. Né cú dậm khi đứng gần. Với vành gai đỏ, chạy vào tâm trống hoặc ra hẳn ngoài vòng. Khi Hộ Vệ còn nửa máu, để ý dấu thứ hai. Phản công khi giáp chuyển xanh. Hạ cả quái đi cùng để mở trạm. |
| Varkha | Né ngang vệt húc, rời vòng nứt và Dash xuyên mép sóng độc. Đánh vào lõi khi nó mở. Ở 50% HP, phá ba trứng trong 5 giây. Sau đó chú ý vụ nổ trễ cuối cú húc. |

**Điện** · Mỗi địch mất máu trực tiếp do búa đều bị sét vàng đánh xuống. Bấm phải để ném búa, tạo bãi điện viền vàng. Giữ trái rồi thả để hóa sét lao theo búa. Khi đáp, Keneji hiện lại và các nhánh điện bật lên quanh điểm đáp. Địch bị nhiễm điện có thêm các dòng điện vàng chạy quanh thân trong 2 giây.

**Ngắm và ném búa** · Rê chuột trên sân để ngắm bằng vòng xanh. Vòng vẫn hiện khi trỏ vào Varkha hoặc vùng báo đòn. Con trỏ chuột hiện lại khi ra khỏi sân hoặc dùng giao diện. Sau khi thu, chờ đúng 1 giây từ lúc búa về tay mới ném lại được. Trong lúc chờ vẫn có thể đánh gần và dùng chiêu lao. Tạm dừng cũng dừng bộ đếm.

**Trạm tiếp tế** tự hồi một lần 30% HP tối đa, làm tròn tới đơn vị gần nhất và giới hạn ở mức đầy. Nếu có 126/200 HP, bạn sẽ rời trạm với 186/200 HP. Kiểm tra thưởng rồi chọn **Đến Giao lộ Khe Nứt** và **Bắt đầu trận Varkha**.

**Kết quả** ghi thời gian chiến đấu, số quái hạ và phòng đã dọn. Thời gian chọn cổng, ở trạm hoặc tạm dừng được loại khỏi đồng hồ. Trong Demo 4C, hạ Varkha mở cổng sang phòng 8. Thắng khi dọn phòng 14 và còn HP. Gục ở bất cứ đâu đều kết thúc lượt. Chọn **Chơi lại từ đầu** hoặc nhấn `R` để về đồng hồ.

## Hành trình 2A · Qua hai phòng

1. Mở `?encounter=run` rồi chọn **Bắt đầu phòng 1**. Tại **Trạm tiền tiêu**, Keneji có 100/100 HP, 70/70 năng lượng và hai lượt Dash. Né ngang khi quái khóa hướng, nấp sau tường cứng để tránh đạn và dụ Húc Giáp húc vào tường.
2. Hạ cả hai quái và chờ đạn bay hết để mở cổng. Bấm thẻ hoặc lòng cổng, dùng `1` / `2`, hoặc dùng `Tab` tới thẻ rồi nhấn `Enter` hay `Space`. Các thẻ vẫn dùng được khi cổng nằm ngoài khung camera.
3. Đọc đội hình mới ở **Khu phong tỏa** rồi chọn **Bắt đầu phòng 2**. Cả hai cổng nạp đủ 70 năng lượng, trả búa về tay và hồi đủ lượt Dash. Thưởng vừa chọn hiện trên thanh phòng cho đến hết lượt.
4. Dọn phòng 2 để thắng. Keneji gục ở phòng nào thì lượt kết thúc ở phòng đó. Màn kết quả ghi phòng đã tới, HP và thưởng.

| Cổng | Hiệu lực trong lượt | Đội hình phòng 2 |
| --- | --- | --- |
| `1` · **Sinh lực** | +25 HP hiện tại và +25 HP tối đa. Ví dụ, 48/100 thành 73/125. | 2 Húc Giáp · 1 Gai Nhãn |
| `2` · **Bước sấm** | Thêm một lượt Dash, tổng cộng ba. HP giữ nguyên khi vào phòng. | 1 Húc Giáp · 2 Gai Nhãn |

HUD dưới sân theo dõi máu hiện tại/tối đa, thời gian hồi từng lượt Dash và năng lượng. Mỗi cú lao theo búa tốn 35 năng lượng. Năng lượng nạp lại khi vào phòng mới. Trong trận, nhấn `Esc` hoặc **Tạm dừng** để dừng. Đổi tab hay mất tiêu điểm cũng dừng trận. Khi quay lại, nhấn `Esc` hoặc **Tiếp tục**. Tại màn giới thiệu, chọn cổng và màn kết quả, trận chờ thao tác tương ứng.

Nhấn `R`, **Lượt mới** hoặc **Chơi lại từ đầu** ở màn kết quả để quay về màn giới thiệu phòng 1 ngay trên trang, với 100/100 HP, 70 năng lượng, hai Dash và lựa chọn thưởng mới. Tải lại trang cũng mở một lượt mới.

Để thử chọn cổng bằng bàn phím, thả Space đã giữ từ trong trận rồi dùng một lần nhấn mới trên thẻ đang có tiêu điểm. Khi xoay camera ở màn chọn, ánh sáng và con trỏ tay theo lòng cổng nhìn thấy tại vị trí chuột. [Ảnh màn chọn và kết quả hai nhánh](docs/kiem-tra-42/README.md#ảnh-từ-bản-đóng-gói)

## Trận Varkha, Mẫu Chúa Khe Nứt

[Ảnh chiêu thức của Varkha](docs/4c/varkha/varkha.png) · Độc có màu xanh lá ở pha 1 và tím ở pha 2. Khi đầu lâu hiện trên đầu Keneji, xem số cộng dồn và thời gian còn lại trên thanh boss.

| Cộng dồn độc | Thời gian tính từ đòn trúng mới nhất | HP mất mỗi 0,2 giây |
| --- | --- | --- |
| 1 | 1 giây | 1 |
| 2 | 2 giây | 1 |
| 3 | 3 giây | 2 |

Mỗi đòn trúng của Varkha thêm một cộng dồn. Khi đã đủ ba, đòn trúng tiếp theo làm mới thời gian về 3 giây. Nhịp mất máu tiếp tục đều. Hết thời gian, cả ba mức đều mất. Dash né được đòn đầu nhưng không tẩy độc đã dính. Độc trừ thẳng HP, xuyên Giáp Earth và giảm sát thương khi Galacier vận chiêu. Vũng axit sau va chạm chỉ là hiệu ứng.

Sau phòng 6 và trạm tiếp tế, vào Ga phủ tơ cùng hệ và các nâng cấp đã chọn. Thanh phía trên sân hiện tên, đòn đang ra, HP và pha của Varkha. Vạch giữa thanh đánh dấu mốc ngủ đông ở 825/1.650 HP. Máu Keneji nằm ở ô **Máu Keneji** dưới sân. Ô **Báo đòn** chuyển vàng khi Varkha lấy đà húc còn ngắt được và đỏ khi hướng húc đã khóa, vết nứt, sóng chấn động hoặc vòng nổ trễ sắp tới.

| Dấu hiệu | Cách xử lý |
| --- | --- |
| Dải húc có viền đứt nét | Varkha đang lấy đà. Ngắt bằng Dash Strike, vùng mạnh của cú lao hoặc lần chạm đầu vào bãi điện mới. Khi viền chuyển liền nét, hướng đã khóa và nó tiếp tục tấn công khi trúng đòn choáng. |
| Dải húc đã khóa hướng | Chạy sang một bên vệt hoặc Dash qua. Ở pha 2, rời vòng tím ở điểm Varkha dừng trước khi vòng trong co hết. Cú nổ tính sát thương riêng. |
| Các vòng nứt độc | Tiếp tục chạy ngang qua từng dấu. Tâm mỗi vòng cố định ngay khi xuất hiện. Pha 1 có năm vòng, pha 2 có bảy vòng ra nhanh hơn. |
| Vòng bổ và vành sóng độc | Có hai đợt ở pha 1 và ba đợt ở pha 2, lan tới 10,5 m. Đứng ngoài vành ngoài, hoặc đợi vòng bổ ở tâm tắt rồi Dash xuyên mép sóng đang lan. Khi vệt tắt và lõi xanh lộ ra, áp sát đánh combo. |

- **Ngủ đông** xảy ra một lần ở 825 HP. Varkha miễn sát thương đủ 5 giây, kể cả khi trứng đã vỡ hết. Mỗi trứng có 100 HP. Lúc Varkha tỉnh dậy và mất giáp, mỗi trứng còn sống nở thành một quái thường ngẫu nhiên. Nút **Dọn quái** bỏ qua cơ chế này để thử kết quả ngay.
- Varkha ép hai lưỡi hái về trước khi húc, gõ từng bên theo các vòng nứt và giương cả hai trước cú bổ. Dùng viền vùng báo để chọn hướng né. Vạch vàng mảnh quanh giao lộ đánh dấu mép sân. Phế tích và khe nứt xanh nằm ngoài vạch. Cảnh rìa có thể hạ xuống khi xoay hoặc hạ camera để giữ rõ Keneji và vùng báo.
- Lõi tím lộ ra khi giáp vỡ ở pha 2. Phản công khi lõi chuyển xanh sau sóng. Giáp giảm sát thương búa bay, còn lõi mở nhận thêm sát thương từ cả búa bay lẫn đánh thường. Varkha nhận tối đa hai lần sát thương búa bay liên tiếp, đủ cho cả lượt đi và về, rồi hồi một lần mỗi 0,32 giây mô phỏng. Ném và thu vẫn thực hiện được khi đã hết hạn mức, nhưng lần chạm dư không trừ máu. Trận mới bắt đầu với đủ hai lần.
- Bãi điện có một lần tác động trên mỗi mục tiêu và có thể làm chậm Varkha khi áp sát. Bãi chạm đúng lúc hướng húc đã khóa sẽ không gây choáng. Cú lao trúng vẫn gây nhiễm điện.
- Mỗi cú lao của Thunder tốn 35 Mana. Năng lượng giữ nguyên khi vỡ giáp. Hãy dùng đánh thường, Dash, Dash Strike, ném và thu trong phần còn lại của trận. Nếu HUD nhắc **Rê chuột lên sân để chọn điểm đáp**, rê chuột vào mặt sân và cách vị trí Keneji rồi mới thả. Nếu HUD báo **Vật cản chặn đường lao · Đổi hướng**, hãy đổi hướng ngắm. Thả lúc vòng đáp ẩn giữ nguyên năng lượng.
- Nhấn `Esc` để tạm dừng hoặc tiếp tục. Nhấn `R` để bỏ lượt và về đồng hồ.
- Khi vòng nứt cuối hết, ô **Báo đòn** xóa cảnh báo vết nứt. Ở pha 2, vẫn rời vòng nổ trễ màu cam sau cú húc. Bật **Giảm chuyển động** trong hệ điều hành để dừng xoay lõi, sao choáng và cổng. Hoạt ảnh mở giáp và vùng báo vẫn thể hiện diễn biến trận.
- Nếu trận Varkha giật, mở `?encounter=run4a&bong=nhe` để giảm độ phân giải bóng xuống 1024. Bỏ `&bong=nhe` để trở lại bóng 2048.

## Tập với Thunder

1. Chạy `npm ci` rồi `npm run dev` trong thư mục repo. Mở địa chỉ Vite in ra. Chọn **Phòng tập** → **Thunder** → **Sẵn sàng**.
2. Rê chuột vào khoảng giữa hai đích đứng cạnh nhau. Từ vị trí đầu, nhấn `Space` khi đứng yên.
3. Chạm nhanh chuột trái ngay khi vệt lướt tắt và HUD hiện **Chạm trái để đập**. Tìm vòng vàng của Dash Strike, thanh máu tụt và dấu choáng vàng trên hai đích. Đích đơn ở xa dùng để đối chiếu.

- Dùng `WASD` để di chuyển Keneji theo màn hình. Rê chuột trên mặt sân để xoay Keneji và di chuyển vòng ngắm xanh. Tọa độ XZ xuất hiện dưới sân.
- Nhấn `Space` để lướt theo hướng di chuyển. Khi đứng yên, Keneji lướt theo hướng nhìn. Vòng và vệt xanh ngọc báo đang lướt.
- Trong Phòng tập, bạn có thể Dash tiếp ngay khi kết thúc cú trước. Trong Demo 4C, mỗi lượt Dash hồi sau 1,5 giây và khoảng chờ mặc định giữa hai cú là 0,5 giây.
- Chạm nhanh chuột trái khi cầm búa để đánh. Giữ đủ 180 ms để xoay búa và chuẩn bị lao theo búa, xem phần bên dưới.
- HUD dưới sân hiện HP, Dash, tài nguyên và lời nhắc dành cho hệ đang tập.
- Chỉnh độ xoay, độ nghiêng và mức thu phóng trong bảng **Camera**. Nút **Đặt lại** đưa camera về góc nhìn toàn sân mặc định. Bật **Giảm chuyển động** trong hệ điều hành để giảm chuyển động của tia sét, vệt lướt và bụi.
- Nhấn `Esc` để tạm dừng. Sân cũng tự dừng khi bạn đổi tab hoặc chuyển cửa sổ. Trong lúc tạm dừng, đồng hồ hồi Dash đứng yên. Quay lại rồi nhấn `Esc` hoặc **Tiếp tục**. Nhả rồi bấm lại các nút đang giữ.
- Hai đích đứng cạnh nhau và một đích đứng xa hơn. Thanh xanh phía trên cho biết máu còn lại. Nhấn `R` hoặc **Đổi hệ** để về đồng hồ.

Sét vàng đánh xuống báo đòn búa trúng và gây sát thương. Các dấu vàng trên đầu báo choáng. Viền xanh quanh chân báo nhiễm điện. Đích cạn máu hồi đầy sau 2 giây khi sân đang chạy.

## Combo và Dash Strike

| Thao tác | Tác dụng |
| --- | --- |
| WASD | Di chuyển theo hướng màn hình. |
| Rê chuột | Ngắm vào vị trí trên mặt sân. |
| Chạm chuột trái | Đòn 1 quét ngang, đòn 2 quét rộng ngược chiều, đòn 3 nhấc búa lên rồi bổ thẳng. Vùng vàng báo phạm vi của từng đòn. Chạm lần thứ tư để trở lại đòn đầu. |
| Space | Lướt né. Miễn sát thương suốt cú lướt. |
| Chạm chuột trái ngay sau khi lướt | Dash Strike đánh trong vòng vàng và làm choáng đích 0,5 giây. Đòn này mạnh bằng đòn đầu combo. Lần bấm sau bắt đầu lại từ đòn 1. |

Bắt đầu nhấn trong vòng 0,25 giây kể từ lúc Dash kết thúc. Hãy nhả nút cũ rồi chạm lại nếu đã nhấn trong lúc lướt.

Thử nhấn `Space` khi vùng đánh vừa hiện để ngắt đòn 1 hoặc 2. Nếu đã bắt đầu đòn 3, đợi vùng đánh tắt rồi nhấn lại. Nhấn quá sớm ở đòn 3 giữ nguyên số lượt Dash. Chạm từng lần theo nhịp vùng sáng để đánh trọn combo, vì sân chỉ nhớ tối đa một lần chạm trong lúc đang vung.

Đích tập đứng yên. Phế tích chỉ xuất hiện ngoài phần mặt sân di chuyển. Sân 1A dùng cấu hình Dash ban đầu. Hệ thống hỗ trợ tăng sức chứa lên 3 lượt hoặc rút ngắn khoảng cách giữa hai cú, với thời gian hồi của từng lượt vẫn là 1,5 giây khi có nâng cấp.

## Ném và thu Mijonia trong Phòng tập

1. Rê chuột lên mặt sân và bấm chuột phải để ném, tối đa 8 m tính từ Keneji. Tường và trụ bê tông chặn lượt ném, búa đáp ngay tại tường. Lượt bay về đi xuyên vật cản. Nếu đang đánh cận chiến, đợi hết đòn rồi bấm phải. Búa đang bay đi sẽ giữ điểm đáp ban đầu.
2. Khi HUD báo **Bấm phải để thu búa**, bấm chuột phải lần nữa. Đi bộ hoặc nhấn `Space` theo hướng ngang trong lúc búa bay về để đổi quỹ đạo. Khi búa rời tay, bạn vẫn có thể đi và né. Muốn đánh hoặc giữ chuột trái để chuẩn bị, hãy đợi búa về tay rồi nhấn lại.
3. Thử ném xuyên qua một đích. Mỗi chiều bay tính tối đa một lần trên mỗi đích, trừ 28 HP ở lượt đi và 14 HP ở lượt về. Để thấy riêng hiệu ứng của bãi điện, đặt lại sân và từ giữa sân ném đến khoảng `X 0 · Z -2.3`. Hai đích gần nằm trong bãi và hiện dấu choáng mà không mất máu.
4. Thu búa rồi ném ngay khi búa về tay. Hãy ném sang một bên khi bãi điện vàng còn sáng. Bãi đầu vẫn nằm ở điểm cũ cho tới khi đủ 3 giây mô phỏng. Nếu búa đã đáp lần hai trước khi bãi tắt, búa vẫn nằm chờ thu về. Hãy thu rồi ném lại để lần đáp kế tiếp tạo bãi mới.

Lần đầu mỗi mục tiêu chạm một bãi sẽ bị choáng 0,35 giây, dù đứng sẵn lúc búa đáp hay đi vào sau. Giảm tốc chỉ kéo dài đến lần đầu rời bãi hoặc lúc bãi tắt. Nếu mục tiêu quay lại cùng bãi, nó tiếp tục di chuyển bình thường. Bãi mới có thể làm choáng và làm chậm mục tiêu đó lần nữa. Đích tập đứng yên nên chỉ thấy dấu choáng. Bãi điện không trừ máu hay gây nhiễm điện như chiêu lao chuột trái. Ném và thu không tốn năng lượng. Tạm dừng cũng dừng đồng hồ của bãi. Nhấn `R` để về đồng hồ.

## Trận thử Húc Giáp

1. Mở trận Húc Giáp bằng liên kết bên dưới hoặc thêm `?encounter=charger` vào địa chỉ Vite, rồi chọn **Bắt đầu**. Keneji bắt đầu với 100 HP và Húc Giáp có 120 HP. [Mở trận Húc Giáp](http://localhost:5173/?encounter=charger)
2. Đứng gần giữa sân để nhìn thấy vệt vàng xoay theo bạn. Khi vệt chuyển đỏ, hướng đã khóa. Dùng `WASD` hoặc `Space` để né sang bên. Nếu rào gỗ và tường bê tông nằm trên đường húc, rào sẽ biến mất và quái sẽ choáng 1,2 giây ở tường. Nếu nó lao hụt và đi hết tầm, hãy phản công lúc nó hồi thế.
3. Để ngắt cú húc, dùng Dash Strike khi quái còn chuẩn bị hoặc cho nó chạm bãi điện mới lúc đang lấy đà. Từ giữa sân, thử ném sớm tới khoảng `X 1,6 · Z -5,5` để bãi chạm quái mà búa bay lệch sang bên. Lần chạm đầu khi Húc Giáp đã lao chỉ làm chậm, kể cả khi cú húc kết thúc ngay sau đó. Dash Strike vẫn trừ máu và cú húc tiếp tục nếu quái còn sống.
4. Để kiểm tra sát thương, quan sát HP của Húc Giáp sau từng chiều bay qua nó. Từ 120 HP, nếu cả ba lượt đi và về đều trúng và quái chưa chịu nguồn sát thương khác, HP lần lượt là `92 → 78 → 50 → 36 → 8 → 0`.

Rào và tường cản cả đi bộ lẫn Dash. Có thể đi vòng hai bên. `Esc` tạm dừng trận. Nếu búa đang nằm đất, lời nhắc thu búa hiện lại khi tiếp tục. `R` dựng lại rào, hồi máu hai bên, dọn bãi, đưa búa về tay và quay về màn **Bắt đầu**. Địa chỉ gốc mở lại sân tập.

Để thử bãi chạm ở cuối cú húc, đi lệch từ giữa sân về phía X dương, dừng rồi ngắm ném tới khoảng `X 5,29 · Z 6,97`. Khi Húc Giáp lao tới rìa bãi và đi hết tầm, nó chuyển sang hồi thế như thường. Thao tác theo trục thế giới XZ và thời điểm ném đều ảnh hưởng kết quả. Ca tái hiện chính xác dùng `npm test`, với 28 tick đi theo `+X`, dừng và ném ở tick 29 kể từ lúc bắt đầu trận.

`npm test` chạy các ca tự động về đường ngắm, chiến đấu, Varkha, HUD và Hành trình. Có thể chạy từ thư mục dự án mà không cần mở game.

## Lao theo búa

**Lao theo búa.** Khi cầm búa, giữ chuột trái để xoay búa, rê chuột chọn hướng rồi thả trên mặt sân. Đường ngắm vàng và hai vòng đáp cho biết điểm tới, tối đa 8 m. Cú lao dừng tại vòng đáp, trước rào, tường hoặc trụ đầu tiên trên đường. Vòng cập nhật khi bạn đi chậm trong lúc xoay. Nhấn `Space` để hủy miễn phí. Đòn nặng có thể ngắt lúc xoay, nhưng khi đã lao, bạn vẫn tới điểm đáp và giảm 70% sát thương nhận vào. Đích tập không đánh trả, hãy mở trận Húc Giáp để thử phần này.

**Năng lượng.** Thunder khởi đầu với 75 Mana. Mỗi nhát Strike trúng hai địch hồi 6 Mana, tối đa bằng giới hạn hiện tại. Đánh hụt, bị chặn hoàn toàn, Dash-Strike, ném và thu búa không hồi Mana. Mỗi cú lao tốn 35 Mana. Phòng tập nạp đầy ngay sau khi lao. Trong Demo 4C, mỗi cổng Mana tăng mức tối đa thêm 35 và Mana hồi đầy khi sang phòng. Khi thiếu Mana, bạn vẫn có thể đánh thường, Dash, Dash-Strike, ném và thu búa.

Ngắm sao cho quái nằm giữa đường lao hoặc giữa vùng đáp để gây đủ sát thương và choáng 1 giây. Rìa hai bên và vành ngoài chỉ gây nửa sát thương. Tia điện tỏa ra từ điểm đáp, và mục tiêu trúng hiện tia xanh cùng viền nhiễm điện quanh chân. Mỗi nhịp trừ máu trong 2 giây sau đó có một tia xanh riêng, kể cả khi số HP làm tròn chưa đổi. Một mục tiêu trúng nhiều vùng chỉ chịu đòn trực tiếp theo vùng mạnh nhất.

Thử giữ chuột trái, ngắm giữa hai bia gần rồi thả. Quan sát sát thương, dấu choáng và viền nhiễm điện. Thử lao liên tiếp và kiểm tra Mana luôn đầy trong Phòng tập.

**Thử với Húc Giáp.** Mở `?encounter=charger` và chọn **Bắt đầu**.

1. Đứng ở một bên rào gỗ để quái đi vòng tới. Giữ chuột trái, ngắm vào giữa quái rồi thả. Quái mất 40 HP, hiện sao choáng 1 giây và viền xanh. Nếu quái chỉ nằm ở rìa hoặc vành ngoài, nó mất 20 HP và không choáng.
2. Lao trúng lúc quái đang húc vẫn trừ máu nhưng không làm nó choáng, giống Dash Strike.
3. Đứng yên hoặc giữ chuột trái khi vệt húc chuyển đỏ. Cú húc trừ 20 HP, Keneji khựng và lần giữ bị hủy, năng lượng giữ nguyên. Thử lại nhưng thả chuột để lao ngay khi quái phóng tới. Nếu trúng, Keneji chỉ mất 6 HP và vẫn tới đích. Lướt né đúng lúc thì không mất máu.
4. Từ vị trí đầu trận `(0, 0)`, ngắm `X 0 · Z 7` qua rào gỗ. Tâm vòng vàng và điểm đáp đều nằm trước rào ở `Z ≈ 1,19`. Giữ rồi thả lần nữa cùng hướng khi đang áp sát rào để kiểm tra năng lượng còn 35. Nhấn `R` để nạp lại.

## Trận thử Gai Nhãn

1. Mở trận Gai Nhãn bằng liên kết bên dưới hoặc thêm `?encounter=shooter` vào địa chỉ Vite, rồi chọn **Bắt đầu**. Keneji có 100 HP, Gai Nhãn có 60 HP. Bảng **Gai Nhãn** bên phải hiện HP và trạng thái của quái. [Mở trận Gai Nhãn](http://localhost:5173/?encounter=shooter)
2. Quan sát mắt sáng, ba gai lưng bật lên và vệt vàng bám theo Keneji. Khi vệt chuyển đỏ, Gai Nhãn đã khóa hướng và bắn ba viên cách nhau 0,2 giây theo cùng hướng. Dùng `WASD` đi ngang hoặc `Space` để lướt qua đường đạn. Đợi cả ba viên bay qua rồi mới quay lại. Mỗi viên gây 6 sát thương nhẹ, không làm Keneji khựng. Lướt xuyên viên đạn thì không mất máu và viên đó không trúng lại sau khi lướt xong.
3. Núp sau khối bê tông. Tường cứng chặn đạn, cản cả đi bộ lẫn Dash. Khi bạn khuất sau tường, Gai Nhãn đi vòng sang bên để tìm góc bắn.
4. Áp sát trong 2,4 giây hồi thế sau viên thứ ba. Chạm trái để đánh combo. Dash Strike gây choáng 0,5 giây và hủy lần ngắm đang chuẩn bị. Nếu quái bị choáng giữa loạt, các viên chưa bắn bị hủy, đạn đã bắn vẫn bay tiếp. Khi bạn đứng gần, Gai Nhãn lùi tối đa 1,2 giây rồi ngắm bắn tại chỗ.
5. Bấm phải để ném Mjölnir xuyên qua Gai Nhãn. Lượt đi trừ 28 HP, lượt về trừ 14 HP. Lần đầu chạm bãi điện, Gai Nhãn bị choáng 0,35 giây và hủy lần ngắm. Giảm tốc kết thúc lần đầu nó rời bãi hoặc khi bãi tắt.
6. Giữ chuột trái, ngắm vào giữa Gai Nhãn rồi thả để lao theo búa. Vùng mạnh trừ 40 HP, choáng 1 giây và hủy lần ngắm. Rìa và vành ngoài trừ 20 HP. Sau đó quái nhiễm điện và hiện viền xanh quanh chân trong hai nhịp trừ máu. Nếu đạn trúng Keneji khi đang lao, mỗi viên chỉ trừ 1,8 HP và Keneji vẫn tới đích. Trận là một phòng nên năng lượng không tự hồi, `R` nạp lại.

Trận kết thúc khi Keneji gục hoặc Gai Nhãn gục và các viên đạn đã bắn bay hết. `Esc` tạm dừng. `R` hoặc **Đặt lại sân** hồi máu hai bên, dọn đạn, dọn bãi, đưa búa về tay và quay về màn **Bắt đầu**. Địa chỉ gốc mở lại sân tập.

## Võ đài 1B · Ba đợt quái

Mở `?encounter=arena`. Mỗi đợt mở bằng màn giới thiệu. Đọc gợi ý rồi chọn **Bắt đầu đợt** hoặc nhấn `Esc`. Bảng **Võ đài 1B** bên phải hiện số đợt, HP và trạng thái từng quái. HP Keneji nằm dưới sân.

1. **Húc Giáp.** Khi nó hạ đầu lấy đà, dùng Dash Strike để ngắt. Khi vệt chuyển đỏ, lướt ngang. Nấp sau rào gỗ không cứu được bạn vì nó phá xuyên qua. Đứng giữa rào và tường bê tông rồi né đúng lúc để nó đâm tường và bị choáng.
2. **Gai Nhãn.** Đợi nó khóa hướng rồi đi ngang. Cả ba viên bay cùng hướng. Đừng quay lại đường đạn ngay sau viên đầu. Nấp sau trụ bê tông bên trái hoặc tận dụng khoảng nghỉ sau viên thứ ba để áp sát.
3. **Cả hai cùng xuất hiện.** Phát bắn đầu đến khoảng 0,5 giây sau cú húc đầu. Giữ một lượt né cho cú húc. Di chuyển ngang để tránh loạt đạn, dụ Húc Giáp vào tường hoặc trụ rồi ném búa về phía Gai Nhãn. Lao theo búa qua cả hai nếu còn đủ 35 năng lượng.

**Năng lượng trong võ đài.** Cả ba đợt là một phòng. Vào võ đài có 70/70 năng lượng. Năng lượng không hồi khi chờ, tạm dừng, dọn quái hay sang đợt. Nếu lao một lần ở đợt 1 và một lần ở đợt 2, bạn vào đợt 3 với 0 điểm và vẫn đánh thường, Dash, Dash Strike, ném và thu búa được. Nếu giữ cả hai cú, bạn vào đợt 3 với đủ 70. HP cũng giữ nguyên qua các đợt.

**Sang đợt.** Đợt kết thúc khi mọi quái của đợt còn 0 HP và không còn viên đạn nào đang bay. Màn **Đã qua đợt** cho biết năng lượng và HP mang sang. Chọn **Sang đợt** để xem màn mở đầu của đợt kế. Khi đợt mới bắt đầu, Keneji về giữa sân, búa về tay, đủ lượt Dash, rào gỗ được dựng lại và bãi điện cũ được dọn.

**Tạm dừng, chơi lại và thắng thua.**

| Thao tác | Kết quả |
| --- | --- |
| `Esc` hoặc nút **Tạm dừng** | Dừng hoặc tiếp tục đợt đang chơi. Đổi tab cũng tự dừng. |
| **Chơi lại đợt** | Dựng lại đợt hiện tại, đưa HP và năng lượng về đúng giá trị lúc bắt đầu đợt đó. Không nạp đầy. Có trong menu tạm dừng, màn qua đợt, màn thua và màn thắng. |
| `R`, **Đặt lại sân** hoặc **Chơi lại từ đầu** | Vào lại phòng, có 70/70 năng lượng và 100 HP, quay về màn mở đầu của đợt xuất phát, tức đợt 1 hoặc đợt ghi trong `&wave=`. |
| Keneji gục | Màn thua cho chọn **Chơi lại đợt** hoặc **Chơi lại từ đầu**. |
| Dọn xong đợt 3 | Màn **Hoàn thành võ đài 1B** cho chọn chơi lại đợt 3 hoặc chơi lại từ đầu. |

Muốn so sánh một đợt cụ thể, mở `?encounter=arena&wave=2` hoặc `?encounter=arena&wave=3`. Mở bằng địa chỉ này là vào phòng mới nên có đủ 70 năng lượng. Khi đó `R` và **Chơi lại từ đầu** đưa về đợt ghi trong địa chỉ. Bỏ `&wave=` để quay về đợt 1.

## Giới hạn bản thử

- Chưa có âm thanh.
- Tải lại trang sẽ mở trận từ đầu. Các nâng cấp mất khi kết thúc lượt.
- Lượt bay về của Mjölnir và bãi điện không bị vật cản chặn. Bãi điện sát một bức tường có thể chạm quái ở phía bên kia.
- Thông số quái, sát thương và nhịp đợt vẫn là bản thử. [Số đo và giới hạn kiểm chứng](docs/kiem-tra-28/README.md)
- Góc camera cuối chờ ảnh tham khảo.

## Phản hồi cần từ chủ dự án

- Độ khó và thời lượng của từng đợt, mục tiêu 2–3 phút tính cả thử lại.
- Khoảng lệch 0,5 giây giữa cú húc đầu và phát bắn đầu ở đợt 3 có đủ để chọn giữa ngắt, né hay lao không.
- Chơi lại đợt trả năng lượng về giá trị lúc bắt đầu đợt có phù hợp không, hay nên giữ nguyên năng lượng lúc thua.
- HP có nên giữ nguyên qua các đợt như hiện tại.
- Độ rõ của vệt húc, vệt ngắm, dấu choáng và vòng nhiễm điện khi có hai quái cùng lúc.
