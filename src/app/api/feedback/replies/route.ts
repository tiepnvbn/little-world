import { githubConfig, readThread, type NoteThread } from "@/services/feedback/github";

/**
 * POST /api/feedback/replies — { notes: [{ id, number }] } from one device's
 * sent notes. Answers each note's status and the team's replies. The note id
 * (random, made on the device) must match the one in the issue, so a device
 * only ever reads its own notes. POST keeps those ids out of URLs and logs.
 */

const MAX_NOTES = 20;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 30;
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
  const list = (raw as { notes?: unknown })?.notes;
  if (!Array.isArray(list)) return Response.json({ error: "invalid" }, { status: 400 });
  const notes = list
    .slice(0, MAX_NOTES)
    .map((n) => n as { id?: unknown; number?: unknown })
    .filter((n): n is { id: string; number: number } => typeof n.id === "string" && /^[\w-]{6,64}$/.test(n.id) && Number.isInteger(n.number) && (n.number as number) > 0);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip, Date.now())) return Response.json({ error: "slow_down" }, { status: 429 });

  const cfg = githubConfig();
  if (!cfg) return Response.json({ error: "not_configured" }, { status: 503 });

  const threads: Record<string, NoteThread | null> = {};
  const results = await Promise.allSettled(notes.map((n) => readThread(cfg, n.number, n.id)));
  results.forEach((r, i) => {
    // A note GitHub could not answer for now is left out, so the device keeps what it knew.
    if (r.status === "fulfilled") threads[notes[i].id] = r.value;
    else console.error("feedback: could not read", notes[i].number, r.reason);
  });
  return Response.json({ threads });
}
