import { describe, expect, it, vi } from "vitest";
import { cleanFeedback, GENERAL_AREAS, LIMITS } from "./feedback";
import { createIssue, githubConfig, issueFor } from "./github";

const base = { id: "abc-123456", kind: "bug", area: "🍎 Đếm số vui", message: "Chạm số 5 không đọc", createdAt: "2026-12-16T09:00:00.000Z" };

describe("cleanFeedback", () => {
  it("accepts a normal note and trims it", () => {
    const r = cleanFeedback({ ...base, message: "  Chạm số 5 không đọc  ", contact: "  " });
    expect(r.ok && r.value.message).toBe("Chạm số 5 không đọc");
    expect(r.ok && r.value.contact).toBeUndefined();
  });

  it("rejects unknown kinds, short text and bad ids", () => {
    expect(cleanFeedback({ ...base, kind: "spam" })).toEqual({ ok: false, error: "kind" });
    expect(cleanFeedback({ ...base, message: "ok" })).toEqual({ ok: false, error: "message" });
    expect(cleanFeedback({ ...base, id: "../x" })).toEqual({ ok: false, error: "id" });
    expect(cleanFeedback(null)).toEqual({ ok: false, error: "invalid" });
  });

  it("caps long fields and fills a missing area", () => {
    const r = cleanFeedback({ ...base, area: "", message: "a".repeat(5000) });
    expect(r.ok && r.value.message.length).toBe(LIMITS.message);
    expect(r.ok && r.value.area).toBe(GENERAL_AREAS[0]);
  });

  it("keeps only known device fields and a sensible age", () => {
    const r = cleanFeedback({ ...base, device: { appVersion: "1a2b", ageGroup: 9, nickname: "Bin", language: "vi" } });
    expect(r.ok && r.value.device).toEqual({ appVersion: "1a2b", ageGroup: undefined, language: "vi", screen: undefined, userAgent: undefined });
  });
});

describe("issueFor", () => {
  const note = cleanFeedback({ ...base, message: "Lỗi ở @someone\nDòng hai | có gạch", contact: "me@example.com" });
  if (!note.ok) throw new Error("bad fixture");

  it("titles by kind and area, labels by kind", () => {
    const issue = issueFor(note.value);
    expect(issue.title).toBe("[Báo lỗi] 🍎 Đếm số vui: Lỗi ở @someone");
    expect(issue.labels).toEqual(["góp ý", "lỗi"]);
  });

  it("quotes the text and never pings anyone", () => {
    const { body } = issueFor(note.value);
    expect(body).toContain("> Lỗi ở @​someone\n> Dòng hai | có gạch");
    expect(body).not.toMatch(/@[a-z]/);
    expect(body).toContain("<!-- feedback-id: abc-123456 -->");
  });
});

describe("githubConfig", () => {
  it("needs both a repo and a token", () => {
    expect(githubConfig({})).toBeNull();
    expect(githubConfig({ FEEDBACK_GITHUB_REPO: "a/b" })).toBeNull();
    expect(githubConfig({ FEEDBACK_GITHUB_REPO: "not a repo", FEEDBACK_GITHUB_TOKEN: "t" })).toBeNull();
    expect(githubConfig({ FEEDBACK_GITHUB_REPO: "a/b", FEEDBACK_GITHUB_TOKEN: "t" })).toEqual({ repo: "a/b", token: "t" });
  });
});

describe("createIssue", () => {
  const note = cleanFeedback(base);
  if (!note.ok) throw new Error("bad fixture");

  it("retries without labels when the token may not create them", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 422 }))
      .mockResolvedValueOnce(Response.json({ number: 7 }, { status: 201 }));
    const n = await createIssue({ repo: "a/b", token: "t" }, note.value, fetchImpl as unknown as typeof fetch);
    expect(n).toBe(7);
    expect(JSON.parse(fetchImpl.mock.calls[1][1].body)).not.toHaveProperty("labels");
    expect(fetchImpl.mock.calls[0][0]).toBe("https://api.github.com/repos/a/b/issues");
  });

  it("throws when GitHub refuses", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 401 }));
    await expect(createIssue({ repo: "a/b", token: "t" }, note.value, fetchImpl as unknown as typeof fetch)).rejects.toThrow("401");
  });
});

describe("replies", () => {
  it("shows only the team's public comments", async () => {
    const { publicReplies } = await import("./github");
    const r = publicReplies([
      { body: "Cảm ơn, đã sửa ở bản mới <!-- commit abc -->", created_at: "t1", author_association: "OWNER" },
      { body: "[Nội bộ] xem lại code đếm", created_at: "t2", author_association: "OWNER" },
      { body: "spam", created_at: "t3", author_association: "NONE" },
      { body: "<!-- only -->", created_at: "t4", author_association: "COLLABORATOR" },
    ]);
    expect(r).toEqual([{ body: "Cảm ơn, đã sửa ở bản mới", at: "t1" }]);
  });

  it("only reads an issue whose hidden id matches the device's note", async () => {
    const { readThread } = await import("./github");
    const issue = { body: "x\n<!-- feedback-id: abc-123456 -->\n", state: "closed", state_reason: "completed", comments: 1 };
    const fetchImpl = vi
      .fn()
      .mockImplementation(async (url: string) =>
        url.endsWith("/comments?per_page=100")
          ? Response.json([{ body: "Đã sửa", created_at: "t", author_association: "OWNER" }])
          : Response.json(issue),
      );
    const f = fetchImpl as unknown as typeof fetch;
    expect(await readThread({ repo: "a/b", token: "t" }, 3, "abc-123456", f)).toEqual({ status: "done", replies: [{ body: "Đã sửa", at: "t" }] });
    expect(await readThread({ repo: "a/b", token: "t" }, 3, "someone-else", f)).toBeNull();
  });

  it("merges answers, keeps notes the server skipped, and counts unread", async () => {
    const { mergeThreads, unreadReplies } = await import("./outbox");
    const sent = [
      { id: "a", kind: "bug" as const, area: "x", sentAt: "t", number: 1, seen: 0 },
      { id: "b", kind: "idea" as const, area: "y", sentAt: "t", number: 2, status: "open" as const, replies: [{ body: "r", at: "t" }], seen: 1 },
    ];
    const merged = mergeThreads(sent, { a: { status: "open", replies: [{ body: "hi", at: "t" }] } });
    expect(merged[0].replies).toHaveLength(1);
    expect(merged[1]).toEqual(sent[1]);
    expect(unreadReplies(merged)).toBe(1);
  });
});
