"use client";

import Link from "next/link";
import { switchChild, updateSettings, useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx } from "@/game-engine/audio";
import { AVATARS, AvatarFace, normalizeAvatar } from "./Avatar";
import { loadCloset, saveCloset } from "@/games/dressup/wardrobe";
import { Icon3D } from "./Icon3D";

/**
 * Lets the child choose the face on the home screen: Gấu Nhỏ, a bunny, a
 * kitten, or one of the dress-up friends (shown as the child dressed them).
 */
export function AvatarPicker({ onClose }: { onClose(): void }) {
  const settings = useSettings();
  const reduce = useReducedMotion();
  const { ui, lang } = useI18n();
  const current = normalizeAvatar(settings.child.avatar);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal aria-label={ui.pickAvatar} onClick={onClose}>
      <div
        className={`flex max-h-full w-full max-w-2xl flex-col gap-4 overflow-y-auto rounded-[2rem] border-4 border-white bg-[#FFF8EE] p-5 shadow-2xl sm:p-7 ${reduce ? "" : "animate-bounce-in"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <h3 className="flex-1 text-2xl font-extrabold text-slate-700 sm:text-3xl">{ui.pickAvatar}</h3>
          <button type="button" aria-label={ui.close} onClick={onClose} className="kid-btn grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-md">
            <Icon3D e="✖️" />
          </button>
        </div>
        {settings.others.length > 0 && (
          // Brothers and sisters: tap your own face to play as yourself.
          <ul className="flex flex-wrap justify-center gap-3" aria-label={lang === "en" ? "Who is playing?" : "Bé nào đang chơi?"}>
            {[settings.child, ...settings.others].map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={c.id === settings.child.id}
                  onClick={() => {
                    playSfx("pop");
                    switchChild(c.id);
                    onClose();
                  }}
                  className={`kid-card flex flex-col items-center gap-1 rounded-3xl border-4 bg-white px-3 py-2 shadow-md ${c.id === settings.child.id ? "border-amber-400" : "border-white"}`}
                >
                  <AvatarFace avatar={c.avatar} size={64} className="size-14 sm:size-16" />
                  <span className="text-sm font-extrabold text-slate-600">{c.nickname}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <ul className="grid grid-cols-4 gap-3 sm:gap-4">
          {AVATARS.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                aria-pressed={current === a.id}
                onClick={() => {
                  playSfx("pop");
                  updateSettings({ child: { avatar: a.id } });
                  // A friend as the face is also the child's character in the places.
                  if (a.id.startsWith("friend:")) saveCloset({ ...loadCloset(), friend: a.id.slice(7) });
                  onClose();
                }}
                className={`kid-card flex w-full flex-col items-center gap-1 rounded-3xl border-4 bg-white p-2 shadow-md ${current === a.id ? "border-amber-400" : "border-white"}`}
              >
                <AvatarFace avatar={a.id} size={80} className="size-16 sm:size-20" />
                <span className="text-center text-xs leading-tight font-extrabold text-slate-600 sm:text-sm">{lang === "en" ? a.en : a.vi}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link href="/games/dress-up" onClick={() => playSfx("pop")} className="kid-btn self-center rounded-full bg-pink-500 px-6 py-3 text-lg font-extrabold text-white shadow-md">
          👗 {ui.dressUp}
        </Link>
      </div>
    </div>
  );
}
