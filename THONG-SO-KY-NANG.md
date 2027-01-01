# Keneji · Chỉ số gốc và thông số kỹ năng sáu hệ

[Thiết kế kỹ năng](HE-KY-NANG-VA-HANH-TRINH.md) · [Quy tắc chỉ số và nâng cấp](PHASE-03.md) · [Hướng dẫn chơi](HUONG-DAN-CHOI.md)

Số liệu lấy từ mã nguồn nhánh `experiment/pixel-art` cộng đợt cập nhật Ulti ngày 01/01/2027. Khi đổi thông số trong mã, cập nhật bảng này cùng lúc.

## Cách đọc bảng

- **Sát thương cơ bản** = 20 × DMG. Phần trăm trong ngoặc là hệ số nhân với sát thương cơ bản.
- Sát thương tính với chỉ số gốc, khi chưa nâng cấp, chưa chí mạng và chưa tính giảm trừ của mục tiêu.
- **Nhịp** là thời gian giữa hai lần đánh thường, đã tính A.SPD của từng hệ. **Hồi chiêu** không đổi theo A.SPD.
- **Ulti** dùng phím `F`, vận 3 giây và giảm 50% sát thương nhận khi vận. Hệ dùng Mana tiêu toàn bộ Mana và cộng nửa số đó, tối đa 50, vào sát thương cơ bản của Ulti. Earth cộng nửa số Giáp. Số trong bảng tính với 75 Mana hoặc 50 Giáp.
- Trong Phòng tập, Special, Omega Strike và Dash hồi ngay, Mana luôn đầy.

## Chỉ số gốc

| Hệ | Vũ khí | HP | Tài nguyên | DMG | Sát thương cơ bản | CR | CD | SPD | Tốc độ đi | A.SPD |
| --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Pyro | Ignivar | 75 | 75 Mana | 75% | 15 | 2% | ×1,5 | 100% | 5 m/s | 1 |
| Thunder | Mijonia | 100 | 75 Mana | 100% | 20 | 2% | ×1,5 | 100% | 5 m/s | 1 |
| Galacier | Frostmaul | 150 | 75 Mana | 150% | 30 | 2% | ×1,5 | 75% | 3,75 m/s | 1 |
| Aero | Skyreaver | 75 | 8 lông vũ | 75% | 15 | 4% | ×1,5 | 150% | 7,5 m/s | 1,2 |
| Nature | Sylvaris | 90 | 75 Mana | 85% | 17 | 5% | ×1,5 | 125% | 6,25 m/s | 1,25 |
| Earth | Titanheart | 175 | 50 Giáp | 125% | 25 | 2% | ×1,5 | 70% | 3,5 m/s | 0,8 |

CR là tỉ lệ chí mạng, CD là hệ số sát thương chí mạng, SPD là tốc độ di chuyển, A.SPD là tốc độ đánh thường.

## Quy tắc chung

| Mục | Thông số |
| --- | --- |
| Dash | 2 lượt, mỗi lượt hồi 1,5 giây. Hai lần lướt cách nhau ít nhất 0,5 giây. Mỗi cú kéo dài 0,2 giây ở tốc độ 18 m/s và miễn sát thương |
| Dash-Strike | Chạm trái trong 0,25 giây sau khi lướt xong. Mỗi cú lướt dùng được một lần |
| Omega Strike | Giữ chuột trái từ 0,18 giây |
| Chí mạng | Chỉ xét ở Strike và Dash-Strike. Dash-Strike của Pyro và Aero không chí mạng |
| Hồi Mana | Mana đầy khi vào phòng mới. Trong phòng, chỉ các đòn ghi "hồi Mana" mới hồi |
| Miễn kéo và đẩy của Nature, Earth | Hộ Vệ Khe Nứt, Varkha, Kharvex |
| Miễn choáng | Kharvex miễn hoàn toàn. Varkha chỉ bị choáng trong lúc đòn còn ngắt được |

## Pyro · Ignivar

