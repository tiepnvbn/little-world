"use client";

import { useState } from "react";
import { addChild, removeChild, switchChild, useSettings } from "@/game-engine/settings";
import { AGE_GROUPS, type AgeGroup } from "@/game-engine/types";
import { AvatarFace } from "./Avatar";

const ageText = (a: AgeGroup) => (a >= 5 ? "5+ tuổi" : `${a} tuổi`);

/**
 * "Các bé dùng máy này": brothers and sisters sharing one tablet each get their own
 * name, age, character and progress. The parent adds a child here and picks who plays now;
 * the child can also switch from the face picker on the home screen.
 */
export function ChildrenCard() {
  const s = useSettings();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState<AgeGroup>(3);

  return (
    <section className="rounded-2xl bg-slate-50 p-4" aria-label="Các bé dùng máy này">
      <h3 className="font-semibold text-slate-700">Các bé dùng máy này</h3>
      <p className="mt-1 text-sm text-slate-500">Mỗi bé có tên, độ tuổi, nhân vật và tiến trình riêng. Cài đặt bên dưới là của bé đang chơi.</p>
      <ul className="mt-3 flex flex-col gap-2">
        {[s.child, ...s.others].map((c) => {
          const now = c.id === s.child.id;
          return (
            <li key={c.id} className={`flex items-center gap-3 rounded-xl bg-white p-2 ${now ? "ring-2 ring-amber-300" : ""}`}>
              <AvatarFace avatar={c.avatar} size={40} className="size-10 shrink-0" />
              <span className="min-w-0 flex-1">
                <b className="text-slate-700">{c.nickname || "Bé"}</b> <span className="text-sm text-slate-500">· {ageText(c.age)}</span>
              </span>
              {now ? (
                <span className="text-sm font-semibold text-amber-700">Đang chơi</span>
              ) : (
                <>
                  <button type="button" onClick={() => switchChild(c.id)} className="min-h-10 rounded-full bg-amber-400 px-3 text-sm font-bold text-slate-800">
                    Cho bé này chơi
                  </button>
                  <button
                    type="button"
                    aria-label={`Bỏ ${c.nickname} khỏi danh sách`}
                    onClick={() => {
                      if (window.confirm(`Bỏ ${c.nickname} khỏi danh sách? Tiến trình của bé vẫn lưu trên máy cho đến khi Xoá dữ liệu.`)) removeChild(c.id);
                    }}
                    className="min-h-10 rounded-full px-2 text-sm text-slate-400"
                  >
                    ✕
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {adding ? (
        <div className="mt-3 flex flex-col gap-2 rounded-xl bg-white p-3">
          <input
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên gọi của bé"
            aria-label="Tên gọi của bé mới"
            className="min-h-11 rounded-xl border border-slate-200 px-3"
          />
          <div className="flex flex-wrap gap-2">
            {AGE_GROUPS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAge(a)}
                className={`min-h-10 rounded-full border px-3 text-sm font-semibold ${age === a ? "border-amber-400 bg-amber-50 text-amber-800" : "border-slate-200 text-slate-600"}`}
              >
                {ageText(a)}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!name.trim()}
              onClick={() => {
                addChild({ nickname: name.trim(), age, birth: null, avatar: "bunny" });
                setAdding(false);
                setName("");
              }}
              className="min-h-11 flex-1 rounded-full bg-amber-400 font-bold text-slate-800 disabled:opacity-40"
            >
              Thêm bé
            </button>
            <button type="button" onClick={() => setAdding(false)} className="min-h-11 rounded-full bg-slate-100 px-4 font-bold text-slate-600">
              Huỷ
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="mt-3 min-h-11 rounded-full bg-white px-4 font-bold text-slate-600 shadow-sm">
          ＋ Thêm bé (anh chị em dùng chung máy)
        </button>
      )}
    </section>
  );
}
