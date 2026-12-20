"use client";

import { useMemo } from "react";
import { getGame } from "@/game-engine/registry";
import { useI18n } from "@/game-engine/settings";
import { VOCAB_TOPICS, type VocabWord } from "@/games/vocab/words";
import { useActivity, weekReport } from "@/services/parent/activity";

const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const WORDS = new Map<string, VocabWord>(VOCAB_TOPICS.flatMap((t) => t.words.map((w) => [w.id, w] as const)));
const SHOW_WORDS = 24;

export function minutes(secs: number) {
  if (secs < 60) return secs > 0 ? "dưới 1 phút" : "0 phút";
  return `${Math.round(secs / 60)} phút`;
}

/** "This week": minutes per day, favourite activities and the words the child met. For parents. */
export function WeekReport({ childId }: { childId: string }) {
  // In "Tiếng Việt" mode the lessons teach the Vietnamese name first, so the report lists it first too.
  const viFirst = useI18n().mode === "vi";
  const log = useActivity(childId);
  // The report is for "now"; it refreshes whenever the log changes.
  const r = useMemo(() => weekReport(log, new Date()), [log]);
  const max = Math.max(60, ...r.days.map((d) => d.seconds));
  const words = r.words.map((id) => WORDS.get(id)).filter((w): w is VocabWord => !!w);
  const fresh = new Set(r.newWords);

  return (
    <section className="border-b border-slate-100 py-4" aria-label="Tuần này của bé">
      <h3 className="font-semibold text-slate-700">Tuần này của bé</h3>
      <p className="text-sm text-slate-500">
        {r.totalSeconds > 0
          ? `Chơi ${minutes(r.totalSeconds)} trong 7 ngày qua, ${r.activeDays} ngày có học.`
          : "Bé chưa chơi trong 7 ngày qua."}
      </p>

      <div className="mt-3 flex h-28 items-end gap-2" role="img" aria-label="Số phút chơi mỗi ngày">
        {r.days.map((d) => (
          <div key={d.key} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[11px] text-slate-500">{d.seconds >= 60 ? Math.round(d.seconds / 60) : ""}</span>
            <div className="w-full rounded-t-md bg-amber-300" style={{ height: `${Math.max(2, (d.seconds / max) * 80)}px` }} />
            <span className="text-xs font-semibold text-slate-500">{WEEKDAYS[d.date.getDay()]}</span>
          </div>
        ))}
      </div>

      {r.games.length > 0 && (
        <>
          <h4 className="mt-4 text-sm font-semibold text-slate-600">Bé chơi nhiều nhất</h4>
          <ul className="mt-1 grid gap-1 text-sm text-slate-600">
            {r.games.slice(0, 3).map((g) => {
              const game = getGame(g.gameId);
              return (
                <li key={g.gameId} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span>
                    {g.gameId === "calm" ? "📺 Xem cùng Gấu" : `${game?.icon ?? ""} ${game?.title ?? g.gameId}`}
                  </span>
                  <span>{minutes(g.seconds)}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {words.length > 0 && (
        <>
          <h4 className="mt-4 text-sm font-semibold text-slate-600">
            {viFirst ? "Từ bé đã gặp ở các nơi" : "Từ tiếng Anh bé đã gặp"} ({words.length}, mới {words.filter((w) => fresh.has(w.id)).length})
          </h4>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {words.slice(0, SHOW_WORDS).map((w) => (
              <li key={w.id} className={`rounded-full px-3 py-1 text-sm ${fresh.has(w.id) ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
                {viFirst ? <><b>{w.vi}</b> · {w.en}</> : <><b>{w.en}</b> · {w.vi}</>}
              </li>
            ))}
            {words.length > SHOW_WORDS && <li className="px-2 py-1 text-sm text-slate-500">và {words.length - SHOW_WORDS} từ khác</li>}
          </ul>
        </>
      )}

      {r.letters.length > 0 && (
        <p className="mt-3 text-sm text-slate-600">
          Chữ cái đã nhận ra: <b>{r.letters.map((l) => l.toUpperCase()).join(" ")}</b>
        </p>
      )}
    </section>
  );
}
