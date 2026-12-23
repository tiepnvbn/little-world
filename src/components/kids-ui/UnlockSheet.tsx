"use client";

import { useState } from "react";
import { redeemCode, usePremium } from "@/services/premium/premium";
import { playSfx } from "@/game-engine/audio";

/**
 * For parents (behind the parent gate): what the world pack is, and where to
 * type an activation code. Payments come later; until then codes are given
 * to kindergartens, teachers and families.
 */
export function UnlockSheet({ onClose }: { onClose(): void }) {
  const premium = usePremium();
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "checking" | "wrong" | "ok">("idle");

  const submit = async () => {
    setState("checking");
    const ok = await redeemCode(code);
    setState(ok ? "ok" : "wrong");
    if (ok) playSfx("tada");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center" role="dialog" aria-modal aria-label="Gói đầy đủ">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 text-left font-sans shadow-2xl sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">🗺️ Gói đầy đủ</h2>
          <button type="button" onClick={onClose} className="min-h-11 rounded-full bg-slate-100 px-4 font-bold text-slate-700">
            Đóng
          </button>
        </div>

        {(premium?.unlocked && premium.via !== "trial") || state === "ok" ? (
          <p className="rounded-2xl bg-emerald-50 p-4 font-semibold text-emerald-700">✓ Đã mở khóa trên máy này. Bé chơi được toàn bộ lộ trình.</p>
        ) : (
          <>
            {premium?.via === "trial" && (
              <p className="mb-3 rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">
                🎁 Bé đang dùng thử miễn phí toàn bộ lộ trình, còn {premium.trialDaysLeft} ngày. Hết hạn, các phần trong gói sẽ khoá lại;
                mọi tiến trình và báo cáo vẫn được giữ.
              </p>
            )}
            <div className="mb-3 rounded-2xl bg-sky-50 p-4 text-slate-700">
              <h3 className="font-bold">🎒 12 tuần chuẩn bị vào lớp 1</h3>
              <ul className="mt-2 grid gap-1 text-sm">
                <li>• 72 bài, mỗi ngày một bài 10 đến 15 phút: làm quen chữ và vần, ghép tiếng, tập viết, toán, đọc truyện ngắn.</li>
                <li>• Bé nghỉ vài ngày cũng không lỡ bài. Chỗ nào bé hay nhầm, app tự ôn lại.</li>
                <li>• Bố mẹ thấy con tiến bộ: kết quả cuối mỗi tuần, và so sánh trước khi học, giữa chừng, sau 12 tuần.</li>
                <li>• Mỗi tuần một việc nhỏ làm cùng con, không cần màn hình.</li>
              </ul>
            </div>
            <ul className="mb-4 grid gap-1 text-sm text-slate-600">
              <li>
                • Trong gói còn có: các trò Sẵn sàng vào lớp 1, Truyện kể, Bếp của bé và mọi nơi trên bản đồ (Siêu thị, Trường, Công viên, Phòng khám).
              </li>
              <li>• Miễn phí mãi mãi: Góc kỹ năng, Thói quen của bé, Góc sáng tạo, Nhà của bé, Cơ thể của bé và báo cáo &quot;Bé đã biết gì&quot;.</li>
              <li>• Giá dự kiến khoảng 199.000đ/năm. Không quảng cáo, không bán dữ liệu.</li>
              <li>• Hiện đang mở sớm bằng mã kích hoạt, tặng cho trường mầm non, giáo viên và gia đình.</li>
            </ul>
            <label htmlFor="unlock-code" className="mb-1 block font-semibold text-slate-700">
              Mã kích hoạt
            </label>
            <div className="flex gap-2">
              <input
                id="unlock-code"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (state === "wrong") setState("idle");
                }}
                placeholder="LW-XXXX-XXXX"
                autoCapitalize="characters"
                autoComplete="off"
                className="min-h-12 min-w-0 flex-1 rounded-xl border-2 border-slate-200 px-3 text-lg tracking-wider uppercase"
              />
              <button
                type="button"
                disabled={state === "checking" || code.trim().length < 8}
                onClick={() => void submit()}
                className="min-h-12 rounded-full bg-amber-400 px-5 font-bold text-slate-800 disabled:opacity-50"
              >
                Kích hoạt
              </button>
            </div>
            {state === "wrong" && <p className="mt-2 text-sm font-semibold text-rose-600">Mã chưa đúng. Bố mẹ kiểm tra lại giúp nhé.</p>}
          </>
        )}
      </div>
    </div>
  );
}
