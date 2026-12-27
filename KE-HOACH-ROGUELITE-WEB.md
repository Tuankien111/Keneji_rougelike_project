# Keneji • Kế hoạch phát triển game roguelite 3D trên web

Bản 2.2 • [Phase 4 · Tầng 0](PHASE-04.md) · [Sáu hệ, kỹ năng và bốn tầng](HE-KY-NANG-VA-HANH-TRINH.md) · [Thiết kế Phase 3](PHASE-03.md) · [Checklist](CHECKLIST-PHASE.md) · [10 phần của Phase 1](PHASE-01-PARTS.md) · [Hướng dẫn chơi](HUONG-DAN-CHOI.md)

[Kế hoạch chia việc và báo cáo tiến độ](PHASE-01-KENEJI.md) · [Kho mã nguồn](https://github.com/Tuankien111/Keneji_rougelike_project)

## 1. Những quyết định đã có

- Ưu tiên chơi đơn ngoại tuyến trên trình duyệt PC/laptop, điều khiển bằng chuột và bàn phím. Hình ảnh 3D, camera từ trên cao có góc cố định. Bản phát hành cần mở được khi mất Internet sau khi tải về, không yêu cầu tài khoản hay dịch vụ trực tuyến.
- Menu có hai chế độ. [**Demo 4C · Tầng 0**](docs/4c/README.md) có 14 phòng chiến đấu, trạm sau phòng 6, Varkha ở phòng 7 và Kharvex ở phòng 14. Khi đổi phòng, các hệ dùng Mana hồi đầy Mana, Earth hồi đầy Giáp và Aero nhận đủ tám lông. HP và nâng cấp đi theo lượt. **Phòng tập** cho thử cả sáu hệ trên ba bia, hồi kỹ năng và Dash ngay, nạp đầy Mana sau mỗi lần dùng. Các mốc hồi trong chiến đấu bên dưới áp dụng cho Demo. Phòng tập vẫn giữ thời gian vận chiêu, nhịp đánh, hoạt ảnh, thao tác thu lông của Aero và điều kiện đánh trúng để hồi Giáp của Earth.
- Mỗi lượt bắt đầu khi Keneji mở đồng hồ. Đồng hồ có sáu huy hiệu đặt cách đều trên vành. Cả sáu hệ Pyro, Aero, Nature, Galacier, Earth và Thunder đều chơi được. Người chơi có thể đổi hệ để xem trang bị. Chọn **Sẵn sàng** để chốt hệ và vào phòng đầu.
- Sức mạnh đến từ chỉ số xuất phát của hệ và các nâng cấp nhặt trong lượt. Thắng hay thua đều kết thúc lượt. Lần sau chọn lại hệ từ đầu, không có tài nguyên để mua chỉ số hay mở thần binh.
- Sau mỗi phòng chiến đấu còn ải tiếp theo, chọn một trong hai cổng thưởng ngẫu nhiên khác nhau. Tính cả tinh anh, bỏ qua trạm nghỉ và trận cuối. Hai cổng cùng dẫn tới một nơi, lựa chọn thưởng không ảnh hưởng đội hình quái. Lọc thưởng theo hệ, giới hạn chỉ số và độ hiếm. Hướng mở rộng sau này là phối hợp hai hệ để tạo hiệu ứng đặc biệt.
- Giữ phong cách đồ họa, cách di chuyển và vòng ngắm xanh của 2B. Tiếp tục cải thiện cảm giác va chạm và độ rõ của đòn boss.

### Kỹ năng của Keneji

[Quy chuẩn kỹ năng](HE-KY-NANG-VA-HANH-TRINH.md) phân biệt Strike, Dash-Strike, Omega Strike và Special. Hướng mở rộng gồm Omega Special, triệu hồi bằng Q và Elemental Zone bằng F. Khi tích trữ đủ, F cho phép thức tỉnh một lần mỗi tầng. Trong trạng thái này, Keneji chỉ di chuyển, Dash né và dùng Strike cường hóa.

### Mốc đối chiếu cho Thunder (Điện)

Bộ búa ở 2B là nền cho Điện. [Thông số Phase 3](PHASE-03.md) ghi lại bộ chiêu đang chơi được. Bộ chiêu của từng hệ khác được thiết kế riêng.

- Chạm chuột trái để đánh nhanh. Ba lần chạm liên tiếp tạo ba đòn có hoạt ảnh riêng. Lần thứ tư trở về đòn đầu. Keneji có thể Dash để ngắt ngay đòn 1 và 2. Với đòn 3, phải đợi vung búa xong mới được Dash.
- Giữ chuột trái để Keneji tự xoay búa và đi chậm. Rê chuột chọn hướng, thả nút để quăng búa và lao theo. Lướt né khi vận chiêu để hủy mà không mất năng lượng. Khi đã bắt đầu lao, Keneji giảm 70% sát thương nhận vào và vẫn lao tới đích nếu bị đánh trúng bằng đòn nặng.
- Chuột phải ném búa thẳng tới con trỏ trong giới hạn tầm ném. Mỗi chiều chỉ gây sát thương lên quái trên đường bay. Khi thu, búa liên tục hướng về vị trí hiện tại của Keneji, nên người chơi có thể bẻ hướng bằng cách di chuyển hoặc Dash. Lượt về gây 50% sát thương lượt đi. Khi đáp đất, búa tạo bãi điện tròn gây choáng ngắn và làm chậm. Điểm đáp và bãi điện không gây thêm sát thương.
- Sau khi thu búa về tay, chờ 1 giây mới được ném tiếp. Khi búa nằm trên đất, Keneji chỉ được di chuyển né đòn và bấm chuột phải để thu búa. Bãi điện tồn tại tối đa 3 giây từ lúc búa đáp đất. Thu búa sớm không đặt lại thời hạn. Để búa nằm lâu hơn 3 giây cũng không kéo dài bãi điện.
- Chỉ chiêu lao theo búa tốn năng lượng. Trừ 35 một lần khi bắt đầu lao. Điện khởi đầu với 75/75 năng lượng ở Phase 3 (2B dùng 70/70), dưới 35 không thể lao. Hủy, bị ngắt trước khi lao hoặc thiếu điểm không mất năng lượng. Đánh thường, Dash, Dash-Strike, ném và thu búa vẫn dùng được khi năng lượng bằng 0. Năng lượng không tự hồi trong phòng và hồi đầy khi sang phòng mới.
- Keneji có 2 lượt Dash lúc đầu, tối đa 3 khi nâng cấp. Mỗi lượt tự hồi độc lập sau 1,5 giây tính từ lúc dùng. Khoảng chờ ban đầu giữa hai lần Dash là khoảng 0,5 giây. Rare #2 đưa khoảng chờ này về 0, thời gian hồi từng lượt vẫn là 1,5 giây. Miễn sát thương suốt cú Dash. Không có Sprint.
- Khi đang cầm búa, chạm chuột trái ngay sau Dash để đập búa. Dash-Strike gây sát thương bằng đòn thường đầu tiên và làm choáng quái trong phạm vi nhỏ. Đòn đánh thường tiếp theo luôn bắt đầu lại từ đòn 1.
- Dash-Strike có thể ngắt đòn quái thường đang chuẩn bị tung. Với tinh anh và boss, chỉ một số chiêu có thể bị ngắt. Từng chiêu cần có quy tắc và tín hiệu báo rõ khả năng bị ngắt.
- Khi Keneji đang đánh thường hoặc xoay búa vận chiêu, đòn nhẹ của địch chỉ làm mất máu. Đòn nặng gây khựng và ngắt động tác.
- Chiêu lao theo búa gây 100% sát thương và tê liệt trên đường lao hoặc ở trung tâm vùng đáp. Hai bên đường lao và vành ngoài vùng đáp gây 50% sát thương và nhiễm điện. Mỗi mục tiêu chỉ nhận sát thương trực tiếp và trạng thái một lần theo vùng mạnh nhất trong cùng cú lao.
- Tê liệt gồm choáng 1 giây và nhiễm điện 2 giây. Nhiễm điện trừ 0,05% HP tối đa của mục tiêu mỗi giây, tổng 2 lần, tương đương 0,1% HP tối đa.

### Quy trình làm việc

- Viết tiêu đề và nội dung commit, kể cả commit merge và squash, cùng tiêu đề và mô tả PR bằng tiếng Anh. Xem [quy ước của dự án](AGENTS.md) và [mẫu PR](.github/pull_request_template.md).

- Chủ dự án chơi thử, điều phối viên chia việc và báo cáo. Mỗi phần có một issue và một PR do GPT-Sol thực hiện. GPT-6.3-Astra review độc lập, tác giả sửa lỗi và điều phối viên merge khi bản cuối đạt yêu cầu. Cập nhật README sau mỗi phần và mỗi phase.

## 2. Cốt truyện và cách đưa vào game

Không gian co lại, mở ra những cánh cổng đưa sinh vật ngoài hành tinh tới Trái Đất. Keneji, một thiếu niên, thiệt mạng trong một đợt càn quét. Gần đó, thần sét Thor đang hấp hối. Thor hòa máu mình vào máu Keneji, khiến cậu hồi sinh với sức mạnh thần linh, khả năng điều khiển búa Mijonia và các thần binh khác.

Keneji phải đánh vào hang ổ DomoGon, hạ hắn, đoạt viên đá thời gian và dùng nó để khôi phục thế giới. Mijonia là tên dùng trong thiết kế mới cho cây búa mà bản 2B gọi là Mjölnir. Đồng hồ giới thiệu sáu hệ của cùng một Keneji. Demo 4C mở đủ cả sáu hệ.

### Hành trình dự kiến

**Quy mô đã chốt** · Mỗi tầng từ 0 đến 2 có 12–15 phòng chiến đấu, gồm một mini boss và một boss cuối. Trạm tiếp tế tính riêng. Tầng 3 chỉ có DomoGon.

- **Tầng 0 · Mặt đất.** 14 phòng chiến đấu. Vượt phố đổ nát và ga phủ tơ, hạ mini boss Varkha ở phòng 7 rồi tiến sâu vào tổ côn trùng. Boss phòng 14 (tên tạm Kharvex) thiên về cận chiến tốc độ cao, liên tục áp sát và đổi sườn giữa chuỗi chém.
- **Tầng 1 · Chiến hạm không gian.** Keneji đánh robot và đối đầu Đại tướng robot với những nhát kiếm nhanh, mạnh và chuỗi quét rộng.
- **Tầng 2 · Tổng căn cứ.** Côn trùng và robot cùng xuất hiện với sinh vật bậc cao hình người. Một thanh niên đã thức tỉnh như Keneji sử dụng cả sáu hệ trong trận boss.
- **Tầng 3 · DomoGon.** Duy nhất một trận boss, gồm hai giai đoạn. Tạo hình và bộ chiêu còn mở.

**Các ý tưởng bổ sung để lựa chọn**

- Phòng đầu là một nút giao đổ nát, vạch đường giúp đọc khoảng cách và vết nứt không gian báo nơi quái xuất hiện. Mỗi cổng thoát hiển thị phần thưởng trước khi bước qua.
- Máu thần có thể giải thích việc Keneji hồi sinh nhiều lần. Một cách khác là mỗi lần chết, cổng không gian đưa cậu về nơi Thor truyền máu. Chưa chốt lời giải cho vòng lặp này.
- Cần xác định mối liên hệ giữa đồng hồ, sức mạnh Thor trao và năm hệ còn lại khi viết cảnh mở đầu.

## 3. Các mốc bàn giao đề xuất

Phase là mốc phát triển. Các tầng 0–3 là địa điểm trong một lượt. Ưu tiên hoàn thiện một tầng có nhiều cảnh và một trận cuối đủ khó. Thử chuyển tầng sau khi cân bằng tuyến này. [Checklist](CHECKLIST-PHASE.md) theo dõi riêng các kỹ năng chưa ấn định Phase.

| Phase | Bàn giao | Khi nào có thể chuyển bước |
| --- | --- | --- |
| 0 • Thiết kế | Đã chốt bộ đòn, cặp quái đầu tiên và quy trình Git. Dùng góc cao trong bản thử. | Có kế hoạch 10 issue, 2 phần cho mỗi GPT-Sol. Năng lượng 70/70, hồi đầy khi sang phòng mới. |
| 1A • Đánh thử | Sân 3D, Keneji, nhóm đích tập, di chuyển, hồi Dash độc lập, combo ba đòn, phân biệt chạm với giữ chuột trái và Dash-Strike. | Dash ngắt ngay đòn 1–2, đợi đòn 3 vung xong. Dash-Strike đập choáng gần, sát thương bằng đòn 1. Đánh thường sau đó ra đòn 1. |
| 1B • Chiến đấu | Quái lao thẳng gây đòn nặng, quái bắn đạn nhẹ từ xa, ném và thu búa, bãi điện, lao theo búa và chơi lại nhanh. | Đòn nhẹ không ngắt đánh thường hay vận chiêu. Đòn nặng ngắt vận chiêu. Nếu Keneji đã lao, nhận 30% sát thương và tiếp tục tới đích. Chủ dự án chơi thử 2–3 phút. Astra review mỗi bản tích hợp. |
| 2 • Một lượt hoàn chỉnh | Một khu, phòng dựng sẵn, cửa có thưởng, 4 loại quái thường, 1 tinh anh và 1 boss có hai giai đoạn. | Có thể thắng, thua, bắt đầu lại. Người chơi biết cách đối phó từng loại quái và có lý do chọn cửa. |
| 3A • Chọn hệ | Ưu tiên Gió, giữ Điện. Tích hợp sớm 3B và 3C, thêm bảng test và dọn quái 9.999 sát thương. | Điện giữ cách đánh hiện tại, bắt đầu với 75 Mana. Chơi lại đưa về đồng hồ. |
| 3B • Cổng nâng cấp | Hai cổng ngẫu nhiên mỗi lần, ba độ hiếm và bộ lọc theo hệ. | Tuyến 2B có năm lần chọn. Thưởng sau tinh anh áp dụng trước khi vào trạm. |
| 3C • Gió | Cánh, tám lông vũ xếp quạt, bắn thường, vận chiêu và thu hồi. | Chơi trọn tuyến bằng Gió, HUD và cổng phù hợp với hệ không dùng Mana. |
| 3D • Băng | Frostmaul, đấu sĩ đỡ đòn. | Đã có trong Demo 3A. Kiểm thử lối đánh chậm, mạnh trước quái thường, tinh anh và boss. |
| 3E • Lửa | Ignivar, đánh xa, đốt theo % HP và hồi Mana khi trúng. | Đã có trong Demo 3A. Kiểm tra sát thương đốt và lượng hồi trước nhóm quái và boss. |
| 3F • Nature và Earth | Roi dây leo gai Sylvaris và lõi đá Titanheart. | Đã mở sáu hệ trên đồng hồ. Thử Nhựa Sống, Rạn Nứt, húc và cổng Giáp đến Varkha. |
| [4A–4E • Tầng 0](PHASE-04.md) | Dựng tuyến và phòng mẫu, hoàn thiện đường đến Varkha, thử boss cuối Kharvex, xây nửa sau rồi cân bằng cả tầng. | 14 phòng chiến đấu, Varkha ở phòng 7, boss cận chiến ở phòng 14. Thắng được bằng cả sáu hệ với nâng cấp trong lượt. |
| 5A • Nâng cấp theo hệ và chuyển tầng | Bổ sung lựa chọn riêng từng thần binh sau khi có số liệu từ tầng 0. Thử chuyển từ boss cuối tầng 0 sang phòng đầu chiến hạm. | Tách ảnh hưởng của nâng cấp mới khỏi độ khó của boss. Cổng cuối tính vào tầng cũ. Chỉ đặt lại bộ đếm theo tầng khi đã chuyển tầng. |
| 5B • Demo web một tầng | Hoàn thiện đồng hồ, giao diện, âm thanh, hình ảnh, đóng gói và hiệu năng. | Chơi ngoại tuyến trên PC với đủ sáu hệ. Thắng boss cuối là kết thúc lượt demo. Hướng tới 60 FPS. |
| 6 • Kết hợp hai hệ | Thử một cặp nguyên tố, cách nhận hệ thứ hai, điều kiện kích hoạt và giới hạn cộng dồn. | So sánh với từng hệ riêng ở Varkha và boss cuối. Điều chỉnh nếu có thể bỏ qua toàn bộ cơ chế chính của trận. |
| 7A–7C • Mở rộng | Lần lượt làm chiến hạm, tổng căn cứ và DomoGon. | Tầng 1 và 2 có các cảnh, mini boss và boss riêng. Tầng 3 giữ một trận hai giai đoạn. Thử toàn lượt với giới hạn thưởng và tài nguyên qua tầng. |

## 4. Nhịp chơi và tiêu chí cho demo

**Mốc so sánh.** [Demo 3A](PHASE-03.md) có sáu trận, năm lần nhận thưởng và trạm trước Varkha. Phản hồi cuối Phase 3 đánh giá tốt nhịp né nhanh, kỹ năng, sát thương và hiệu ứng. Giữ các yếu tố này để tập trung vào bố cục, tạo hình quái và chất lượng trận boss. [Thiết kế tầng 0](PHASE-04.md) thay dự toán 10–15 phút của tuyến ngắn bằng khoảng thử 16–22 phút cho 14 trận, trạm và chuyển cảnh.

**Kiểm tra khi chơi thử.** So sánh sáu hệ trên cùng lộ trình, đo thời gian dọn phòng, HP, nâng cấp đã chọn và nguyên nhân trúng đòn. Người chơi phải đọc được hướng nguy hiểm qua dáng quái và biết cách phối hợp bước ngang với Dash để né chuỗi và phản công. [Trạng thái lượt](SAVE-DESIGN.md) phân biệt hạ mini boss, kết thúc tầng và kết thúc lượt.

## 5. Phương án kỹ thuật đề xuất

- TypeScript, Vite, Three.js, WebGL 2. Giữ camera góc cao của 2B. Dùng tia từ chuột xuống mặt đất để xác định hướng ngắm. Di chuyển và vùng sát thương trên mặt phẳng XZ, chiều cao dùng cho hoạt ảnh và hiệu ứng. Giữ bóng tiếp xúc và dấu chỉ vùng nguy hiểm.
- Mốc đánh giá đề xuất là máy Intel Iris Xe hiện tại, màn hình 1920 × 1080. Hướng tới 60 FPS, tương đương khoảng 16,7 ms mỗi khung hình. Đo khi có nhiều quái, đạn và sét lan trước khi kết luận. Giảm bóng động và độ phân giải dựng hình khi cần, giữ rõ vùng báo đòn và giao diện.
- Tách thời gian mô phỏng khỏi số khung hình hiển thị. Tạm dừng khi rời tab, xóa trạng thái giữ nút, tiếp tục sau khi người chơi chủ động quay lại. Dữ liệu thần binh, quái và nâng cấp dùng chung các sự kiện trúng đòn, né và tiêu hao năng lượng.

Tài liệu tham khảo gồm [camera trực giao](https://threejs.org/docs/pages/OrthographicCamera.html), [ngắm bằng tia](https://threejs.org/docs/pages/Raycaster.html), [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) và [vòng lặp trình duyệt](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).
