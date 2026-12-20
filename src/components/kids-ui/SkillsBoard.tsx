"use client";

import Link from "next/link";
import { useMemo } from "react";
import { GAMES } from "@/game-engine/registry";
import { useProgress } from "@/game-engine/progress";
import { WORLD_GAME_IDS } from "@/game-engine/world";
import type { AgeGroup } from "@/game-engine/types";
import { useActivity } from "@/services/parent/activity";
import { missedAreas, skillsReport } from "@/services/parent/skills";
import { minutes } from "./WeekReport";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const CORNER = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id));

/** For parents: the five skill areas, what the child played in each this week, and a nudge for areas left out. */
export function SkillsBoard({ childId, age, adaptive }: { childId: string; age: AgeGroup; adaptive: boolean }) {
  const log = useActivity(childId);
  const progress = useProgress(childId);
  const report = useMemo(() => skillsReport(log, progress, CORNER, age, new Date()), [log, progress, age]);
  const missed = missedAreas(report);
  const max = Math.max(5 * 60, ...report.map((a) => a.weekSeconds));
  const anyPlay = report.some((a) => a.weekSeconds > 0);
  const stepped = (dir: number) => (adaptive ? CORNER.filter((g) => (progress[g.id]?.ageStep ?? 0) === dir).map((g) => g.title) : []);
  const harder = stepped(1);
  const easier = stepped(-1);

  return (
    <section className="border-b border-slate-100 py-4" aria-label="Kỹ năng của bé">
      <h3 className="font-semibold text-slate-700">Kỹ năng của bé</h3>
      <p className="text-sm text-slate-500">Thời gian chơi trong 7 ngày qua theo 5 lĩnh vực, tính các trò hợp tuổi của bé.</p>

      <ul className="mt-3 grid gap-2">
        {report.map((a) => (
          <li key={a.domain.id} className="rounded-xl bg-slate-50 px-3 py-2">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold text-slate-700">
                <Icon3D e={a.domain.icon} /> {a.domain.vi}
              </span>
              <span className="shrink-0 text-slate-500">{minutes(a.weekSeconds)}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200" role="img" aria-label={`${a.domain.vi}: ${minutes(a.weekSeconds)}`}>
              <div className="h-full rounded-full bg-emerald-400" style={{ width: `${(a.weekSeconds / max) * 100}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Đã thử {a.tried}/{a.games} trò · ⭐ {a.stars}/{a.maxStars}
            </p>
          </li>
        ))}
      </ul>

      {(harder.length > 0 || easier.length > 0) && (
        <div className="mt-3 grid gap-1 text-sm text-slate-600">
          {harder.length > 0 && (
            <p>
              ⬆️ Bé giỏi nên đang chơi mức khó hơn: <b>{harder.join(", ")}</b>
            </p>
          )}
          {easier.length > 0 && (
            <p>
              ⬇️ Đang chơi mức dễ hơn cho bé quen dần: <b>{easier.join(", ")}</b>
            </p>
          )}
        </div>
      )}

      {anyPlay && missed.length > 0 && (
        <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <p>
            Tuần này bé chưa chơi trò {missed.map((a) => a.domain.vi).join(", ")} nào. Gợi ý cho bé thử:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {missed.map(
              (a) =>
                a.suggest && (
                  <Link
                    key={a.domain.id}
                    href={`/games/${a.suggest.id}`}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white px-4 font-bold text-amber-900 shadow-sm"
                  >
                    <Icon3D e={a.suggest.icon} /> {a.suggest.title}
                  </Link>
                ),
            )}
          </div>
        </div>
      )}
    </section>
  );
}
