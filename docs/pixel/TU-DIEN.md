# Từ điển đồ họa Keneji

Trong game, mở **Đồ họa → Từ điển đồ họa** để tìm từ và bật tắt hiệu ứng minh họa. Một số thuật ngữ dưới đây dùng để nói về các thay đổi có thể thử trong tương lai.

## Điểm ảnh

| Thuật ngữ | Hiểu đơn giản | Ví dụ góp ý |
| --- | --- | --- |
| **Pixel** · Điểm ảnh | Một ô màu bé xíu trên màn hình. Nhiều ô đứng cạnh nhau tạo thành hình. | Cho ô màu to hơn một chút, giống trò chơi máy cũ. |
| **Pixel art** · Vẽ bằng ô màu | Người vẽ đặt từng cụm ô có chủ ý. Ba ô sáng cũng có thể làm lưỡi rìu trông sắc. | Giữ mũi rìu sắc và rõ khi thu nhỏ. |
| **Sprite** · Hình nhân vật phẳng | Như một người giấy dựng trên bàn cờ. Đổi hình liên tục sẽ khiến người giấy trông như đang chạy. | Cho khăn của Keneji bay về sau khi chạy. |
| **Sprite sheet** · Tờ hình chuyển động | Nhiều tư thế của nhân vật nằm trên cùng một tấm ảnh, giống từng trang của cuốn sổ lật. | Thêm một tư thế lấy đà trước khi vung búa. |
| **Tile & tileset** · Ô lát và bộ ô lát | Một ô có thể là viên đá hoặc bụi cỏ. Cả hộp các mẫu ô ấy gọi là tileset. | Thêm đá nứt và đá mọc rêu vào bộ ô lát. |
| **Tilemap** · Sơ đồ lát nền | Giống sơ đồ xếp gạch, nó ghi chỗ nào đặt ô đá, chỗ nào đặt ô cỏ. | Để lối đi bằng đá ở giữa, cỏ mọc sát tường. |
| **Pixel density** · Mật độ điểm ảnh | Cùng một chiếc búa, vẽ bằng 32 ô ngang sẽ có chỗ cho nhiều chi tiết hơn vẽ bằng 12 ô. | Cho quái và người có cỡ ô màu giống nhau. |
| **Nearest neighbor** · Phóng to giữ cạnh vuông | Khi phóng to, mỗi ô lấy đúng màu của ô gốc gần nhất. Ô đỏ và ô xanh vẫn tách rõ. | Giữ cạnh vuông, đừng làm nhòe viền áo. |
| **Anti-aliasing** · Khử răng cưa | Pha màu ở mép đường chéo để các bậc thang bớt lộ. Dùng mạnh dễ làm mờ hình pixel. | Giữ chữ mượt nhưng cho lưỡi rìu có bậc pixel rõ. |
| **Dithering** · Đan chấm màu | Xếp chấm sáng và tối xen nhau như bàn cờ để nhìn từ xa thấy một màu ở giữa. | Đan vài chấm xanh vào phần rêu chuyển sang đá. |

## Màu và hình

| Thuật ngữ | Hiểu đơn giản | Ví dụ góp ý |
| --- | --- | --- |
| **Palette** · Bảng màu | Hộp bút màu mà họa sĩ chọn riêng cho cả cảnh. Ít màu giúp các vật trông cùng một thế giới. | Dùng xanh tím cho nền và vàng cam cho đuốc. |
| **Contrast** · Độ tương phản | Màu hoặc độ sáng càng khác nhau thì vật càng dễ tách khỏi nền. | Cho người sáng hơn mặt sàn để dễ thấy lúc giao tranh. |
| **Saturation** · Độ rực màu | Màu đỏ tươi có độ rực cao. Pha xám vào thì màu dịu dần. | Giảm độ rực của cây, giữ phép lửa thật rực. |
| **Silhouette** · Hình bóng | Nếu tô đen cả nhân vật, đường bao còn lại giúp ta nhận ra đó là ai. | Cho hai rìu của Kharvex tách khỏi thân để nhìn bóng vẫn nhận ra. |
| **Outline** · Viền nét | Đường màu ôm sát mép hình, giống nét bút quanh hình dán. | Thêm một ô viền tím đậm quanh áo choàng. |
| **Shading** · Tô sáng tối | Đặt mảng sáng ở phía hứng sáng và mảng tối ở phía khuất để vật trông có khối. | Chia giáp thành ba mức sáng, vừa và tối. |
| **Top-down** · Nhìn từ trên | Camera như con chim nhìn xuống sân. Nhìn hơi nghiêng thì còn thấy mặt và thân người. | Hạ góc nhìn một chút để thấy rõ mặt Keneji. |
| **Orthographic camera** · Camera trực giao | Giống nhìn bản vẽ. Hai chiếc thùng giống nhau cách máy quay khác nhau vẫn hiện to bằng nhau. | Giữ quái ở cuối sân to bằng quái ở đầu sân. |
| **2.5D** · Pha hình phẳng với không gian có chiều sâu | Ví dụ một người giấy chạy giữa tường và cột 3D. Đi sau cột thì người bị che. | Giữ sân xoay được và cho nhân vật trông như tranh pixel. |

