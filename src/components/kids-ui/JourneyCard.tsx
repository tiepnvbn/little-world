"use client";

import { useState } from "react";
import { gameTitle, getGame } from "@/game-engine/registry";
import { useSettings } from "@/game-engine/settings";
import { useTrip } from "@/game-engine/trip";
import { clearJourney, legOnMap, openMap, shuffleLeg, useJourney } from "@/game-engine/journey";
import { useLegContext } from "@/game-engine/useLeg";

/** For parents: the leg the child is on, with buttons for other games and for starting over. */
export function JourneyCard() {
  const childId = useSettings().child.id;
  const journey = useJourney(childId);
  const trip = legOnMap(useTrip(childId), journey);
  const context = useLegContext();
  const [ask, setAsk] = useState(false);
  const button = "min-h-11 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700";
  return (
    <div className="border-b border-slate-100 py-4">
      <p className="font-semibold text-slate-700">Bản đồ của bé: chặng {journey.done + 1}</p>
      {trip && (
        <p className="pt-1 text-sm text-slate-500">
          {trip.stops
            .map((s) => [s, s.alt].flatMap((x) => (x ? [gameTitle(getGame(x.id)!, "vi")] : [])).join(" hoặc "))
            .join(" · ")}
        </p>
      )}
      <div className="flex flex-wrap gap-2 pt-3">
        <button type="button" disabled={!context} onClick={() => context && shuffleLeg(childId, context)} className={button}>
          Đổi trò khác cho chặng này
        </button>
        {ask ? (
          <>
            <button
              type="button"
              onClick={() => {
                clearJourney(childId);
                if (context) openMap(childId, context);
                setAsk(false);
              }}
              className="min-h-11 rounded-full bg-rose-600 px-4 py-2 text-sm font-bold text-white"
            >
              Đi lại từ chặng 1
            </button>
            <button type="button" onClick={() => setAsk(false)} className={button}>
              Không
            </button>
          </>
        ) : (
          journey.done > 0 && (
            <button type="button" onClick={() => setAsk(true)} className={button}>
              Đi lại từ đầu
            </button>
          )
        )}
      </div>
      <p className="pt-2 text-sm text-slate-500">Bé bỏ dở một trò thì trạm sau vẫn mở và trò đó ít xuất hiện hơn. Đi lại từ đầu không xoá sao và hình dán của bé.</p>
    </div>
  );
}
