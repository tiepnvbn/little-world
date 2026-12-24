# Độ tuổi của từng trò chơi

Tài liệu này ghi lại **vì sao** mỗi trò trong Little World được gán độ tuổi như trong `src/game-engine/registry.ts`. Khi thêm hoặc đổi độ tuổi một trò, hãy cập nhật bảng này cùng lúc.

## Cách app dùng độ tuổi

| Trường | Ý nghĩa | Ảnh hưởng trong app |
|---|---|---|
| `minAge`–`maxAge` | Các tuổi chơi được | Ngoài khoảng này, trò bị xếp cuối danh sách, hoặc bị ẩn nếu phụ huynh chọn "Ẩn đi" |
| `bestAge` | Các tuổi hợp nhất, **tối đa 2 nhóm tuổi** (test bắt buộc) | Trò được xếp lên đầu và có ⭐, đến sớm hơn trên bản đồ chặng |
| Cấu hình theo tuổi trong từng trò | Độ khó (số lượng, số lựa chọn, thời gian xem…) | Mỗi trò chơi ở đúng tuổi của bé, đi theo chặng từ dễ hơn một bậc tới khó hơn một bậc, rồi tự điều chỉnh theo kết quả |

Có 4 nhóm tuổi: **2** (24–36 tháng, tương ứng nhóm nhà trẻ), **3** (mẫu giáo bé, 3–4 tuổi), **4** (mẫu giáo nhỡ, 4–5 tuổi), **5+** (mẫu giáo lớn, 5–6 tuổi). Nhóm "5+ nâng cao" chỉ là một chặng khó hơn của nhóm 5.

**Tuổi của bé:** nếu phụ huynh nhập tháng/năm sinh, app tính theo tuổi tròn và bé tự lên nhóm tuổi mới vào tháng sinh nhật. Nếu phụ huynh tự chọn tuổi, app giữ đúng tuổi đó.

## Cơ sở

1. **Chương trình Giáo dục mầm non** của Bộ GD&ĐT, Văn bản hợp nhất số 01/VBHN-BGDĐT ngày 13/4/2021 (hợp nhất Thông tư 17/2009, 28/2016, 51/2020). App dùng hai phần của văn bản này:
   - **5 lĩnh vực phát triển** (nhận thức, ngôn ngữ, thể chất, tình cảm – xã hội, thẩm mỹ). Đây là cơ sở để chia trò theo các hàng trên màn hình chính.
   - **Nội dung và kết quả mong đợi theo từng độ tuổi.** Đây là cơ sở để gán độ tuổi. Cột "Chỉ tiêu tham chiếu" dưới đây trích hoặc tóm tắt từ văn bản này.
2. **Bảng định hướng trong tài liệu yêu cầu**, mục 5: 2–3 tuổi chạm, nghe, nhận biết; 3–4 tuổi màu sắc, con vật, đếm đơn giản; 4–5 tuổi ghép hình, ghi nhớ, phân loại; 5–6 tuổi logic, chữ cái, số học cơ bản.
3. **Thiết kế của trò.** Ví dụ trò cần kéo thả chính xác, có nhiều bước, hoặc dựa vào lời nói dài thì đặt tuổi cao hơn.

Mức độ chắc chắn được ghi ở cột cuối:
- **CT**: có nội dung hoặc kết quả mong đợi khớp trực tiếp trong chương trình.
- **CT~**: gần với một nội dung của chương trình, nhưng có diễn giải.
- **TK**: dựa trên thiết kế và bảng định hướng, chưa có chỉ tiêu tương ứng rõ ràng.
- **L1**: vượt chương trình mầm non, thuộc nội dung chuẩn bị vào lớp 1.

> Năm học 2026–2027, Bộ GD&ĐT thí điểm Chương trình giáo dục mầm non mới tại 510 cơ sở (Quyết định 388/QĐ-BGDĐT). Khi chương trình mới được ban hành chính thức, cần rà lại bảng này.

