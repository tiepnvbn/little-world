"use client";

import { useMemo } from "react";
import { summarize, useMastery, type SkillSummary } from "@/services/parent/mastery";
import { SKILL_INFO, type ItemLabel } from "@/services/parent/skillCatalog";
import { isActionPic, Pic } from "@/games/shared/ActionPic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const SHOW = 12;

function Chip({ label, tone }: { label: ItemLabel; tone: "known" | "learning" | "new" }) {
  const cls =
    tone === "new" ? "bg-emerald-100 text-emerald-900" : tone === "known" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800";
  return (
    <li className={`flex items-center gap-1 rounded-full px-3 py-1 text-sm ${cls}`}>
      {label.hex && <span className="inline-block h-3 w-3 rounded-full border border-black/10" style={{ background: label.hex }} />}
      {label.emoji && <Pic id={label.emoji} size={isActionPic(label.emoji) ? 28 : 14} />}
      {label.text}
    </li>
  );
}

/** One idea to try off-screen, from the thing the child finds hardest; changes each day. */
function tipOfDay(list: SkillSummary[], now: Date): string | null {
  const learning = list.filter((s) => s.learning.length);
  if (!learning.length) return null;
  const s = learning[Math.floor(now.getTime() / 86400000) % learning.length];
  return SKILL_INFO[s.skill].tip(s.learning[0]) || null;
}

/** "Bé đã biết gì": what the child can do now, skill by skill. For parents. */
export function KnowsReport({ childId }: { childId: string }) {
  const state = useMastery(childId);
  const now = useMemo(() => new Date(), []);
  const list = useMemo(() => summarize(state, now), [state, now]);
  const fresh = list.flatMap((s) => s.newlyKnown.map((item) => ({ skill: s.skill, item })));
  const tip = tipOfDay(list, now);

  return (
    <section className="border-b border-slate-100 py-4" aria-label="Bé đã biết gì">
      <h3 className="font-semibold text-slate-700">Bé đã biết gì</h3>
      {list.length === 0 ? (
        <p className="text-sm text-slate-500">
          Khi bé chơi Tiếng kêu con vật, Ghép màu, Đếm số vui, Cảm xúc, Tìm chữ cái hay Trò chơi tìm ở các nơi, những gì bé đã
          biết sẽ hiện ở đây.
        </p>
      ) : (
        <p className="text-sm text-slate-500">Bé được tính là đã biết khi trả lời đúng ngay lần đầu 3 lần liền, trong ít nhất 2 ngày khác nhau.</p>
      )}

      {fresh.length > 0 && (
        <div className="mt-3 rounded-2xl bg-emerald-50 p-3">
          <p className="text-sm font-semibold text-emerald-900">🎉 Tuần này bé biết thêm {fresh.length} điều</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {fresh.slice(0, SHOW).map(({ skill, item }) => (
              <Chip key={`${skill}:${item}`} label={SKILL_INFO[skill].label(item)} tone="new" />
            ))}
            {fresh.length > SHOW && <li className="px-2 py-1 text-sm text-emerald-800">và {fresh.length - SHOW} điều khác</li>}
          </ul>
        </div>
      )}

      {tip && (
        <div className="mt-3 rounded-2xl bg-sky-50 p-3 text-sm text-sky-900">
          <b>Chơi cùng con hôm nay:</b> {tip}
        </div>
      )}

      <ul className="mt-3 grid gap-3">
        {list.map((s) => {
          const info = SKILL_INFO[s.skill];
          const pct = info.total ? Math.min(100, Math.round((s.known.length / info.total) * 100)) : 0;
          return (
            <li key={s.skill} className="rounded-2xl bg-slate-50 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-slate-700">
                  <span aria-hidden><Icon3D e={info.icon} /></span> {info.title}
                </span>
                <span className="text-sm text-slate-600">
                  {info.total ? `${s.known.length}/${info.total} ${info.unit}` : `${s.known.length} ${info.unit}`}
                </span>
              </div>
              {info.total ? (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200" role="img" aria-label={`Đã biết ${pct}%`}>
                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${pct}%` }} />
                </div>
              ) : null}
              {s.known.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Đã biết">
                  {s.known.slice(0, SHOW).map((item) => (
                    <Chip key={item} label={info.label(item)} tone="known" />
                  ))}
                  {s.known.length > SHOW && <li className="px-2 py-1 text-sm text-slate-500">và {s.known.length - SHOW} nữa</li>}
                </ul>
              )}
              {s.learning.length > 0 && (
                <>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-amber-700">Đang tập</p>
                  <ul className="mt-1 flex flex-wrap gap-1.5" aria-label="Đang tập">
                    {s.learning.slice(0, 6).map((item) => (
                      <Chip key={item} label={info.label(item)} tone="learning" />
                    ))}
                    {s.learning.length > 6 && <li className="px-2 py-1 text-sm text-slate-500">và {s.learning.length - 6} nữa</li>}
                  </ul>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
