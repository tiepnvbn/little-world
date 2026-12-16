"use client";

import { useEffect, useMemo, useState } from "react";
import { GAMES } from "@/game-engine/registry";
import { useSettings } from "@/game-engine/settings";
import { useProgress } from "@/game-engine/progress";
import { APP_VERSION } from "@/services/offline/app-update";
import { FEEDBACK_KINDS, GENERAL_AREAS, LIMITS, cleanFeedback, newFeedbackId, type FeedbackKind } from "@/services/feedback/feedback";
import {
  markRepliesSeen,
  refreshReplies,
  sendFeedback,
  unreadReplies,
  useFeedbackOutbox,
  type NoteStatus,
  type SendResult,
  type SentNote,
} from "@/services/feedback/outbox";

const PLACEHOLDER: Record<FeedbackKind, string> = {
  bug: "Bé đang làm gì thì gặp lỗi? Màn hình hiện ra sao? Ví dụ: Ở Đếm số vui, chạm số 5 nhưng Gấu Nhỏ không đọc.",
  idea: "Bố mẹ muốn app có thêm gì, hoặc phần nào nên làm khác đi?",
  other: "Bố mẹ muốn nhắn gì cho Little World?",
};

const STATUS: Record<NoteStatus, { label: string; cls: string }> = {
  open: { label: "Đã nhận", cls: "bg-sky-50 text-sky-700" },
  done: { label: "Đã xử lý", cls: "bg-emerald-50 text-emerald-700" },
  closed: { label: "Đã đóng", cls: "bg-slate-100 text-slate-600" },
};

const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("vi-VN") : "");