## Bảng theo trò

### 🧠 Tư duy và nhận biết

| Trò | Chơi được | Hợp nhất | Lý do và chỉ tiêu tham chiếu | Mức |
|---|---|---|---|---|
| Ghép màu | 2–4 | 2–3 | Nhà trẻ 24–36 tháng: chỉ, lấy đúng đồ chơi màu đỏ, vàng, xanh theo yêu cầu. 3–4 tuổi: nhận biết, gọi tên màu. Từ 5 tuổi trò đã quá dễ. | CT |
| Đếm số vui | 3–5 | 3–4 | 3–4 tuổi: đếm trên đối tượng trong phạm vi 5 (trò đếm 1–5). 4–5 tuổi: đếm trong phạm vi 10 (trò đếm 3–10). Nhóm 5+ có thêm phép cộng. | CT |
| Ghép hình | 3–5 | 3–4 | 3–4 tuổi: nhận biết, gọi tên hình vuông, tròn, tam giác, chữ nhật. | CT |
| Ghép phần còn thiếu | 2–5 | 3 | Nhận biết một vật qua đặc điểm. Cần chú ý quan sát chi tiết hơn trò ghép hai nửa. | TK |
| Ghép hai nửa | 2–5 | 2–3 | Nhận biết đồ vật quen thuộc. Thao tác chạm đơn giản. | TK |
| Mảnh ghép còn thiếu | 3–5 | 4 | Quan sát, so khớp hình. Bảng định hướng xếp ghép hình ở nhóm 4–5. | TK |
| Lật thẻ tìm cặp | 2–5 | 3–4 | Ghi nhớ ngắn hạn. Số cặp tăng theo tuổi (2, 3, 4, 6 cặp). Bảng định hướng xếp ghi nhớ ở nhóm 4–5, nhưng trò dễ ở mức 2–3 cặp. | TK |
| Tìm quy luật | 3–5 | 4–5 | 4–5 tuổi: xếp xen kẽ. 5–6 tuổi: tạo ra quy tắc sắp xếp. | CT |
| Ghép bóng | 2–5 | 2–3 | Nhận biết hình dạng của đồ vật quen thuộc. | TK |
| Phân loại | 2–5 | 3–4 | 3–4 tuổi: phân loại theo một dấu hiệu nổi bật. 4–5 tuổi: theo 1–2 dấu hiệu. Đổi từ "3" sang "3–4". | CT~ |
| Tìm hình khác nhóm | 3–5 | 4–5 | Phân loại ngược: tìm vật không cùng nhóm. 4–5 tuổi: theo 1–2 dấu hiệu. 5–6 tuổi: theo 2–3 dấu hiệu. Đổi từ "4" sang "4–5". | CT~ |
| To hay nhỏ | 2–5 | 2–3 | Nhà trẻ 24–36 tháng: lấy đúng đồ chơi to/nhỏ theo yêu cầu. 3–4 tuổi: so sánh 2 đối tượng về kích thước. Thu hẹp từ "2–4". | CT |
| Đồ dùng đi đôi | 2–5 | 2–3 | Nhận biết công dụng của đồ dùng quen thuộc trong gia đình. | CT~ |
| Xếp thứ tự | 3–5 | 4–5 | Trình tự hoạt động và thời gian. 5–6 tuổi: nhận biết các buổi sáng, trưa, chiều, tối. | CT~ |
| Thời tiết và quần áo | 3–5 | 3–4 | Mẫu giáo: một số hiện tượng thời tiết và trang phục phù hợp. | CT~ |
| Ở đâu nhỉ? | 2–5 | 3–4 | 3–4 tuổi: nhận biết phía trên – dưới, trước – sau của bản thân. | CT |
| Chìm hay nổi? | 3–5 | 4–5 | Khám phá khoa học qua thí nghiệm đơn giản. Đòi hỏi suy đoán trước khi xem kết quả. | TK |
| Ai làm nghề này? | 3–5 | 3–4 | 3–4 tuổi: tên gọi, sản phẩm và ích lợi của một số nghề phổ biến. Thu hẹp từ "3–5". | CT |
| Ú òa, ai trốn đấy? | 2–3 | 2 | Nhớ bạn vừa trốn ở đâu và tìm lại. Bé 2 tuổi: hai bụi cây. Bé 3 tuổi: nhiều bụi cây hơn và có bạn khác cùng trốn. | TK |
| Đổi luật rồi! | 4–5 | 4–5 | Đang xếp theo màu thì đổi sang xếp theo hình: bỏ luật cũ để theo luật mới. Hướng dẫn của Harvard xếp trò đổi luật ở nhóm 3–5 tuổi. | TK |