## Chất liệu và ánh sáng

| Thuật ngữ | Hiểu đơn giản | Ví dụ góp ý |
| --- | --- | --- |
| **Material** · Chất liệu | Bộ quy tắc cho ánh sáng biết vật trông như sắt, vải hay đá. | Cho cán búa giống gỗ khô, đầu búa giống thép. |
| **Texture** · Ảnh bề mặt | Như tờ giấy có hoa văn bọc quanh hộp. Nó có thể mang màu gạch, vết xước hay dữ liệu khác. | Thêm vân đá và vài chỗ sứt trên sàn. |
| **Roughness map** · Bản đồ độ nhám | Hãy tưởng tượng một tấm hình xám phủ lên giáp. Trong Three.js, chỗ trắng nhám nên vệt sáng loang rộng, chỗ đen nhẵn nên phản chiếu rõ hơn. | Cho lưỡi rìu bóng còn phần rỉ sét nhám. |
| **Normal map** · Bản đồ hướng bề mặt | Như vẽ những mũi tên bé xíu bảo ánh sáng nghiêng sang đâu. Sàn trông gồ ghề dù mặt sàn vẫn phẳng. | Cho vết nứt bắt sáng như có gờ. |
| **Metalness** · Độ kim loại | Cho máy biết chỗ nào phản chiếu như kim loại và chỗ nào giống gỗ hoặc nhựa. Kim loại vẫn có thể nhám. | Cho đinh tán bằng đồng và dây đeo bằng da. |
| **HDRI sky** · Bầu trời chứa thông tin ánh sáng | Như ảnh toàn cảnh 360° giữ được cả vùng rất sáng lẫn vùng rất tối. Có thể dùng làm phông trời, chiếu sáng cảnh hoặc cho giáp phản chiếu bầu trời. | Để giáp phản chiếu bầu trời chiều màu cam. |
| **Soft shadows** · Bóng đổ mềm | Nhìn bóng tay dưới đèn to. Càng đưa tay xa mặt bàn, mép bóng thường càng nhòe. | Giữ bóng rõ ở bàn chân rồi mềm dần ra ngoài. |
| **Ambient occlusion** · Bóng ở góc khuất | Góc phòng và khe gạch thường tối hơn vì ít ánh sáng xung quanh lọt vào. | Làm tối nhẹ khe tường để tường có vẻ chạm đất. |
| **Rim light** · Ánh sáng viền | Đèn sau lưng làm một bên tóc và vai sáng lên, giúp nhân vật nổi trên nền tối. | Viền vai Keneji bằng ánh xanh từ cổng. |

## Chiến đấu

| Thuật ngữ | Hiểu đơn giản | Ví dụ góp ý |
| --- | --- | --- |
| **VFX** · Hiệu ứng hình ảnh | Những thứ mắt thấy khi có hành động, như bụi, tia lửa và sóng xung kích. | Thêm bụi đá khi búa đập xuống. |
| **Telegraph** · Dấu báo chiêu | Tín hiệu cho biết sắp có đòn đánh, như một vệt đỏ báo đường lao. | Cho vệt đỏ hiện sớm hơn để kịp né. |
| **Bloom** · Quầng sáng | Vùng rất sáng trông như tỏa ánh ra các ô xung quanh. Quầng quá lớn dễ che quái. | Cho lõi lửa sáng nhưng thu nhỏ quầng cam. |
| **Trail** · Vệt kéo đuôi | Dấu còn lại vài khoảnh khắc sau vật di chuyển nhanh, giống đuôi sao băng. | Cho búa để lại vệt điện ngắn khi bay về. |
| **Hit flash** · Chớp khi trúng | Nhân vật lóe màu thật nhanh để báo là đòn vừa đánh trúng. | Cho quái lóe trắng một nhịp khi trúng búa. |
| **Particles** · Hạt hiệu ứng | Nhiều đốm nhỏ chuyển động cùng nhau để tạo mưa, tro hay tia lửa. | Giảm số tia lửa để còn thấy vùng cần né. |
