"use client";

import { useState } from "react";
import { ageText, birthYears, isValidBirth, type BirthMonth } from "@/game-engine/age";
import { updateSettings } from "@/game-engine/settings";

const SELECT = "min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-base";

/**
 * Month and year of birth, so the age group moves up by itself on the child's
 * birthday. Optional: a parent can still just pick an age.
 */
export function BirthPicker({ birth }: { birth: BirthMonth | null }) {
  const now = new Date();
  const [month, setMonth] = useState<number | "">(birth?.month ?? "");
  const [year, setYear] = useState<number | "">(birth?.year ?? "");

  const save = (m: number | "", y: number | "") => {
    setMonth(m);
    setYear(y);
    const b = { month: Number(m), year: Number(y) };
    if (m !== "" && y !== "" && isValidBirth(b, now)) updateSettings({ child: { birth: b } });
  };

  const shown = birth && birth.month === month && birth.year === year ? birth : null;
  const future = month !== "" && year !== "" && !isValidBirth({ month: Number(month), year: Number(year) }, now);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Tháng sinh" className={SELECT} value={month} onChange={(e) => save(e.target.value ? Number(e.target.value) : "", year)}>
          <option value="">Tháng</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>
              Tháng {m}
            </option>
          ))}
        </select>
        <select aria-label="Năm sinh" className={SELECT} value={year} onChange={(e) => save(month, e.target.value ? Number(e.target.value) : "")}>
          <option value="">Năm</option>
          {birthYears(now).map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        {birth && (
          <button
            type="button"
            className="min-h-11 rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700"
            onClick={() => {
              setMonth("");
              setYear("");
              updateSettings({ child: { birth: null } });
            }}
          >
            Bỏ
          </button>
        )}
      </div>
      {shown && <p className="text-sm text-slate-500">Bé {ageText(shown, now)}. Độ tuổi tự lên vào tháng sinh nhật.</p>}
      {future && <p className="text-sm text-rose-600">Tháng này chưa tới, bố mẹ chọn lại giúp nhé.</p>}
    </div>
  );
}
