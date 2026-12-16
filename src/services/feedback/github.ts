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