/** One sent note with the team's replies under it. */
function NoteCard({ note, fresh }: { note: SentNote; fresh: number }) {
  const kind = FEEDBACK_KINDS.find((k) => k.id === note.kind);
  const replies = note.replies ?? [];
  return (
    <li className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
        <span className="text-slate-700">
          {kind?.icon} {kind?.label}
        </span>
        <span className="font-normal text-slate-500">· {note.area} · {day(note.createdAt ?? note.sentAt)}</span>
        {note.status && <span className={`rounded-full px-2 py-0.5 ${STATUS[note.status].cls}`}>{STATUS[note.status].label}</span>}
        {fresh > 0 && <span className="rounded-full bg-rose-500 px-2 py-0.5 text-white">Trả lời mới</span>}
      </div>
      {note.message ? (
        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">{note.message}</p>
      ) : (
        <p className="mt-2 text-sm italic text-slate-400">Góp ý này gửi từ bản cũ, máy không giữ lại nội dung.</p>
      )}
      {replies.length > 0 && (
        <ul className="mt-3 grid gap-2">
          {replies.map((r, i) => (
            <li
              key={`${r.at}-${i}`}
              className={`rounded-xl border-l-4 bg-white p-3 text-sm ${i >= replies.length - fresh ? "border-rose-400" : "border-sky-400"}`}
            >
              <p className="text-xs font-bold text-sky-700">
                🐻 Little World trả lời · {day(r.at)}
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words text-slate-700">{r.body}</p>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/** For parents (behind the parent gate): send a bug report or an idea about any part of the app, and read earlier ones with their replies. */
export function FeedbackSheet({ onClose }: { onClose(): void }) {
  const s = useSettings();
  const progress = useProgress(s.child.id);
  const { waiting, sent } = useFeedbackOutbox();
  // Open on the list when the team has answered since the parent last looked.
  const [tab, setTab] = useState<"write" | "list">(() => (unreadReplies(sent) > 0 ? "list" : "write"));
  // Which notes had unread replies when the list was opened, so the "new" marks stay while the parent reads.
  const [fresh, setFresh] = useState<Record<string, number>>({});

  useEffect(() => {
    void refreshReplies();
  }, []);

  useEffect(() => {
    if (tab !== "list") return;
    const unread = Object.fromEntries(
      sent.map((n) => [n.id, Math.max(0, (n.replies?.length ?? 0) - (n.seen ?? 0))] as const).filter(([, c]) => c > 0),
    );
    if (Object.keys(unread).length === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- remember what was new before marking it read
    setFresh((f) => ({ ...f, ...unread }));
    markRepliesSeen();
  }, [tab, sent]);
  // Start on the game played last: that is usually what a parent writes about.
  const lastGame = useMemo(() => {
    let best: { title: string; at: string } | null = null;
    for (const g of GAMES) {
      const at = progress[g.id]?.lastPlayedAt;
      if (at && (!best || at > best.at)) best = { title: `${g.icon} ${g.title}`, at };
    }
    return best?.title;
  }, [progress]);

  const [kind, setKind] = useState<FeedbackKind>("bug");
  const [area, setArea] = useState<string>(GENERAL_AREAS[0]);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [withDevice, setWithDevice] = useState(true);
  const [state, setState] = useState<"idle" | "sending" | SendResult>("idle");

  const tooShort = message.trim().length < LIMITS.minMessage;

  const submit = async () => {
    const draft = {
      id: newFeedbackId(),
      kind,
      area,
      message,
      contact,
      createdAt: new Date().toISOString(),
      device: withDevice
        ? {
            appVersion: APP_VERSION,
            ageGroup: s.child.age,
            language: s.language,
            screen: `${window.screen.width}×${window.screen.height} @${window.devicePixelRatio}x, cửa sổ ${window.innerWidth}×${window.innerHeight}`,
            userAgent: navigator.userAgent,
          }
        : undefined,
    };
    const clean = cleanFeedback(draft);
    if (!clean.ok) return;
    setState("sending");
    setState(await sendFeedback(clean.value));
  };

  const reset = () => {
    setMessage("");
    setContact("");
    setState("idle");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center" role="dialog" aria-modal aria-label="Góp ý cho Little World">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 text-left font-sans shadow-2xl sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">✉️ Góp ý cho Little World</h2>
          <button type="button" onClick={onClose} className="min-h-11 rounded-full bg-slate-100 px-4 font-bold text-slate-700">
            Đóng
          </button>
        </div>

        <div className="mb-4 flex gap-2" role="tablist">
          {(
            [
              ["write", "Viết góp ý"],
              ["list", `Góp ý đã gửi${sent.length ? ` (${sent.length})` : ""}`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`relative min-h-11 rounded-full px-4 text-sm font-bold ${tab === id ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"}`}
            >
              {label}
              {id === "list" && unreadReplies(sent) > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-rose-500 text-xs text-white">
                  {unreadReplies(sent)}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === "list" ? (
          <div>
            {waiting.length > 0 && (
              <p className="mb-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-800">⏳ {waiting.length} góp ý đang chờ có mạng để gửi.</p>
            )}
            {sent.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Bố mẹ chưa gửi góp ý nào từ máy này.</p>
            ) : (
              <ul className="grid gap-3">
                {sent.map((n) => (
                  <NoteCard key={n.id} note={n} fresh={fresh[n.id] ?? 0} />
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-slate-400">
              Góp ý và câu trả lời được giữ trên máy này. Xoá toàn bộ dữ liệu cũng xoá danh sách này.
            </p>
          </div>
        ) : state === "sent" || state === "queued" ? (
          <div className="grid gap-3">
            <p
              role="status"
              className={`rounded-2xl p-4 font-semibold ${state === "sent" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}
            >
              {state === "sent"
                ? "✓ Đã gửi. Cảm ơn bố mẹ! Mỗi góp ý đều được đọc để làm app tốt hơn cho bé. Câu trả lời sẽ hiện ở mục Góp ý đã gửi."
                : "Chưa gửi được lúc này (có thể máy đang không có mạng). Góp ý đã lưu trên máy và app sẽ tự gửi lại khi có mạng."}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={reset} className="min-h-11 rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700">
                Viết góp ý khác
              </button>
              <button type="button" onClick={onClose} className="min-h-11 rounded-full bg-slate-800 px-4 text-sm font-bold text-white">
                Xong
              </button>
            </div>
          </div>
        ) : (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!tooShort && state !== "sending") void submit();
            }}
          >
            <fieldset>
              <legend className="mb-2 font-semibold text-slate-700">Bố mẹ muốn gửi</legend>
              <div className="flex flex-wrap gap-2">
                {FEEDBACK_KINDS.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={kind === k.id}
                    onClick={() => setKind(k.id)}
                    className={`min-h-11 rounded-full px-4 py-2 text-sm font-bold ${kind === k.id ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"}`}
                  >
                    {k.icon} {k.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="grid gap-1">
              <span className="font-semibold text-slate-700">Về phần nào của app?</span>
              <select value={area} onChange={(e) => setArea(e.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3">
                {lastGame && (
                  <optgroup label="Bé vừa chơi">
                    <option value={lastGame}>{lastGame}</option>
                  </optgroup>
                )}
                <optgroup label="Chung">
                  {GENERAL_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Trò chơi và bài học">
                  {GAMES.map((g) => (
                    <option key={g.id} value={`${g.icon} ${g.title}`}>
                      {g.icon} {g.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            <label className="grid gap-1">
              <span className="font-semibold text-slate-700">Nội dung</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={LIMITS.message}
                rows={5}
                placeholder={PLACEHOLDER[kind]}
                className="rounded-xl border border-slate-200 p-3"
              />
              <span className="text-right text-xs text-slate-400">
                {message.length}/{LIMITS.message}
              </span>
            </label>

            <label className="grid gap-1">
              <span className="font-semibold text-slate-700">Email hoặc số điện thoại (không bắt buộc)</span>
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={LIMITS.contact}
                placeholder="Để lại nếu bố mẹ muốn được trả lời"
                className="min-h-11 rounded-xl border border-slate-200 px-3"
              />
            </label>

            <label className="flex items-start gap-3 text-sm text-slate-600">
              <input type="checkbox" checked={withDevice} onChange={(e) => setWithDevice(e.target.checked)} className="mt-1 size-5" />
              <span>
                Gửi kèm thông tin kỹ thuật để dễ tìm lỗi: phiên bản app, độ tuổi và ngôn ngữ đang chọn, cỡ màn hình, loại trình duyệt. Không gửi
                tên hay tiến trình của bé.
              </span>
            </label>

            <button
              type="submit"
              disabled={tooShort || state === "sending"}
              className="min-h-12 rounded-full bg-sky-600 px-5 font-bold text-white disabled:opacity-50"
            >
              {state === "sending" ? "Đang gửi…" : "Gửi góp ý"}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