| Chiêu | Sát thương | Nhịp / Hồi chiêu | Chi phí | Hiệu ứng |
| --- | --- | --- | --- | --- |
| Strike | 9,75 (65%) | Nhịp 0,32 giây | Không | Đốt 3 giây. Hồi 3 Mana khi trúng |
| Dash-Strike | 22,5 (150%), lan 9 (60%) | Theo Dash | Không | Lan trong bán kính 2 m. Không đốt, không hồi Mana |
| Omega Strike | Sóng lửa 21 (140%) | 7 giây từ khi phát sóng | 30 Mana | Giữ tối đa 4 giây, vòng lửa 2,95 m đi theo Keneji và đốt 2 giây. Khi thả, sóng quét toàn sân, đốt mạnh 2 giây và hồi 3 Mana mỗi địch trúng |
| Special | 2 đợt × 9,75 (65%), tổng 19,5 | 4 giây | 15 Mana | Vùng 3,15 m, rơi ở giây 0,4 và 1,2. Đốt 3 giây. Hồi 3 Mana mỗi địch trúng từng đợt |
| Ulti · Nhật Trụy | Va chạm 262,5 (500%), nền 42 (80%) mỗi 0,5 giây | 30 giây | Toàn bộ Mana | Rơi sau 0,8 giây, bán kính 5,5 m, tầm 12 m. Nền cháy 6 giây và đốt mạnh |

**Đốt** gây 19,5 (130%) mỗi 0,5 giây và tăng theo DMG. Đốt mạnh nhân ×1,75, tức 34,1 mỗi nhịp. Đốt không cộng dồn, không chí mạng và không hồi Mana.

## Thunder · Mijonia

| Chiêu | Sát thương | Nhịp / Hồi chiêu | Chi phí | Hiệu ứng |
| --- | --- | --- | --- | --- |
| Strike, 3 nhát | 20 / 25 / 35 (100% / 125% / 175%), tổng 80 | 0,22 / 0,27 / 0,37 giây | Không | Hồi 3 Mana cho mỗi địch trúng từng nhát. Không Dash được trong nhát thứ ba |
| Dash-Strike | 20 (100%) | Theo Dash | Không | Bán kính 1,4 m, choáng 0,5 giây |
| Omega Strike | Tâm 40 (200%), rìa 20 (100%) | Không có | 35 Mana | Lao tối đa 8 m. Vùng tâm choáng 1 giây. Giảm 70% sát thương nhận khi bay. Nhiễm điện 2 giây |
| Special | Ném 28 (140%), thu 14 (70%) | 1 giây sau khi búa về tay | Không | Tầm 8 m. Tạo bãi điện 2,2 m trong 3 giây, choáng mỗi địch một lần 0,35 giây và làm chậm |
| Ulti · Lôi Phạt | 57,5 (100%) mỗi tia, tia cuối 172,5 (300%) | 30 giây | Toàn bộ Mana | 6 giây, mỗi 0,4 giây một tia trong 15 m, bán kính 1,6 m. Tia cuối 3,6 m, choáng 1 giây |

- **Nhiễm điện** gây 2 nhịp, mỗi nhịp 0,05% HP tối đa của mục tiêu.
- **Bãi điện** làm chậm Húc Giáp 40%, Gai Nhãn 45%, nhóm quái Khe Nứt 50%, Varkha và Kharvex 27%. Bãi điện không gây sát thương.

## Galacier · Frostmaul

| Chiêu | Sát thương thường | Sát thương cuồng nộ | Nhịp / Hồi chiêu | Chi phí | Hiệu ứng |
| --- | --- | --- | --- | --- | --- |
| Strike | 30 (100%) | 67,5 (100%) | Nhịp 0,37 giây, cuồng nộ 0,18 giây | Không | Tầm 2,82 m |
| Dash-Strike | 37,5 (125%) | 84,4 (125%) | Theo Dash | Không | Bán kính 2,4 m, hất tung 0,55 giây |
| Omega Strike | 67,5 mỗi con | Không dùng được | 10 giây | 30 Mana | Giữ 1 giây để gọi ba rồng băng, chờ tối đa 10 giây. Chạm trái để phóng từng con, nhịp 0,27 giây, nổ bán kính 2,2 m. Mỗi con trúng một địch một lần. Giảm 50% sát thương nhận khi vận chiêu |
| Ulti · Băng vực | 0 | 0 | 10 giây | Toàn bộ Mana | Vận 3 giây để mở Băng vực. Giảm 50% sát thương nhận khi vận chiêu |
| Special | 13,5 (45%) | 67,5 (100%) | 3 giây | Không | Dãy băng dài tối đa 13 m, rộng 1,64 m, hất tung 0,55 giây. Khi cuồng nộ rộng 2,46 m |