### 🗣️ Ngôn ngữ

| Trò | Chơi được | Hợp nhất | Lý do và chỉ tiêu tham chiếu | Mức |
|---|---|---|---|---|
| Tiếng kêu con vật | 2–4 | 2 | Nhà trẻ: nghe và nhận biết tiếng kêu của một số con vật quen thuộc. | CT |
| Dùng để làm gì? | 3–5 | 4–5 | Câu đố bằng lời nói, cần hiểu câu dài và suy luận công dụng. | TK |
| Truyện kể | 2–5 | 3–4 | Mẫu giáo bé: nghe hiểu nội dung truyện ngắn đơn giản. Bé 2 tuổi vẫn nghe được. Thu hẹp từ "2–5". | CT~ |
| Bảng chữ cái | 3–5 | 4–5 | 3–4 tuổi: nhận dạng một số chữ cái. 4–5 tuổi: nhận dạng các chữ cái. | CT |
| Tìm chữ cái | 3–5 | 4–5 | Như trên. Cần nhận ra chữ cái giữa nhiều lựa chọn. | CT |
| Tủ đồ của bé | 2–5 | 3–4 | Gọi tên quần áo và đồ dùng cá nhân. Thao tác kéo thả. Thu hẹp từ "3–5". | CT~ |
| Thẻ từ vựng | 2–5 | 2–3 | Nghe và gọi tên đồ vật, con vật quen thuộc. Chỉ cần chạm. Thu hẹp từ "2–4". | CT~ |
| Nghe và chọn hình | 3–5 | 3–4 | Nghe từ rồi chọn đúng hình trong nhiều lựa chọn. Thu hẹp từ "3–5". | CT~ |
| Đưa giúp Gấu | 2–3 | 2–3 | Nhà trẻ 24–36 tháng: thực hiện yêu cầu gồm 2–3 hành động bằng lời. Câu dài dần theo chặng. | CT~ |
| Nhớ hộ Gấu | 3–5 | 4–5 | Nghe Gấu kể đồ cần mang (1 đến 4 món), giữ trong đầu rồi tìm trong khay. | TK |
| Nghe vần | 4–5 | 4–5 | Chuẩn bị học đọc: nghe hai tiếng có vần giống nhau. Mọi từ đều được đọc to, bé không cần biết chữ. | TK |
| Ghép âm | 4–5 | 5 | Ghép âm tiếng Anh (c-a-t). Cần biết chữ cái trước. Thu hẹp từ "4–5". | TK |

### 🎒 Sẵn sàng vào lớp 1

| Trò | Chơi được | Hợp nhất | Lý do và chỉ tiêu tham chiếu | Mức |
|---|---|---|---|---|
| Chữ cái tiếng Việt | 4–5 | 5 | 4–5 tuổi: nhận dạng các chữ cái. 5–6 tuổi: tập tô, tập đồ nét chữ. Trò đi theo lộ trình lớp 1. | CT / L1 |
| Dấu thanh | 4–5 | 5 | Đọc dấu thanh là nội dung của lớp 1. | L1 |
| Đếm đến 20 | 4–5 | 5 | Chương trình mầm non chỉ đến phạm vi 10. Phạm vi 20 là nội dung lớp 1. | L1 |
| 12 tuần vào lớp 1 (các phần trong bài) | 4–5 | 5 | Nhận dạng chữ cái, đồ nét và đếm đến 10 có trong chương trình mầm non. Ghép tiếng, đọc câu, vần và số đến 20 là nội dung lớp 1, nên app chỉ gọi là "làm quen" và bố mẹ luôn nghỉ được. | CT / L1 |

