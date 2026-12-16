/**
 * Parents' feedback (bug reports and ideas) about any part of the app.
 *
 * Shared by the parent form (client) and `/api/feedback` (server): the same
 * checks run on both sides. The server turns each note into an issue in a
 * GitHub repository the project owner picks (see `github.ts`), so the owner
 * reads, labels and closes them there. Nothing about the child is sent: no
 * nickname, no child id, no progress.
 */

export type FeedbackKind = "bug" | "idea" | "other";

export const FEEDBACK_KINDS: { id: FeedbackKind; label: string; icon: string }[] = [
  { id: "bug", label: "Báo lỗi", icon: "🐞" },
  { id: "idea", label: "Đề xuất cải tiến", icon: "💡" },
  { id: "other", label: "Ý kiến khác", icon: "💬" },
];

/** Parts of the app that are not a single game. Games are added from the registry. */
export const GENERAL_AREAS = [
  "Cả app nói chung",
  "Trang chủ và bản đồ",
  "Khu bố mẹ và báo cáo",
  "Giọng đọc và âm thanh",
  "Gói đầy đủ và mã kích hoạt",
  "Cài đặt, tải app, chơi không mạng",
] as const;

export const LIMITS = { message: 2000, minMessage: 5, area: 80, contact: 120 } as const;

/** Technical details a parent can choose to attach, so a bug can be reproduced. Never the child's name. */
export interface FeedbackDevice {
  appVersion: string;
  ageGroup?: number;
  language?: string;
  screen?: string;
  userAgent?: string;
}

export interface FeedbackInput {
  /** Made on the device, so a note retried after a lost answer is recognisable. */
  id: string;
  kind: FeedbackKind;
  area: string;
  message: string;
  /** Optional email or phone, only if the parent wants an answer. */
  contact?: string;
  device?: FeedbackDevice;
  /** When the parent wrote it (ISO), which may be earlier than when it reached the server. */
  createdAt: string;
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Checks and trims a note from anywhere (the form or the network). Returns an error code or the clean note. */
export function cleanFeedback(raw: unknown): { ok: true; value: FeedbackInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "invalid" };
  const r = raw as Record<string, unknown>;
  const kind = r.kind;
  if (kind !== "bug" && kind !== "idea" && kind !== "other") return { ok: false, error: "kind" };
  const message = clip(r.message, LIMITS.message);
  if (message.length < LIMITS.minMessage) return { ok: false, error: "message" };
  const id = clip(r.id, 64);
  if (!/^[\w-]{6,64}$/.test(id)) return { ok: false, error: "id" };
  const area = clip(r.area, LIMITS.area) || GENERAL_AREAS[0];
  const contact = clip(r.contact, LIMITS.contact) || undefined;
  const created = typeof r.createdAt === "string" ? Date.parse(r.createdAt) : NaN;
  const createdAt = new Date(Number.isFinite(created) ? created : Date.now()).toISOString();

  let device: FeedbackDevice | undefined;
  if (r.device && typeof r.device === "object") {
    const d = r.device as Record<string, unknown>;
    const age = Number(d.ageGroup);
    device = {
      appVersion: clip(d.appVersion, 40) || "?",
      ageGroup: Number.isInteger(age) && age >= 2 && age <= 5 ? age : undefined,
      language: clip(d.language, 10) || undefined,
      screen: clip(d.screen, 40) || undefined,
      userAgent: clip(d.userAgent, 300) || undefined,
    };
  }
  return { ok: true, value: { id, kind, area, message, contact, device, createdAt } };
}

export function newFeedbackId(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
