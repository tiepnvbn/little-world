# Tài nguyên (asset) cần bổ sung

Bản MVP chỉ dùng tài nguyên hợp pháp, không cần file ngoài:

| Hiện tại (placeholder) | Ở đâu | Cần thay bằng |
|---|---|---|
| Giọng đọc: file mp3 tạo sẵn bằng VieNeu-TTS (Apache 2.0), giọng nữ “Ngọc Huyền” và nam “Thiện Minh” | `public/voice/`, `scripts/voice/` | Có thể giữ. Nếu muốn giọng người thật, ghi âm đè lên đúng tên file trong `public/voice/<giọng>/` |
| Tiếng kêu con vật = TTS đọc từ tượng thanh (“gâu gâu”, “meo meo”…) | `src/games/animal-sounds/data.ts` | 12 file tiếng kêu thật (chó, mèo, bò, vịt, lợn, gà trống, gà con, ếch, cừu, ngựa, ong, sư tử). Đặt vào `public/sounds/animals/<id>.mp3` và điền trường `clip` — code đã hỗ trợ sẵn |
| Hiệu ứng âm thanh tổng hợp bằng Web Audio (tap, pop, đúng, sai, hoan hô) | `src/game-engine/audio.ts` | Có thể giữ nguyên, hoặc thay bằng bộ SFX nhẹ nhàng có giấy phép CC0 |
| Hình con vật, đồ vật, thẻ game = emoji của hệ điều hành | các file `data.ts` / `registry.ts` | Bộ minh hoạ vẽ tay cùng phong cách (SVG/WebP): 12 con vật, ~14 đồ vật theo màu, 10 đồ vật để đếm, 5 ảnh bìa game |
| Linh vật Gấu Nhỏ, giỏ, bóng bay, hình khối, tranh tô màu = SVG tự vẽ | `src/components/kids-ui/Mascot.tsx`, các game | Có thể giữ; nếu thuê hoạ sĩ, nên làm thêm biểu cảm/animation cho linh vật |
| Icon ứng dụng tạo từ linh vật | `public/icons/*` (`npm run icons`) | Icon chính thức khi chốt thương hiệu |

Gợi ý nguồn: tự ghi âm, thuê lồng tiếng, hoặc thư viện CC0 (ví dụ freesound.org lọc giấy phép CC0). Luôn lưu lại giấy phép của từng file trong `docs/` khi thêm.