### ✋ Vận động

| Trò | Chơi được | Hợp nhất | Lý do và chỉ tiêu tham chiếu | Mức |
|---|---|---|---|---|
| Tô nét chữ số | 3–5 | 4–5 | 5–6 tuổi: vẽ hình và sao chép chữ cái, chữ số. Cần kiểm soát ngón tay. | CT |
| Nối điểm | 3–5 | 4–5 | Cần biết thứ tự số và kiểm soát nét. | CT~ |
| Chạm vỡ bong bóng | 2–3 | 2 | Nhà trẻ 24–36 tháng: phối hợp tay và mắt, nhận biết màu đỏ, vàng, xanh. Đếm to theo từng lần chạm để bé làm quen với số. | CT~ |
| Tưới hoa cho nở | 2–3 | 2 | Chạm lặp lại và thấy kết quả lớn dần (nguyên nhân – kết quả). Không có câu sai. | TK |
| Lăn bóng cho bạn | 2–3 | 2–3 | Nhà trẻ: lăn, bắt bóng với người khác. Trên màn hình là động tác đẩy ngón tay có hướng. | CT~ |
| Gấu bảo bé làm | 2–5 | 2–3 | Vận động toàn thân theo lời nói, dành cho bé chưa thao tác màn hình tinh. | CT~ |
| Đèn xanh, đèn đỏ | 3–5 | 3–4 | Đèn xanh thì chạm để đi, đèn đỏ thì dừng tay lại. Tập kìm lại một việc đang làm và làm quen tín hiệu đèn. | CT~ |

### ❤️ Cảm xúc và ứng xử

| Trò | Chơi được | Hợp nhất | Lý do và chỉ tiêu tham chiếu | Mức |
|---|---|---|---|---|
| Cảm xúc của bé | 2–5 | 3–4 | 3–4 tuổi: nhận biết vui, buồn, sợ hãi, tức giận qua nét mặt, cử chỉ, giọng nói. | CT |
| Bé ngoan, bé an toàn | 3–5 | 3–4 | 3–4 tuổi: nhận ra và tránh một số vật dụng nguy hiểm (bàn là, bếp đang đun, phích nước nóng…) khi được nhắc. | CT |
| Bé sẽ làm gì? | 3–5 | 4–5 | Chọn cách ứng xử trong một tình huống. Cần hiểu câu chuyện ngắn và hậu quả. Thu hẹp từ "3–5". | CT~ |
| Thói quen của bé | 2–5 | 2–3 | Nhà trẻ: tập một số việc tự phục vụ như rửa tay, đánh răng. Thu hẹp từ "2–4". | CT~ |
| Chia đều cho bạn | 3–5 | 4–5 | Chia cho công bằng, đồng thời tách một nhóm thành các phần bằng nhau. | CT~ |
| Giúp bạn bình tĩnh | 3–5 | 4–5 | Khi bạn giận hoặc buồn: hít thở, đếm đến năm, ôm bạn. Tiếp theo trò Cảm xúc của bé, từ gọi tên cảm xúc sang biết làm gì. | CT~ |

### 🎨 Sáng tạo và chơi giả vờ