- **Cuồng nộ** kéo dài 10 giây trong Băng vực. Sát thương cơ bản cộng thêm nửa số Mana đã tiêu, tối đa 50, và tốc độ đánh thường nhân đôi. Cột cuồng nộ tính với 75 Mana, tức 30 + 37,5 = 67,5.
- **Băng vực** làm chậm địch tăng dần từ 30% lên 90%, áp dụng cho cả di chuyển và nhịp tấn công.
- **Rồng băng** gây 30 cộng nửa Mana tối đa, phần cộng thêm tối đa 50 (chạm trần từ 100 Mana). Chí mạng nhân cả phần cộng thêm.
- **Khóa Omega:** trong Băng vực không gọi được rồng. Mở Băng vực cũng hủy số rồng còn chờ, rồng đang bay vẫn đánh trúng.
- **Hồi Mana:** rồng chỉ hồi khi đòn của nó hạ địch, bằng 50% sát thương của đòn đó. Mỗi con hồi tối đa 15 Mana, kể cả khi hạ nhiều địch.

## Aero · Skyreaver

| Chiêu | Sát thương | Nhịp / Hồi chiêu | Chi phí | Hiệu ứng |
| --- | --- | --- | --- | --- |
| Strike | 11,25 (75%) | Nhịp 0,18 giây | 1 lông | Xuyên quái, bay tới vật cản hoặc biên sân |
| Dash-Strike | 0 | Theo Dash | Không | Lốc bay tối đa 10 m, cuốn và hất tung 0,6 giây |
| Omega Strike | 11,25 (75%) mỗi lông, tổng 90 nếu cả 8 lông trúng | Không có | 1–8 lông | Bắt đầu với một lông, thêm một lông mỗi 0,25 giây. Tự bắn sau 2 giây |
| Special | 0 | Không có | Không | Thu toàn bộ lông đã bắn, hất nhẹ mỗi địch một lần trong 0,24 giây |
| Ulti · Nhãn Bão | 33 (220%) mỗi 0,25 giây | 30 giây | Không | 6 giây, lốc 3,2 m đuổi theo địch và hút trong 7,5 m. Thu toàn bộ lông |

Quạt 8 lông tỏa khoảng 60° nên một mục tiêu nhỏ khó trúng đủ. Trong mô phỏng, hình nhân cách 1,5 m trúng 6 lông, tức 67,5 sát thương.

Hết lông thì không bắn được cho tới khi thu về. Vào phòng mới có lại đủ 8 lông.

## Nature · Sylvaris

| Chiêu | Sát thương | Nhịp / Hồi chiêu | Chi phí | Hiệu ứng |
| --- | --- | --- | --- | --- |
| Strike, 4 nhát | 17 / 17 / 20,4 / 25,5 (100% / 100% / 120% / 150%), tổng 79,9 | Nhịp 0,3 giây, đủ Nhựa Sống 0,25 giây | Không | Kiếm khí xuyên quái, tầm 8 m. Mỗi nhát trúng hồi 2 Mana và thêm 1 Nhựa Sống |
| Dash-Strike | 23,8 (140%) | Theo Dash | Không | Đâm xuyên 7 m, gieo hạt |
| Omega Strike | 12 nhịp × 7,35–12,75 (43–75%), tổng 88–153 | 6 giây từ khi tung chiêu | 30 Mana | Vận tối đa 2 giây. Bão kiếm 5 m đi theo Keneji trong 3 giây |
| Omega Strike, đủ 5 Nhựa Sống | 12 nhịp × 11,6–17 (68–100%), tổng 139–204 | 6 giây từ khi tung chiêu | 30 Mana và 5 Nhựa Sống | Như trên |
| Special | 13,6 (80%) | 4 giây | 15 Mana, kể cả khi hụt | Một mục tiêu trong 10 m. Gieo hạt, kéo lại gần, trói và choáng 1,5 giây |
| Ulti · Rừng Gai Cổ | 49,1 (90%) mỗi 0,5 giây | 30 giây | Toàn bộ Mana | 7 giây, bán kính 6 m. Trói 1,5 giây lúc mọc, làm chậm và gieo hạt |

