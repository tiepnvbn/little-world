# Việc cần làm sau (Backlog)

Ghi lại từ đợt thêm tiếng Anh / song ngữ (tháng 12/2026). Việc đã xong xem README.

## Tiếng Anh và song ngữ

- [ ] **Nghe duyệt âm chữ cái (phonics).** Âm /b/, /k/, /m/... trong bài "Bảng chữ cái" do máy đọc từ phiên âm
      (`SOUNDS` trong `scripts/voice/generate_en.py`). Cần bố mẹ / giáo viên nghe lại cả 26 chữ, chữ nào chưa chuẩn thì
      sửa phiên âm hoặc ghi âm người thật đè lên đúng file (`public/voice/en-*/`).
- [ ] **Chọn giọng tiếng Anh cuối cùng.** Đang dùng `af_heart` (nữ) và `am_michael` (nam). Đổi trong `src/voice/voices-en.json`.
- [x] **Tên bé trong lời chào tiếng Anh.** Chế độ English chỉ chào "Hello!" (hoặc dùng ghi âm tên của bố mẹ),
      vì các tên có sẵn là bản ghi tiếng Việt. Có thể thêm câu "Hi Chip!" cho các tên đọc được bằng giọng Anh.
- [x] **Chữ trên nút công cụ của trò Vẽ** (aria-label "Bút vẽ", "Cục tẩy"...) vẫn tiếng Việt ở chế độ English.
- [x] **Hiện từ tiếng Anh dưới hình** ở chế độ Song ngữ (ví dụ "dog" dưới 🐶) cho bé lớn đã nhận mặt chữ.
- [x] **Chế độ Việt cũng tải sẵn toàn bộ giọng Anh** để chơi offline (~10 MB mỗi giọng). Nếu máy yếu, chỉ tải các câu
      của bài học chữ cái khi ở chế độ Tiếng Việt.
- [ ] **Từ vựng theo chủ đề, chạm để nghe** (đã có "Cơ thể của bé", "Đồ vật trong nhà", "Đi siêu thị"): khu vui chơi.
      Thêm danh sách từ vào `src/games/vocab/words.ts`, dựng cảnh 3D (xem `home/rooms.ts`, `market/market.ts`), dùng lại `SceneLesson`.
- [x] **Trò "Where is the nose?"** cho cơ thể: nghe từ, chạm đúng bộ phận trên hình 3D (đã làm thành "Trò chơi tìm" cho cả Nhà và Siêu thị).
- [x] **Thêm bài học tiếng Anh:** Thẻ từ vựng (6 chủ đề: con vật, đồ ăn, màu sắc, số đếm, cơ thể, đồ vật), Nghe và chọn hình,
      Ghép âm (c-a-t → cat), chữ thường trong Tìm chữ cái (bé 4–5 tuổi).
- [x] **Thêm từ vựng / chủ đề:** quần áo, xe cộ, thời tiết, gia đình.
- [ ] **Câu tiếng Anh ngắn** ("I see a dog").
- [ ] **Trò theo lứa tuổi, đợt 2:** hôm qua và ngày mai, chờ đến lượt, kể chuyện theo tranh, đo bằng gang tay,
      nhớ tên và số điện thoại bố mẹ, thêm thử thách chơi cùng bố mẹ.
- [ ] **Nghe duyệt âm ghép** trong bài Ghép âm (âm /b/, /k/... do máy đọc từ phiên âm, `SOUNDS` trong `generate_en.py`).
- [ ] **Giọng Anh-Anh** (`bf_*`, `bm_*`) như một lựa chọn thêm cho bố mẹ.

## Bài hát và video

- [x] **Hát cùng bé (bản đầu):** 5 bài dân gian (Twinkle Twinkle, ABC Song, Mary Had a Little Lamb,
      Row Row Row Your Boat, Old MacDonald) phát giai điệu bằng tiếng đàn tổng hợp, chữ sáng lên theo nhịp để bố mẹ và bé hát theo.
- [ ] **Giọng hát thật** cho các bài trên: máy đọc (TTS) chưa hát được, cần người thu âm (bố mẹ, giáo viên)
      hoặc thuê ca sĩ thu bài public domain; file đặt vào `public/songs/<id>.mp3` và đồng bộ chữ theo thời gian.
- [ ] Thêm bài: Baa Baa Black Sheep, Humpty Dumpty, London Bridge, Head Shoulders Knees and Toes (kiểm tra bản quyền từng bài).
- [ ] **Video:** cần quyết định nơi lưu (Vercel giới hạn dung lượng; có thể dùng Supabase Storage / Cloudflare R2),
      cách tải để xem offline (service worker chỉ nên tải video bé đã chọn), và không nhúng YouTube
      (có quảng cáo và link ra ngoài, trái với nguyên tắc của app).
- [ ] Thêm loại thẻ "Bài hát" / "Video" trên trang chủ (registry đã có `kind`, có thể thêm `"song" | "video"`).

## Việc còn lại từ trước

Đăng nhập phụ huynh (Supabase Auth), gia đình và mời bố/mẹ, nhiều hồ sơ trẻ, Parent Dashboard, giới hạn thời gian
chơi / nhắc nghỉ, đồng bộ dữ liệu (xem README).
