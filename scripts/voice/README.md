# Giọng đọc (VieNeu-TTS)

Mọi câu Gấu Nhỏ nói đều là file mp3 tạo sẵn bằng [VieNeu-TTS](https://github.com/pnnbao97/VieNeu-TTS)
(mã nguồn và mô hình v3 Turbo: giấy phép Apache 2.0). App chỉ phát file, nên giọng giống nhau trên mọi máy và chạy được offline.

- Giọng nữ: `Ngọc Huyền` → `public/voice/ngoc-huyen/`
- Giọng nam: `Thiện Minh` → `public/voice/thien-minh/`
- Mỗi câu một file `<id>.mp3` (mono, 24 kHz, 40 kbps, đã cắt khoảng lặng, chuẩn hoá âm lượng, đọc chậm 8%).
  `id` là mã băm FNV-1a của câu (`clipId` trong `src/voice/phrases-core.ts`).

## Lời chào theo tên bé

`src/voice/names.ts` có danh sách tên gọi phổ biến (Chip, Bin, Bống, Na, Mít...). Mỗi tên có sẵn một câu
"Chào <tên>! Hôm nay mình chơi gì nào?" cho cả hai giọng. App chỉ tải câu của đúng tên bé, không tải hết.
Tên ngoài danh sách: bố mẹ ghi âm tên bé trong phần cài đặt (lưu trong IndexedDB trên máy), app ghép
"Chào" + ghi âm + "Hôm nay mình chơi gì nào?". Không có ghi âm thì đọc "Chào bé!".
Thêm tên: sửa `NICKNAMES`, rồi chạy hai lệnh ở dưới.

## Thêm hoặc sửa câu

1. Mọi câu nói nằm trong `src/voice/phrases.ts` (đối tượng `P`). Game chỉ được gọi `speak(P.xxx(...))`,
   và `allPhrases()` liệt kê đủ mọi tổ hợp (ví dụ mọi phép cộng, mọi màu).
2. `npm run voice:phrases` để cập nhật `src/voice/phrases.generated.json`.
3. Tạo file âm thanh cho câu mới (cần Python 3.10+ và ffmpeg):

   ```bash
   pip install vieneu soundfile
   npm run voice:generate                  # chỉ tạo câu còn thiếu, xoá file thừa
   python scripts/voice/generate.py --voice male --force   # tạo lại toàn bộ giọng nam
   ```

   Lần đầu sẽ tải mô hình (~1 GB) từ Hugging Face. Trên CPU mất khoảng 3–5 giây mỗi câu.
4. `npm test` báo lỗi nếu còn câu nào chưa có file cho cả hai giọng.

## Đổi giọng

Sửa `src/voice/voices.json` (`speaker` là tên giọng có sẵn của VieNeu, xem `Vieneu().list_preset_voices()`),
đổi luôn `dir` để app và service worker tải lại, rồi chạy `npm run voice:generate`.
Có thể thay bằng giọng người thật: ghi âm đè lên đúng tên file.

File âm thanh do VieNeu-TTS tạo có gắn watermark âm thanh không nghe thấy (mặc định của thư viện) để nhận biết giọng nhân tạo.
