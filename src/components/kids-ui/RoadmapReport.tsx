"use client";

import { useState } from "react";
import type { AgeGroup } from "@/game-engine/types";
import { usePremium } from "@/services/premium/premium";
import { goToWeek, lessonState, openOneMore, showRoadmap, useRoadmap, weekProgress, type Score } from "@/services/parent/roadmap";
import { dayKey } from "@/services/parent/activity";
import { type TestId } from "@/games/path/lesson";
import type { Area } from "@/games/path/cards";
import { DAYS_PER_WEEK, LESSON_COUNT, WEEKS, firstLessonOf, lessonPlace, lessonTopic } from "@/games/path/plan";
import { Icon3D } from "./Icon3D";

const TESTS: [TestId, string][] = [
  ["start", "Trước khi học"],
  ["middle", "Sau 6 tuần"],
  ["end", "Sau 12 tuần"],
];
const AREAS: [Area, string][] = [
  ["letters", "Chữ cái"],
  ["reading", "Đọc"],
  ["math", "Toán"],
];

/** The three results of the same kind of questions, side by side. */
function BeforeAfter({ tests }: { tests: Partial<Record<TestId, Score>> }) {
  return (
    <div className="mt-3 rounded-2xl bg-white p-3">
      <p className="text-sm font-semibold text-slate-700">Con tiến bộ thế nào</p>
      <ul className="mt-2 grid grid-cols-3 gap-2">
        {TESTS.map(([id, label]) => {
          const s = tests[id];
          const pct = s ? Math.round((s.right / s.total) * 100) : 0;
          return (
            <li key={id} className="flex flex-col items-center text-center">
              <span className="flex h-20 w-full items-end justify-center">
                <span className={`w-10 rounded-t-lg ${s ? "bg-violet-400" : "bg-slate-100"}`} style={{ height: s ? `${Math.max(6, pct)}%` : "100%" }} />
              </span>
              <b className="mt-1 text-slate-800">{s ? `${s.right}/${s.total}` : "–"}</b>
              <span className="text-xs text-slate-500">{label}</span>
              {s && (
                <span className="mt-1 text-xs leading-tight text-slate-500">
                  {AREAS.filter(([a]) => s.areas[a]).map(([a, name]) => (
                    <span key={a} className="block">
                      {name} {s.areas[a]![0]}/{s.areas[a]![1]}
                    </span>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-slate-500">
        10 câu cùng loại, cùng độ khó, mỗi câu bé chỉ chọn một lần. Vì ít câu và bé có thể đoán, hãy xem đây là gợi ý, không phải bài thi.
      </p>
    </div>
  );
}

/** "12 tuần vào lớp 1" for parents: where the child is, how they are doing, and what to do together this week. */
export function RoadmapReport({ childId, age, onUnlock }: { childId: string; age: AgeGroup; onUnlock: () => void }) {
  const state = useRoadmap(childId);
  const premium = usePremium();
  const [open, setOpen] = useState<number | null>(null);
  const [move, setMove] = useState(false);
  const [target, setTarget] = useState(1);
  const [today] = useState(() => dayKey());
  const doneCount = Object.keys(state.done).length;
  const finished = state.next > LESSON_COUNT;
  const { week, day } = lessonPlace(Math.min(state.next, LESSON_COUNT));
  const w = WEEKS[week - 1];
  const now = finished ? "done" : lessonState(state, state.next, today);

  return (
    <section className="my-3 rounded-2xl bg-violet-50 p-4" aria-label="12 tuần vào lớp 1">
      <h3 className="font-bold text-slate-800">
        <Icon3D e="🎒" /> 12 tuần vào lớp 1
      </h3>
      {premium && !premium.unlocked ? (
        <>
          <p className="mt-1 text-sm text-slate-600">
            {doneCount > 0 ? `Bé đã học ${doneCount}/${LESSON_COUNT} bài. ` : ""}72 bài, mỗi ngày 10 đến 15 phút: chữ và vần, tập viết, toán, đọc truyện ngắn. Lộ trình nằm trong Gói đầy đủ.
          </p>
          <button type="button" onClick={onUnlock} className="mt-3 min-h-11 rounded-full bg-violet-600 px-4 text-sm font-bold text-white">
            Xem Gói đầy đủ
          </button>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-slate-600">
            {finished ? "Bé đã học xong cả 12 tuần." : `Tuần ${week}, ngày ${day}: ${lessonTopic(state.next)}.`} Đã học {doneCount}/{LESSON_COUNT} bài.
          </p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white" role="img" aria-label={`Đã học ${doneCount} trên ${LESSON_COUNT} bài`}>
            <div className="h-full rounded-full bg-violet-500" style={{ width: `${(doneCount / LESSON_COUNT) * 100}%` }} />
          </div>

          {age === 4 && (
            <label className="mt-3 flex items-start gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={!!state.on} onChange={(e) => showRoadmap(childId, e.target.checked)} className="mt-0.5 size-5" />
              <span>Hiện lộ trình ở trang chủ của bé. Lộ trình hợp nhất với bé 5 tuổi; bé 4 tuổi học được nếu bé đã thích chữ.</span>
            </label>
          )}

          <BeforeAfter tests={state.tests} />

          {!finished && (
            <div className="mt-3 rounded-2xl bg-white p-3 text-sm text-slate-700">
              <p className="font-semibold">Tuần này con làm quen với</p>
              <ul className="mt-1 list-disc pl-5">
                {w.goals.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
              <p className="mt-2 rounded-xl bg-sky-50 p-2 text-sky-900">
                <b>Làm cùng con, không cần màn hình:</b> {w.home}
              </p>
            </div>
          )}

          <ul className="mt-3 grid gap-1.5" aria-label="Từng tuần">
            {weekProgress(state).map((p) => {
              const info = WEEKS[p.week - 1];
              const first = firstLessonOf(p.week);
              return (
                <li key={p.week} className="rounded-xl bg-white">
                  <button type="button" onClick={() => setOpen(open === p.week ? null : p.week)} aria-expanded={open === p.week} className="flex min-h-11 w-full items-center gap-2 px-3 text-left text-sm">
                    <span className="w-14 shrink-0 font-semibold text-slate-700">Tuần {p.week}</span>
                    <span className="min-w-0 flex-1 truncate text-slate-600">{info.title}</span>
                    {p.check ? (
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${p.check.right / p.check.total >= 0.7 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                        nhớ {p.check.right}/{p.check.total}
                      </span>
                    ) : null}
                    <span className="shrink-0 text-xs text-slate-400">
                      {p.done}/{DAYS_PER_WEEK}
                    </span>
                  </button>
                  {open === p.week && (
                    <div className="px-3 pb-3 text-sm text-slate-600">
                      <ul className="list-disc pl-5">
                        {info.goals.map((g) => (
                          <li key={g}>{g}</li>
                        ))}
                      </ul>
                      <p className="mt-1 text-slate-500">
                        {Array.from({ length: DAYS_PER_WEEK }, (_, i) => `${state.done[first + i] ? "✓ " : ""}${lessonTopic(first + i)}`).join(" · ")}
                      </p>
                      {p.check && p.check.right / p.check.total < 0.7 && (
                        <p className="mt-2 rounded-xl bg-amber-50 p-2 text-amber-900">Con còn quên nhiều. Phần ôn đầu mỗi bài sẽ hỏi lại; nếu con thấy khó, bố mẹ cho con học lại tuần này.</p>
                      )}
                      <p className="mt-2">
                        <b>Ở nhà:</b> {info.home}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="mt-3 flex flex-wrap gap-2">
            {now === "tomorrow" && (
              <button type="button" onClick={() => openOneMore(childId)} className="min-h-11 rounded-full bg-violet-600 px-4 text-sm font-bold text-white">
                Cho bé học thêm 1 bài hôm nay
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTarget(week);
                setMove(!move);
              }}
              aria-expanded={move}
              className="min-h-11 rounded-full bg-white px-4 text-sm font-bold text-slate-700"
            >
              Chuyển sang tuần khác
            </button>
          </div>
          {move && (
            <div className="mt-2 rounded-2xl bg-white p-3 text-sm text-slate-600">
              <label className="flex flex-wrap items-center gap-2">
                Bắt đầu từ
                <select value={target} onChange={(e) => setTarget(Number(e.target.value))} className="min-h-11 rounded-xl border border-slate-200 bg-white px-2">
                  {WEEKS.map((x) => (
                    <option key={x.n} value={x.n}>
                      Tuần {x.n}: {x.title}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-2">Dùng khi bé đã biết chữ từ trước, hoặc cần học lại. Các bài từ tuần này trở đi sẽ tính là chưa học; kết quả kiểm tra cũ vẫn giữ.</p>
              {target > 1 && <p className="mt-2 rounded-xl bg-amber-50 p-2 text-amber-900">Tuần 1 và tuần 2 dạy sáu dấu thanh và cách ghép tiếng. Nếu bé chưa biết đánh vần, nên cho bé học từ tuần 1.</p>}
              <button
                type="button"
                onClick={() => {
                  goToWeek(childId, target);
                  setMove(false);
                }}
                className="mt-2 min-h-11 rounded-full bg-violet-600 px-4 font-bold text-white"
              >
                Chuyển
              </button>
            </div>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Lộ trình giúp con làm quen qua trò chơi, không thay cho lớp 1. Con chưa nhớ hết cũng không sao; nếu con mệt hay chán, cứ nghỉ rồi hôm sau học tiếp.
          </p>
        </>
      )}
    </section>
  );
}
