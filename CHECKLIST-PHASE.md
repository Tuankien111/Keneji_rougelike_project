# Keneji — Checklist phát triển game

**Demo 4C** có 14 trận, trạm sau phòng 6, Varkha ở phòng 7 và Kharvex ở phòng 14. Xem [cách thử](HUONG-DAN-CHOI.md) và [kết quả sáu hệ](docs/4c/README.md).

- [x] [#109](https://github.com/Tuankien111/Keneji_rougelike_project/issues/109) · [Tạo hình và hiệu ứng tám quái tầng 0](docs/4c/insect-concepts/README.md). Kiểm tra cả hai nhát liềm, vùng né của Hộ Vệ, thanh máu và chế độ giảm chuyển động.
- [x] [#107](https://github.com/Tuankien111/Keneji_rougelike_project/issues/107) · [Độc và hiệu ứng hai pha của Varkha](docs/4c/varkha/README.md). Kiểm tra cộng dồn, làm mới, xuyên phòng thủ, Dash, ngủ đông và tái đấu.
- [x] [#97](https://github.com/Tuankien111/Keneji_rougelike_project/issues/97) · [Điều khiển cảm ứng](HUONG-DAN-CHOI.md#điều-khiển-trên-điện-thoại). Kiểm tra đa chạm, ngắm tự động và chọn điểm, xoay màn hình, hủy thao tác và tạm dừng trên Chromium giả lập điện thoại.
- [x] [#95](https://github.com/Tuankien111/Keneji_rougelike_project/issues/95) · [Hiệu ứng năm hệ và Dash-Strike của Pyro](docs/4c/elemental-vfx/README.md). Kiểm tra mục tiêu đầu tiên, sát thương lan, vật cản, Mana và thời điểm bắn sau Dash.
- [x] [#93](https://github.com/Tuankien111/Keneji_rougelike_project/issues/93) · [Hiệu ứng Earth](docs/4c/skills.md). Kiểm tra combo, cột đá, ba nhịp giậm và vệt đá khi húc 5 m trong 0,4 giây hoặc dừng sớm ở vật cản.
- [x] [#91](https://github.com/Tuankien111/Keneji_rougelike_project/issues/91) · Earth hồi đầy Giáp theo mức tối đa khi qua cổng, qua trạm và vào thử phòng.
- [x] [#89](https://github.com/Tuankien111/Keneji_rougelike_project/issues/89) · [Húc và giậm ba nhịp của Earth, thời lượng đốt Pyro, hồi Mana của Thunder](docs/4c/skills.md).

Đánh dấu từng việc khi hoàn thành. Đánh dấu cả phase khi đã kiểm tra được kết quả bàn giao. Sau Phase 3, ưu tiên [hoàn thiện tầng 0](PHASE-04.md) trước khi mở rộng nâng cấp riêng theo hệ.

- [x] [#71](https://github.com/Tuankien111/Keneji_rougelike_project/issues/71) · [Hiệu ứng Galacier](docs/3a-galacier/README.md). Kiểm tra trụ Dash-Strike, dãy Special, ấn 3 giây, vòng nổ không gây sát thương, hơi lạnh khi cuồng nộ và ba mức vỡ băng trên địch.
- [x] [#69](https://github.com/Tuankien111/Keneji_rougelike_project/issues/69) · [Roi trói Nature và Omega Strike Pyro](docs/3a-vine-pyro/README.md). Kiểm tra hai đầu dây khi kéo, thời gian quấn và bán kính đốt khi vòng lửa còn nhỏ.
- [x] [#67](https://github.com/Tuankien111/Keneji_rougelike_project/issues/67) · [Aero, Nature và Earth](docs/3f-combat/README.md). Kiểm tra lốc khi hết lông, roi hụt và miễn kéo của tinh anh, Varkha, combo ba đòn và hiệu ứng địa chấn.
- [x] [#65](https://github.com/Tuankien111/Keneji_rougelike_project/issues/65) · Mở và tải lại trang khi JavaScript tải chậm. Kiểm tra nền tối, HUD ẩn trong lúc chờ và đủ sáu hệ khi vào game.
- [x] [#63](https://github.com/Tuankien111/Keneji_rougelike_project/issues/63) · [Hiệu ứng Pyro](docs/3a-lua/pyro.webp) gồm cầu lửa, va chạm, hai đợt mưa tên, vòng lửa, sóng và thiêu đốt.
- [x] [#61](https://github.com/Tuankien111/Keneji_rougelike_project/issues/61) · Nature dùng roi dây leo gai. Kiểm tra kiếm khí xuyên nhiều địch, hạt giống, Nhựa Sống, đâm sau Dash và bão kiếm 12 nhịp.
- [x] [#59](https://github.com/Tuankien111/Keneji_rougelike_project/issues/59) · Menu chỉ có Demo 3A đến Varkha và Phòng tập sáu hệ. Kiểm tra đổi hệ, hồi kỹ năng và Dash, Mana, Giáp Earth, lông Aero và các đợt sát thương liên tiếp.

## Từ bản thử chiến đấu đến demo web

- [x] **Phase 1 — Bản thử chiến đấu 3D** · [Đã tích hợp 10/10 phần](README.md#tổng-kết-phase-1)
  - [x] **1A** — Dựng sân tập, camera góc cao, điều khiển Keneji, combo ba đòn, Dash và Dash Strike.
  - [x] **1B** — Hoàn thiện ném, thu và lao theo Mjölnir. Ba đợt quái trong một phòng dùng chung 70 năng lượng, mỗi cú lao tốn 35 điểm.
  - [x] Tích hợp Húc Giáp, Gai Nhãn, vật cản, thắng thua và chơi lại từng đợt.
  - [x] Nhận phản hồi chơi thử. Giữ cách điều khiển đơn giản, nhịp nhanh, combo nối Dash mượt, áp lực từ cách quái ngắm mục tiêu, màu sắc tươi sáng và hoạt ảnh mượt.

- [x] **Phase 1.5 — Hoàn thiện cảm giác chiến đấu** · [Bàn giao kỹ thuật](README.md#bàn-giao-phase-15)
  - [x] [#23](https://github.com/bwv-kien-lmt/rougelike_project/issues/23) Đồng bộ vòng ngắm và điểm đáp khi lao vào rào, tường hoặc trụ. Đã kiểm tra trên LAN, lần lao bị chặn ngay tại rào giữ nguyên năng lượng. [PR #29](https://github.com/bwv-kien-lmt/rougelike_project/pull/29)
  - [x] Khi bị chặn hoàn toàn, HUD báo đường lao bị chặn. Vòng ngắm, lời nhắc và thao tác thả chuột dùng chung kết quả kiểm tra. [PR #31](https://github.com/bwv-kien-lmt/rougelike_project/pull/31)
  - [x] [#21](https://github.com/bwv-kien-lmt/rougelike_project/issues/21) Giữ bãi điện đầu tiên tại chỗ đủ 3 giây. Ném và thu tiếp vẫn gây sát thương nhưng không thay, gia hạn hay tạo thêm bãi. Chỉ lần đáp mới khi bãi cũ đã hết hạn mới tạo bãi tiếp theo.
  - [x] Mỗi quái chạm bãi lần đầu chịu choáng 0,35 giây và chậm đến khi rời bãi hoặc bãi tắt. Húc Giáp đang lao miễn choáng. Quay lại cùng bãi không kích hoạt lại. Bãi không gây sát thương.
  - [x] Giảm sát thương ném còn 28 và thu còn 14. Khi chưa có nâng cấp, Húc Giáp đầy 120 HP còn 8 HP sau lần ném thứ ba và gục ở lần thu thứ ba nếu trúng đủ cả hai chiều.
  - [x] Thử đứng yên ném và thu búa liên tục ở đợt 1. Trong mô phỏng ngắm thẳng, Húc Giáp kịp phản công và Keneji còn 80 HP. [PR #22](https://github.com/bwv-kien-lmt/rougelike_project/pull/22)
  - [x] [#25](https://github.com/bwv-kien-lmt/rougelike_project/issues/25) Mở trận riêng với Varkha, Mẫu Chúa Khe Nứt tại `?encounter=boss`. Boss có 1.650 HP, vỡ giáp ở 50% máu, có đòn khóa hướng, vết nứt truy đuổi, sóng chấn động và thời điểm lộ lõi để phản công. [PR #32](https://github.com/bwv-kien-lmt/rougelike_project/pull/32)
  - [x] Kiểm tra bản `262943a` trên máy chủ qua địa chỉ LAN bằng Chromium. Vào trận với 100 HP và 70 năng lượng, thấy Varkha báo húc, tạm dừng bằng Esc và đặt lại bằng R. Cả 42 kiểm thử và bước build đều đạt.
  - [x] [#27](https://github.com/bwv-kien-lmt/rougelike_project/issues/27) Hoàn thiện giáp, chân, lưỡi hái và hoạt ảnh hai pha của Varkha. Đặt trận đấu giữa giao lộ đổ nát cạnh cổng không gian. Astra đã duyệt sau khi kiểm tra 2.160 góc camera và 46/46 kiểm thử. [PR #33](https://github.com/bwv-kien-lmt/rougelike_project/pull/33) đã ghép vào `main` tại `3cf5a3b`.
  - [x] Đối chiếu ảnh trước và sau bản sửa `e1706c1` ở bước 251 trên màn hình 1366×768. Khi xoay 140° và 142°, nghiêng 30°, thu phóng 100%, mái ga đã hạ xuống để lộ Keneji và vùng nứt tím. [Ảnh kiểm tra và cách tái hiện](docs/anh-27/README.md)
  - [x] Đo bóng 2048 và 1024 trên bản đã ghép #27, bốn cặp luân phiên thứ tự cho mỗi bộ kết xuất. Ở 1366×768, p95 khoảng khung giảm 11–30% trên SwiftShader. Iris Xe D3D11 đạt trung vị 16,7 ms ở cả hai mức. [Số liệu và ảnh bóng cùng tick](docs/kiem-tra-28/README.md#bóng-varkha-trên-bản-tích-hợp)
  - [x] [#26](https://github.com/bwv-kien-lmt/rougelike_project/issues/26) Thêm phản hồi va chạm cho đòn bổ thứ ba, Dash Strike và lúc đáp sau cú lao. Điều chỉnh camera và HUD, giữ nguyên thời điểm ra đòn, né và hủy chiêu. [PR #31](https://github.com/bwv-kien-lmt/rougelike_project/pull/31)
  - [x] Astra đã duyệt lại [PR #32](https://github.com/bwv-kien-lmt/rougelike_project/pull/32) và [PR #31](https://github.com/bwv-kien-lmt/rougelike_project/pull/31) sau khi ghép. Trong mô phỏng đứng yên ném búa sát chân mỗi bước, Keneji thua khi Varkha còn 1.259 HP. Kịch bản né phản công từ 0 năng lượng thắng sau 54,9 giây và còn 8 HP.
  - [x] [#28](https://github.com/bwv-kien-lmt/rougelike_project/issues/28) Xóa cảnh báo “Vết nứt đang bùng” khi vòng cuối biến mất ở tick 345 pha 1 hoặc tick 392 khi vỡ giáp ở tick 1. Kiểm tra sát thương của vòng cuối, nổ trễ và báo đòn ở các vùng đang hoạt động.
  - [x] Kiểm tra HUD và vòng đáp tại Z = 1,19 khi chạm rào. Hướng lao ra xa dùng được. Hướng vào rào hoặc rê ra ngoài sân ẩn vòng đáp, đổi lời nhắc và giữ năng lượng khi thả.
  - [x] Kiểm tra chuyển pha khi bật giảm chuyển động. Lõi mở theo vỡ giáp, sao và cổng đứng yên. Vùng báo vẫn xuất hiện và tắt theo nhịp trận.
  - [x] Mở đủ năm chế độ trên bản đóng gói ở 1366×768 và 1280×820 qua địa chỉ LAN của cùng máy. Thử ném, thu, Dash, tạm dừng và đặt lại. Kịch bản đứng yên thua Varkha hiện nút **Tái đấu** và vào lại với 100 HP, 70 năng lượng.
  - [x] [#28](https://github.com/bwv-kien-lmt/rougelike_project/issues/28) Đo FPS, thời gian từ phím tới gửi lệnh vẽ và JS Heap qua năm lượt cho mỗi cấu hình. Ghi riêng SwiftShader và Iris Xe. Tái sử dụng hình học và vật liệu giữa các mô hình Mjölnir. [Phép đo và giới hạn](docs/kiem-tra-28/README.md)
  - [x] [#24](https://github.com/bwv-kien-lmt/rougelike_project/issues/24) Tích hợp 12 ca chiến đấu và 11 ca quỹ đạo vào `npm test`, gồm hai trường hợp tiếp xúc bãi điện ở đầu và cuối cú húc (tick 49–50 và 78–79). Hoàn thành [thiết kế bản lưu](SAVE-DESIGN.md). [PR #30](https://github.com/bwv-kien-lmt/rougelike_project/pull/30)
  - [x] [#28](https://github.com/bwv-kien-lmt/rougelike_project/issues/28) Khóa trực tiếp khai báo kiểu Node và kiểm tra riêng toàn bộ tệp kiểm thử qua `npm run test:types` sau `npm ci`. Chạy lại `npm test` (50/50) và bản build.
  - [x] GPT-6.3-Astra đã duyệt `3a74be4` của [PR #34](https://github.com/bwv-kien-lmt/rougelike_project/pull/34). Đã ghép vào `main` tại [`a526ce0`](https://github.com/bwv-kien-lmt/rougelike_project/commit/a526ce07b1779d739388100fa76ba23df8122d59) và đóng #28.

**Theo dõi sau bàn giao Phase 1.5**

- [ ] Lấy phản hồi người chơi về độ khó của Varkha, camera, hoạt ảnh, HUD và hiệu ứng trúng đòn, choáng hoặc nhiễm điện.
- [ ] Chơi phiên dài trên trình duyệt có giao diện và PC cấu hình thấp khác. Đo độ trễ đến màn hình thật và theo dõi bộ nhớ JavaScript sau khi thu gom rác.
- [ ] Kiểm tra kết nối từ thiết bị thứ hai khi chủ dự án yêu cầu mở lại LAN.

## Các phase tiếp theo

- [x] **Phase 2 — Chơi trọn một lượt qua nhiều phòng**
  - [x] **2A** — Nối Trạm tiền tiêu và Khu phong tỏa qua Sinh lực hoặc Bước sấm. Chỉ nhận thưởng một lần. Trạng thái lượt ở trong bộ nhớ.
  - [x] **2A** — Nạp 70 năng lượng, trả búa về tay và hồi đủ Dash khi sang phòng. Võ đài 1B giữ năng lượng giữa các đợt trong cùng phòng.
  - [x] **2A** — Xem kết quả thắng hoặc thua, bắt đầu lượt mới và tải lại về phòng 1. Kiểm thử cả sáu chế độ trên Chromium. [Báo cáo #42](docs/kiem-tra-42/README.md)
  - [x] **2B.01–02** — Quản lý lượt năm phòng và sáu bố cục, thay đổi đội hình theo lộ trình.
  - [x] **2B.03–05** — Liềm Tốc, Bào Tử và tinh anh Hộ Vệ Khe Nứt.
  - [x] **2B.06** — Bốn lần chọn cổng, dự báo đội hình, tích lũy thưởng trong lượt. [Chi tiết](PHASE-02B.md)
  - [x] **2B.07–09** — Trạm tiếp tế hồi HP một lần, cảnh thành phố, giáp, búa và hoạt ảnh quái.
  - [x] **2B.10–12** — Varkha hai pha, bảng tổng kết, chơi lại và [kiểm thử toàn khu](docs/kiem-tra-2b/README.md).
  - [x] Thử một phòng mang dấu ấn hậu tận thế với mặt đường nứt, vạch sơn cũ, mảnh vỡ ở rìa sân và dấu tích cổng không gian. Giữ rõ đường đạn, vệt báo đòn và lối né.
  - [x] Nâng cấp tạo hình Keneji, Mjölnir, giáp và chân côn trùng. Phân biệt Húc Giáp và Gai Nhãn qua dáng đứng và động tác chuẩn bị tấn công từ góc nhìn trên cao.

- [ ] **[Phase 3 — Chọn hệ và xây dựng sức mạnh trong lượt](PHASE-03.md)**
  - [x] **3A.01** — Tạo dữ liệu bốn hệ và [trạng thái lượt](SAVE-DESIGN.md). Kiểm tra HP, Mana, DMG, CR, CD, SPD và A.SPD của từng hệ.
  - [x] **3A.02** — Mở đồng hồ trước phòng đầu, hiển thị [sáu huy hiệu riêng](docs/3a-dong-ho/README.md) với sáu hệ chơi được từ 3F. Xem và đổi hệ tự do trước khi nhấn **Sẵn sàng** để vào phòng.
  - [x] **3A.03** — Dùng Điện làm mốc. Chỉ chạm nhanh chuột trái mới cho phép chí mạng và tăng nhịp theo A.SPD. Thử combo, Dash Strike, bắn lẻ và đối chiếu với đòn chuột phải hoặc nhấn giữ. SPD chỉ đổi tốc độ di chuyển. Kiểm tra 75 Mana, thời gian vận chiêu, Dash và chờ ném lại búa khi nâng tốc độ. Kiểm tra chơi lại đưa về đồng hồ.
  - [x] **3A.04** — Bảng test thu gọn, chỉnh chỉ số theo lượt và dọn quái bằng đòn 9.999 sát thương. Kiểm tra cả bốn hệ qua trạm tới Varkha.
  - [x] **3B.01** — Khai báo chín nâng cấp và ba độ hiếm. Cho phép nhận CR ở 73% và 74%, chỉ cộng đến 75%. Từ lần rút sau, loại các mục đã đạt trần, gồm CR 75% và A.SPD 2,5. Sau khi dành chỗ cho Rare, rút đều từng nâng cấp Common và Uncommon hợp lệ, không lặp trong cặp. Thử cặp HP và Mana, loại Mana cho Gió.
  - [x] **3B.02** — Quản lý lượt xuất hiện Rare, Uncommon và danh sách loại trừ từ tầng trước. Thử nhiều tầng bằng dữ liệu kiểm thử.
  - [x] **3B.03** — Hiện hai cổng, chỉ nhận một thưởng. Hoàn thành bốn phòng thường và tinh anh có năm lần chọn. Vào trạm và kết thúc lượt không phát sinh lần chọn khác.
  - [x] **3B.04** — Kiểm tra bấm liên tiếp, tạm dừng, cập nhật HUD, chuyển phòng và xóa toàn bộ nâng cấp khi chơi lại.
  - [x] **3C.01** — Gió lơ lửng, khung cánh cơ khí, HUD tám lông vũ, A.SPD ×1,2. Bắn xuyên quái tới vật cản hoặc biên sân. Chỉ thu bằng chuột phải, lông bám theo vị trí Keneji. Kiểm tra lượt về hất nhẹ mỗi quái một lần mỗi đợt thu và không gây sát thương.
  - [x] **3C.02** — Vận chiêu hình quạt từ 1 lông, thêm 1 mỗi 0,25 giây. Kiểm tra đủ 8 ở giây 1,75, tự bắn đúng một lần ở giây thứ 2, giới hạn theo số còn sẵn. Thử giữ khi chỉ còn một lông, xác nhận đòn vẫn không chí mạng và không hưởng A.SPD. Thử hết lông, vào phòng mới đủ 8 và chơi tới Varkha không cần Mana.
  - [x] **3D** — Frostmaul, móc trực tiếp, đập đất, dãy băng hất tung và cuồng nộ trong Băng vực.
  - [x] **3E** — Ignivar, đốt theo HP, hồi Mana theo đòn trực tiếp và giới hạn dùng chiêu.
  - [x] **[Phản hồi #45](docs/3a-set-vang/README.md)** — Sét vàng trên mục tiêu trúng đòn trực tiếp, bãi điện, hóa sét khi lao, tiếp đất và dòng điện quanh địch trong hai nhịp nhiễm điện.
  - [x] **[Phản hồi #43](docs/3a-gio-bang/README.md)** — Kiểm tra vệt gió khi bắn đơn, bắn quạt và thu lông. Kiểm tra độ rộng, sát thương và thời điểm dùng dãy Băng ở bước cuối cuồng nộ.
  - [x] **[Phản hồi #41](docs/3a-lua/README.md)** — Móc Băng xa hơn, sét trên búa, mưa tên hai đợt và vòng lửa phát sóng. Kiểm tra sân 34 × 26 m ở phòng 1–5, bẫy gai, Khiên Thép, Phóng Mìn và giới hạn sân Varkha.
  - [x] **Varkha** — Kiểm tra miễn sát thương 5 giây, phá trứng, nở quái và tăng số đợt đánh.
  - [x] **3F** — Nature, Earth, tên tiếng Anh trên đồng hồ và năm tên thần binh mới. Kiểm tra bộ chiêu, cổng Giáp, bảng test và hành trình tự động qua sáu phòng.
  - [ ] **Bàn giao** — Chơi đủ sáu hệ từ đồng hồ đến kết quả, thử thua rồi đổi hệ. Kiểm tra vòng ngắm trên Varkha, tín hiệu báo đòn và các chế độ cũ. Cập nhật hướng dẫn theo bản thực tế.

### Nội dung đã định hướng, chưa ấn định Phase

Theo [thiết kế sáu hệ và kỹ năng](HE-KY-NANG-VA-HANH-TRINH.md), các đầu việc sau chưa có trong bản chơi thử.

- [ ] Đồng bộ nhãn Strike, Dash-Strike, Omega Strike, Special trên đồng hồ, HUD và hướng dẫn khi đổi giao diện.
- [ ] Chốt Dash-Strike của Pyro. Aero đã có lốc sau Dash.
- [ ] Thiết kế Omega Special. Kiểm tra giữ chuột phải không đồng thời tung Special.
- [ ] Đặt tên và thiết kế thực thể hỗ trợ triệu hồi bằng Q.
- [ ] Hoàn thiện Elemental Zone (F). Chốt cách tích trữ, thời lượng và Strike thức tỉnh của từng hệ. Thử cả khi Aero hết lông và Thunder chưa thu búa.
- [ ] Kiểm tra F chỉ dùng một lần mỗi tầng. Khi thức tỉnh chỉ cho di chuyển, Dash né và Strike, kể cả ngay sau Dash. Khóa Dash-Strike và các chiêu còn lại.

### Lộ trình sau phản hồi Phase 3

- [ ] **[Phase 4 — Hoàn thiện tầng 0](PHASE-04.md)** · Kế hoạch [#73](https://github.com/Tuankien111/Keneji_rougelike_project/issues/73)
  - [x] **4A** [#75](https://github.com/Tuankien111/Keneji_rougelike_project/issues/75) · Tách vai trò phòng, trạm, cổng và điều kiện thắng khỏi số thứ tự. Mô phỏng 14 trận, tính riêng trạm tiếp tế. Chơi thử ba phòng 2, 7 và 11.
  - [x] **4B** [#83](https://github.com/Tuankien111/Keneji_rougelike_project/issues/83) · Hoàn thiện phố và ga, tạo hình quái, thử đặt trạm sau phòng 6, Varkha ở phòng 7. Kiểm tra tơ, phá trứng và nhận thưởng để vào phòng 8.
    - [ ] Chơi thử với người chơi để ghi nhận đòn khó nhìn ở mỗi hệ và HP còn lại sau Varkha.
  - [x] **4C** [#87](https://github.com/Tuankien111/Keneji_rougelike_project/issues/87) · Thử chuỗi cận chiến tốc độ cao của boss phòng 14 với cả sáu hệ. Kiểm tra né qua hông, đổi sườn, nhát bổ trễ và lối thoát sát biên khi còn một Dash, không phụ thuộc Rare.
    - [ ] Chơi thử để đánh giá khả năng nhận biết càng đang nâng và khoảng cách giữa hai nhát khi bị ép sát biên.
  - [ ] **4D** · Dựng vườn ươm và bãi tiếp vận, Liềm Gác, Bọ Kèn, ghép phòng 8–14. Đối chiếu dấu báo của Liềm Gác và Bọ Kèn với từng nhịp chém của boss cuối.
  - [ ] **4E** · Chơi trọn tầng với từng hệ. Kiểm tra 13 lần chọn, trần chỉ số, giới hạn Rare và Uncommon, số lần thử lại, HP qua trạm và thời gian mỗi cảnh.

- [ ] **Phase 5A — Nâng cấp riêng theo hệ và chuyển tầng**
  - [ ] Thử nâng cấp từng thần binh sau khi đo sức mạnh từ 13 lần chọn thưởng trên tuyến mới.
  - [ ] Thử tầng 0 → 1. Mở lần chọn thứ 14 sau boss cuối, tính vào tầng 0. Giữ nâng cấp, đặt lại giới hạn theo tầng và chặn Rare đã xuất hiện ở tầng liền trước.

- [ ] **Phase 5B — Phát hành demo web một tầng**
  - [ ] Hoàn thiện đồng hồ, cổng thưởng, HUD, cài đặt, hình ảnh và âm thanh. Kiểm tra mục tiêu 60 FPS trên PC.
  - [ ] Đóng gói bản ngoại tuyến, thử đủ sáu hệ. Đo thời lượng 14 trận so với dự toán 16–22 phút. Không mở cổng sau trận cuối lượt.

## Sau demo

- [ ] **Phase 6 — Kết hợp hai hệ**
  - [ ] Thử một cặp nguyên tố. Xác định cách nhận hệ thứ hai, điều kiện tạo hiệu ứng đặc biệt và giới hạn kích hoạt.

- [ ] **Phase 7 — Mở rộng thế giới và hoàn thiện cốt truyện**
  - [ ] **7A** · Tầng 1 trên chiến hạm không gian, 12–15 phòng chiến đấu, có mini boss, quái robot và Đại tướng robot dùng kiếm chém nhanh, sát thương cao và quét rộng liên tiếp.
  - [ ] **7B** · Tầng 2 tại tổng căn cứ, 12–15 phòng chiến đấu, có mini boss, côn trùng, robot và sinh vật bậc cao hình người. Boss là thanh niên đã thức tỉnh và kết hợp sáu hệ.
  - [ ] **7C** · Tầng 3 chỉ có DomoGon. Chốt tạo hình và bộ chiêu hai giai đoạn. Kiểm tra giữa hai giai đoạn không mở cổng, nạp lại tài nguyên theo quy tắc đổi phòng hay cấp thêm lần dùng F.
  - [ ] Chơi trọn bốn tầng. Kiểm tra cổng sau boss tầng 0–2, không xếp Rare ở tầng 3 và kết thúc lượt sau khi hạ DomoGon.
  - [ ] Phát triển NPC, hội thoại và hành trình của Keneji từ khi được Thor hồi sinh đến trận chiến với DomoGon để giành lại viên đá thời gian.

[Kế hoạch tổng thể](KE-HOACH-ROGUELITE-WEB.md) · [Chi tiết Phase 3](PHASE-03.md) · [Hướng dẫn chơi](HUONG-DAN-CHOI.md)
