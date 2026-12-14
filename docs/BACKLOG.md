# Việc cần làm sau (Backlog)

Ghi lại từ đợt thêm tiếng Anh / song ngữ (tháng 12/2026). Việc đã xong xem README.

## Tiếng Anh và song ngữ

- [ ] **Nghe duyệt âm chữ cái (phonics).** Âm /b/, /k/, /m/... trong bài "Bảng chữ cái" do máy đọc từ phiên âm
      (`SOUNDS` trong `scripts/voice/generate_en.py`). Cần bố mẹ / giáo viên nghe lại cả 26 chữ, chữ nào chưa chuẩn thì
      sửa phiên âm hoặc ghi âm người thật đè lên đúng file (`public/voice/en-*/`).
- [ ] **Chọn giọng tiếng Anh cuối cùng.** Đang dùng `af_heart` (nữ) và `am_michael` (nam). Đổi trong `src/voice/voices-en.json`.
- [ ] **Tên bé trong lời chào tiếng Anh.** Chế độ English chỉ chào "Hello!" (hoặc dùng ghi âm tên của bố mẹ),
      vì các tên có sẵn là bản ghi tiếng Việt. Có thể thêm câu "Hi Chip!" cho các tên đọc được bằng giọng Anh.
- [ ] **Chữ trên nút công cụ của trò Vẽ** (aria-label "Bút vẽ", "Cục tẩy"...) vẫn tiếng Việt ở chế độ English.
- [ ] **Hiện từ tiếng Anh dưới hình** ở chế độ Song ngữ (ví dụ "dog" dưới 🐶) cho bé lớn đã nhận mặt chữ.
- [ ] **Chế độ Việt cũng tải sẵn toàn bộ giọng Anh** để chơi offline (~10 MB mỗi giọng). Nếu máy yếu, chỉ tải các câu
      của bài học chữ cái khi ở chế độ Tiếng Việt.
- [ ] **Từ vựng theo chủ đề, chạm để nghe** (đã có "Cơ thể của bé", "Đồ vật trong nhà", "Đi siêu thị"): khu vui chơi.
      Thêm danh sách từ vào `src/games/vocab/words.ts`, dựng cảnh 3D (xem `home/rooms.ts`, `market/market.ts`), dùng lại `SceneLesson`.
- [x] **Trò "Where is the nose?"** cho cơ thể: nghe từ, chạm đúng bộ phận trên hình 3D (đã làm thành "Trò chơi tìm" cho cả Nhà và Siêu thị).
- [ ] **Thêm bài học tiếng Anh:** từ vựng theo chủ đề (con vật, màu sắc, số đếm),
      chữ thường (a b c), ghép âm đơn giản (c-a-t → cat), trò "nghe từ, chọn hình".
- [ ] **Giọng Anh-Anh** (`bf_*`, `bm_*`) như một lựa chọn thêm cho bố mẹ.

## Bài hát và video

- [ ] **Bài hát thiếu nhi tiếng Anh** (ABC Song, Twinkle Twinkle Little Star, Old MacDonald, Wheels on the Bus...):
      chỉ dùng bài thuộc phạm vi công cộng (public domain), tự thu âm hoặc tự tạo nhạc nền và lời,
      không lấy bản ghi của kênh khác. Màn hình hát theo: chữ to, chữ đang hát sáng lên.
- [ ] **Video:** cần quyết định nơi lưu (Vercel giới hạn dung lượng; có thể dùng Supabase Storage / Cloudflare R2),
      cách tải để xem offline (service worker chỉ nên tải video bé đã chọn), và không nhúng YouTube
      (có quảng cáo và link ra ngoài, trái với nguyên tắc của app).
- [ ] Thêm loại thẻ "Bài hát" / "Video" trên trang chủ (registry đã có `kind`, có thể thêm `"song" | "video"`).

## Việc còn lại từ trước

Đăng nhập phụ huynh (Supabase Auth), gia đình và mời bố/mẹ, nhiều hồ sơ trẻ, Parent Dashboard, giới hạn thời gian
chơi / nhắc nghỉ, đồng bộ dữ liệu (xem README).
