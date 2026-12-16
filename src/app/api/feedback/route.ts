import { cleanFeedback } from "@/services/feedback/feedback";
import { createIssue, githubConfig } from "@/services/feedback/github";

/**
 * POST /api/feedback — a parent's bug report or idea, from the form in the
 * parent settings. Stored as an issue in the repository named by
 * FEEDBACK_GITHUB_REPO (see services/feedback/github.ts).
 *
 * Light abuse guards: same-origin only, a hidden "website" field bots fill
 * in, and a small per-address limit (per server instance).
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const recent = new Map<string, number[]>();

function limited(ip: string, now: number): boolean {
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return Response.json({ error: "origin" }, { status: 403 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  // Bots fill every field; the form never sends this one.
  if (raw && typeof raw === "object" && (raw as Record<string, unknown>).website) {
    return Response.json({ ok: true });
  }
  const clean = cleanFeedback(raw);
  if (!clean.ok) return Response.json({ error: clean.error }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip, Date.now())) return Response.json({ error: "slow_down" }, { status: 429 });

  const cfg = githubConfig();
  if (!cfg) {
    // Not set up yet: the device keeps the note and tries again later.
    console.warn("feedback: FEEDBACK_GITHUB_REPO / FEEDBACK_GITHUB_TOKEN not set");
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  try {
    const number = await createIssue(cfg, clean.value);
    return Response.json({ ok: true, number });
  } catch (e) {
    console.error("feedback: could not store", e);
    return Response.json({ error: "upstream" }, { status: 502 });
  }
}