- **Hạt** tồn tại 5 giây. Strike trúng mục tiêu có hạt gây nổ 10,2 (60%) trong bán kính 2 m.
- **Hồi máu:** chỉ khi hạt nổ trúng địch, mỗi lần 5 HP, tối đa 5 HP mỗi trận.
- **Nhựa Sống** tăng 5% tốc độ đánh mỗi tầng, tối đa 5 tầng. Sau 4 giây không đánh trúng, mất dần một tầng mỗi giây.

## Earth · Titanheart

| Chiêu | Sát thương | Nhịp / Hồi chiêu | Chi phí | Hiệu ứng |
| --- | --- | --- | --- | --- |
| Strike, 3 nhát | 25 / 27,5 / 40 (100% / 110% / 160%), tổng 92,5 | Nhịp 0,47 giây | Không | Kéo địch lại, ép vào giữa, rồi đập đất bán kính 3,9 m gây Rạn Nứt. Mỗi nhát trúng hồi 3 Giáp |
| Dash-Strike | 37,5 (150%) | Theo Dash | Không | Tầm 3,25 m, đẩy 3 m, gây Rạn Nứt. Địch va tường nhận thêm 12,5 (50%) và choáng 0,75 giây |
| Omega Strike, tiêu 30 Giáp | 28 / 36 / 56 (70% / 90% / 140%), tổng 120 | 8 giây | Tối đa 30 Giáp | Ba lần giậm cách nhau 0,4 giây, bán kính 3,9 / 6,5 / 9,1 m |
| Omega Strike, hết Giáp | 17,5 / 22,5 / 35, tổng 75 | 8 giây | Không | Như trên |
| Special | 15 (60%) | 5 giây | Không | Húc 5 m trong 0,4 giây, đẩy 3 m, choáng 0,75 giây |
| Ulti · Sơn Băng | 100 (200%) mỗi tảng, tảng cuối 200 (400%) | 30 giây | Không | Hồi đầy Giáp. Tám tảng đá bán kính 2,6 m và một tảng cuối 6 m, choáng 0,75 giây |

- **Omega Strike** cộng nửa số Giáp đã tiêu vào sát thương cơ bản trước khi nhân hệ số từng nhịp.
- **Rạn Nứt** tăng 8% sát thương nhận từ Earth mỗi tầng, tối đa 3 tầng, kéo dài 5 giây.
- **Giáp** giảm 15% sát thương nhận vào khi còn, trừ hết Giáp rồi mới trừ HP. Hồi đầy khi vào phòng mới.

## Vị trí thông số trong mã

| Nội dung | Tệp |
| --- | --- |
| Chỉ số gốc, công thức sát thương, nâng cấp | [src/game/elements.ts](src/game/elements.ts) |
| Pyro, Galacier | [src/modules/casting.ts](src/modules/casting.ts) |
| Nature, Earth | [src/modules/fighter.ts](src/modules/fighter.ts) |
| Aero | [src/modules/wind.ts](src/modules/wind.ts) |
| Thunder · Strike, Dash-Strike | [src/modules/attacks.ts](src/modules/attacks.ts) |
| Thunder · Omega Strike | [src/game/special.ts](src/game/special.ts), [src/modules/special.ts](src/modules/special.ts) |
| Thunder · Special | [src/modules/hammer.ts](src/modules/hammer.ts) |
| Dash, tốc độ di chuyển | [src/modules/player.ts](src/modules/player.ts) |
