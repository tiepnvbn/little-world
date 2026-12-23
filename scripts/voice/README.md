# Giọng đọc (VieNeu-TTS cho tiếng Việt, Kokoro cho tiếng Anh)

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
   pip install vieneu soundfile "tokenizers<1"
   npm run voice:generate                  # chỉ tạo câu còn thiếu, xoá file thừa
   python scripts/voice/generate.py --voice male --force   # tạo lại toàn bộ giọng nam
   ```

   `--list cau.txt` thu lại đúng các câu trong file (mỗi dòng một câu), dù đã có. Nghe thấy tiếng nào đọc sai
   thì ghi cách đọc đúng vào `READ_AS` trong `generate.py`: máy tự đọc "on", "in", "pin" theo tiếng Anh, và đổi chữ "o" đứng riêng thành "ô" trước khi tra bảng (nên có `spoken()`).

   Câu thu lại giữ nguyên tên file, mà điện thoại lưu file giọng mãi mãi. Vì vậy ghi các file đó vào
   `scripts/voice/retaken.json` (thêm vào danh sách và đổi `take`) để mỗi máy bỏ bản cũ một lần khi app cập nhật.

   Lần đầu sẽ tải mô hình (~1 GB) từ Hugging Face. Trên CPU mất khoảng 3–5 giây mỗi câu.
4. `npm test` báo lỗi nếu còn câu nào chưa có file cho cả hai giọng.

## Đổi giọng

Sửa `src/voice/voices.json` (`speaker` là tên giọng có sẵn của VieNeu, xem `Vieneu().list_preset_voices()`),
đổi luôn `dir` để app và service worker tải lại, rồi chạy `npm run voice:generate`.
Có thể thay bằng giọng người thật: ghi âm đè lên đúng tên file.

File âm thanh do VieNeu-TTS tạo có gắn watermark âm thanh không nghe thấy (mặc định của thư viện) để nhận biết giọng nhân tạo.

## Giọng tiếng Anh (Kokoro)

Câu tiếng Anh (chế độ English, Song ngữ và các bài học tiếng Anh) do [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)
đọc, chạy qua [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (cả hai đều giấy phép Apache 2.0 / MIT, chạy trên CPU).

- Giọng nữ: `af_heart` → `public/voice/en-heart/`
- Giọng nam: `am_michael` → `public/voice/en-michael/`
- Câu nói nằm trong `src/voice/phrases-en.ts` (đối tượng `E`, liệt kê bởi `allEnglishPhrases()`);
  `src/voice/speech.ts` (`talk(mode)`) chọn câu Việt, câu Anh hay cả hai theo chế độ ngôn ngữ.
- Chữ cái viết là `{name:A}` (tên chữ "ây") và `{sound:A}` (âm /æ/). Script đổi chúng thành phiên âm chính xác,
  vì máy đọc chữ "A" đứng một mình thành mạo từ "ơ". Âm của từng chữ nằm trong `SOUNDS` ở `generate_en.py`.

- Từ đứng một mình hay bị đọc sai phụ âm ("Fish!" thành "vish", "Cap!" thành "cab"), vì Kokoro chọn kiểu đọc theo độ dài câu.
  `takes-en.json` ghi cách đọc riêng cho từng câu như vậy: `style` là kiểu đọc của câu dài chừng ấy âm, `speed` là tốc độ.
  Nghe thấy từ nào sai thì thử `style` 24, 40, 60, 100 rồi thu lại bằng `--list cau.txt`.
- Từ bị chỉ sai cách đọc ("scissors", "close the window") thì sửa phiên âm trong `SAY_AS` ở `generate_en.py`.
- Câu thu lại cũng phải ghi vào `retaken.json`, như giọng tiếng Việt.

```bash
pip install kokoro-onnx soundfile
npm run voice:phrases
npm run voice:generate:en                 # chỉ tạo câu còn thiếu (~1 giây mỗi câu trên CPU)
python scripts/voice/generate_en.py --voice male --force   # tạo lại toàn bộ giọng nam
python scripts/voice/generate_en.py --only "{sound:" --force   # làm lại các câu có âm chữ cái
```

Lần đầu script tải mô hình (~340 MB) về `~/.cache/little-world/kokoro`. Đổi giọng: sửa `src/voice/voices-en.json`
(danh sách giọng: `af_*`, `am_*` là giọng Mỹ, `bf_*`, `bm_*` là giọng Anh), đổi `dir`, rồi chạy lại lệnh trên.