| Trò | Chơi được | Hợp nhất | Lý do và chỉ tiêu tham chiếu | Mức |
|---|---|---|---|---|
| Đàn cầu vồng | 2–5 | 2–3 | Chơi tự do với âm thanh. Hợp nhất với bé nhỏ, bé lớn vẫn chơi được. Thu hẹp từ "2–5". | TK |
| Vẽ phép thuật | 2–5 | 3–4 | 3–4 tuổi: vẽ được hình tròn theo mẫu. Bé 2 tuổi chủ yếu di ngón tay. Thu hẹp từ "2–5". | CT~ |
| Bếp của bé | 2–5 | 3–4 | Chơi đóng vai, bắt đầu rõ ở mẫu giáo bé. Thu hẹp từ "2–4". | CT~ |
| Hát cùng bé | 2–5 | 2–3 | Nghe và hát theo bài hát ngắn. Thu hẹp từ "2–5". | TK |
| Gõ theo Gấu | 3–5 | 4–5 | Nghe một mẫu tiếng gõ ngắn rồi gõ lại đúng thứ tự (2 đến 4 tiếng). | CT~ |
| Tô nửa còn lại | 4–5 | 5 | Nhìn nửa bên trái, tô nửa bên phải cho đối xứng. | TK |

### 🗺️ Thế giới của bé (bản đồ các địa điểm)

Các bài này trước đây chưa có `bestAge`. Ở nhóm tuổi nhỏ, phần "tìm" chỉ hỏi những từ dễ và ít câu hơn.

| Bài | Chơi được | Hợp nhất | Lý do và chỉ tiêu tham chiếu | Mức |
|---|---|---|---|---|
| Cơ thể của bé | 2–5 | 2–3 | Nhà trẻ: nói tên một số bộ phận cơ thể. | CT |
| Đồ vật trong nhà | 2–5 | 2–3 | Nhà trẻ: tên, đặc điểm nổi bật của đồ dùng quen thuộc. | CT~ |
| Một ngày ở nhà | 2–5 | 3–4 | Đóng vai theo trình tự sinh hoạt trong ngày. | CT~ |
| Đi siêu thị | 2–5 | 3–4 | Gọi tên thực phẩm, đồ chơi. Chủ đề quen thuộc ở mẫu giáo bé. | CT~ |
| Trường mầm non | 2–5 | 3–4 | Chủ đề "trường mầm non" ở đầu năm học mẫu giáo. | CT~ |
| Một ngày ở trường | 2–5 | 3–4 | Đóng vai theo trình tự sinh hoạt ở lớp. | CT~ |
| Công viên | 2–5 | 3–4 | Gọi tên cây, hoa, côn trùng, đồ chơi ngoài trời. | CT~ |
| Một ngày ở công viên | 2–5 | 3–4 | Đóng vai, chọn hoạt động. | CT~ |
| Phòng khám | 2–5 | 3–4 | Nghề bác sĩ (3–4 tuổi: nghề phổ biến) và đồ dùng y tế. | CT |
| Đi khám bác sĩ | 2–5 | 3–4 | Đóng vai đi khám bệnh. | CT~ |
| Đi siêu thị cùng mẹ | 3–5 | 4–5 | Nhiều bước: chọn hàng, nói chuyện với người thu ngân, trả bằng đồng xu. | TK |

## Việc còn mở

- Các dòng **TK** chưa có chỉ tiêu tham chiếu rõ ràng. Nên nhờ một giáo viên mầm non xem lại.
- Nhờ một giáo viên lớp 1 hoặc mầm non xem nhịp độ của lộ trình 12 tuần (`src/games/path/plan.ts`) và nghe lại các câu đánh vần.
- Ngành giáo dục yêu cầu trường mầm non không dạy trước chương trình lớp 1. Lộ trình này dành cho gia đình; khi tặng mã cho trường mầm non cần nói rõ điều đó.
- Bản đồ "Thế giới của bé" chưa hiện ⭐ theo `bestAge`. Hiện dữ liệu này mới dùng cho tài liệu và test.
- Khi chương trình mầm non mới được ban hành chính thức, cần đối chiếu lại toàn bộ bảng.
