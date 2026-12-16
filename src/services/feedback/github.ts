import { FEEDBACK_KINDS, type FeedbackInput } from "./feedback";

/**
 * Server side: each parent note becomes an issue in a GitHub repository.
 *
 * Set on Vercel (Project → Settings → Environment Variables):
 * - `FEEDBACK_GITHUB_REPO`  e.g. `tiepnvbn/little-world-feedback` (keep it private: parents write freely)
 * - `FEEDBACK_GITHUB_TOKEN` a fine-grained token for that one repository with "Issues: Read and write"
 *
 * The owner then reads the notes in that repository's Issues tab (and gets
 * GitHub's email or app notifications), labelled `góp ý` plus `lỗi`/`đề xuất`.
 */

export const LABELS: Record<FeedbackInput["kind"], string> = { bug: "lỗi", idea: "đề xuất", other: "khác" };
export const BASE_LABEL = "góp ý";

export function issueFor(f: FeedbackInput): { title: string; body: string; labels: string[] } {
  const kind = FEEDBACK_KINDS.find((k) => k.id === f.kind)!;
  const firstLine = f.message.split(/\r?\n/)[0].replace(/\s+/g, " ").trim();
  const short = firstLine.length > 70 ? `${firstLine.slice(0, 69)}…` : firstLine;
  const title = `[${kind.label}] ${f.area}: ${short}`;

  // Quote the parent's text so nothing in it can be read as markup that pings people or hides content.
  const quoted = f.message
    .split(/\r?\n/)
    .map((l) => `> ${l.replace(/@/g, "@​")}`)
    .join("\n");
  const rows = [
    ["Loại", `${kind.icon} ${kind.label}`],
    ["Phần của app", f.area],
    ["Gửi lúc", f.createdAt],
    ["Liên hệ", f.contact ? f.contact.replace(/@/g, "@​") : "(không để lại)"],
  ];
  if (f.device) {
    const d = f.device;
    rows.push(["Phiên bản app", d.appVersion]);
    if (d.ageGroup) rows.push(["Độ tuổi đang chọn", d.ageGroup === 5 ? "5+" : String(d.ageGroup)]);
    if (d.language) rows.push(["Ngôn ngữ cho bé", d.language]);
    if (d.screen) rows.push(["Màn hình", d.screen]);
    if (d.userAgent) rows.push(["Trình duyệt", `\`${d.userAgent.replace(/`/g, "'")}\``]);
  }
  const table = ["| | |", "|---|---|", ...rows.map(([k, v]) => `| ${k} | ${v.replace(/\|/g, "\\|")} |`)].join("\n");
  const body = `${quoted}\n\n${table}\n\n<!-- feedback-id: ${f.id} -->\n`;
  return { title, body, labels: [BASE_LABEL, LABELS[f.kind]] };
}

export interface GithubConfig {
  repo: string;
  token: string;
}

export function githubConfig(env: Record<string, string | undefined> = process.env): GithubConfig | null {
  const repo = env.FEEDBACK_GITHUB_REPO?.trim();
  const token = env.FEEDBACK_GITHUB_TOKEN?.trim();
  if (!repo || !token || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return null;
  return { repo, token };
}

/** Creates the issue. Returns its number, or throws. */
export async function createIssue(cfg: GithubConfig, f: FeedbackInput, fetchImpl: typeof fetch = fetch): Promise<number> {
  const issue = issueFor(f);
  const post = (payload: object) =>
    fetchImpl(`https://api.github.com/repos/${cfg.repo}/issues`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${cfg.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
        "User-Agent": "little-world-feedback",
      },
      body: JSON.stringify(payload),
    });
  let res = await post(issue);
  // A token that may write issues but not create labels: send the note without them rather than lose it.
  if (res.status === 422 || res.status === 403) res = await post({ title: issue.title, body: issue.body });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const data = (await res.json()) as { number?: number };
  return data.number ?? 0;
}

/** What a parent sees about one note: whether it is still open and what the team answered. */
export interface NoteThread {
  status: "open" | "done" | "closed";
  replies: { body: string; at: string }[];
}

interface GhComment {
  body?: string | null;
  created_at: string;
  author_association?: string;
}

/** Comments that start with this stay between the team (notes to self, links to commits). */
export const INTERNAL_PREFIX = "[nội bộ]";
const TEAM = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);

/** The team's answers a parent may read: written by the repo's people, not marked internal, no hidden markup. */
export function publicReplies(comments: GhComment[]): NoteThread["replies"] {
  return comments
    .filter((c) => TEAM.has(c.author_association ?? ""))
    .map((c) => ({ body: (c.body ?? "").replace(/<!--[\s\S]*?-->/g, "").trim(), at: c.created_at }))
    .filter((c) => c.body && !c.body.toLowerCase().startsWith(INTERNAL_PREFIX))
    .map((c) => ({ ...c, body: c.body.slice(0, 4000) }));
}

/**
 * Reads one note's issue. The device's random note id is the key: the issue
 * is only returned when its body carries that id, so knowing an issue number
 * is not enough to read someone else's note.
 */
export async function readThread(
  cfg: GithubConfig,
  number: number,
  id: string,
  fetchImpl: typeof fetch = fetch,
): Promise<NoteThread | null> {
  const get = (path: string) =>
    fetchImpl(`https://api.github.com/repos/${cfg.repo}/issues/${path}`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${cfg.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "little-world-feedback",
      },
      cache: "no-store",
    });
  const res = await get(String(number));
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const issue = (await res.json()) as { body?: string | null; state?: string; state_reason?: string | null; comments?: number };
  if (!(issue.body ?? "").includes(`<!-- feedback-id: ${id} -->`)) return null;
  const status: NoteThread["status"] =
    issue.state !== "closed" ? "open" : issue.state_reason === "not_planned" ? "closed" : "done";
  if (!issue.comments) return { status, replies: [] };
  const cr = await get(`${number}/comments?per_page=100`);
  if (!cr.ok) throw new Error(`GitHub ${cr.status}`);
  return { status, replies: publicReplies((await cr.json()) as GhComment[]) };
}
