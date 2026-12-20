"use client";

import { useMemo } from "react";
import { HABITS, habitById } from "@/games/habits/data";
import { getHabitLog, habitWeek, setHabitFocus, toggleHabitDone, useHabitLog } from "@/services/parent/habits";
import { getProgress } from "@/game-engine/progress";
import { HABIT_DAYS_FOR_CAPE, syncRewards, useEarned } from "@/games/dressup/rewards";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/** Parents pick a habit for the week and tick the days the child did it at home. */
export function HabitsCard({ childId }: { childId: string }) {
  const log = useHabitLog(childId);
  const now = useMemo(() => new Date(), []);
  const focus = log.focus ? habitById(log.focus) : undefined;
  const week = focus ? habitWeek(log, focus.id, now) : [];
  const count = week.filter((d) => d.done).length;
  const hasCape = useEarned(childId).items.includes("cape");
  const tick = (habit: string, day: string) => {
    toggleHabitDone(childId, habit, day);
    // Three real days give the child's character a cape in Tủ đồ.
    syncRewards(childId, getProgress(childId), getHabitLog(childId));
  };

  return (
    <section className="border-b border-slate-100 py-4" aria-label="Thói quen tuần này">
      <h3 className="font-semibold text-slate-700">Thói quen tuần này</h3>
      <p className="text-sm text-slate-500">
        Chọn một thói quen để bé tập. Trò Thói quen của bé sẽ đưa nó lên đầu; mỗi ngày bé làm thật ở nhà, bố mẹ đánh dấu ở dưới.
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {HABITS.map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={() => setHabitFocus(childId, log.focus === h.id ? undefined : h.id)}
            className={`min-h-11 rounded-full px-3 text-sm font-semibold ${log.focus === h.id ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"}`}
            aria-pressed={log.focus === h.id}
          >
            <Icon3D e={h.icon} /> {h.title.vi}
          </button>
        ))}
      </div>
      {focus && (
        <>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            Bé đã {focus.title.vi.toLowerCase()} ở nhà {count}/7 ngày qua
          </p>
          <div className="mt-1 flex gap-1.5">
            {week.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => tick(focus.id, d.key)}
                aria-pressed={d.done}
                aria-label={`${WEEKDAYS[d.date.getDay()]} ${d.date.getDate()}`}
                className={`flex min-h-11 flex-1 flex-col items-center justify-center rounded-xl text-xs font-bold ${
                  d.done ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                <span>{WEEKDAYS[d.date.getDay()]}</span>
                <span aria-hidden>{d.done ? "✓" : d.date.getDate()}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {hasCape
              ? "🦸 Bé đã nhận áo choàng trong Tủ đồ nhờ làm thói quen thật ở nhà."
              : `🦸 Đánh dấu ${HABIT_DAYS_FOR_CAPE} ngày bé làm thật, nhân vật của bé sẽ có áo choàng mới trong Tủ đồ.`}
          </p>
        </>
      )}
    </section>
  );
}
