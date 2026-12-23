"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n, useSettings } from "@/game-engine/settings";
import { getProgress } from "@/game-engine/progress";
import { getHabitLog } from "@/services/parent/habits";
import { canWear, getEarned, markSeen, REWARD_BY_ITEM, syncRewards, useEarned } from "./rewards";
import { BODY_PARTS } from "@/games/vocab/words";
import { WordCard } from "@/games/vocab/WordPanel";
import { TapScene, type TapSceneHandle, type TapView } from "@/games/vocab/TapScene";
import { useVocabLesson } from "@/games/vocab/useVocabLesson";
import { FriendFace } from "@/components/kids-ui/Avatar";
import { createDoll, type DollModel } from "./dollModel";
import { drawThumbs } from "./thumbs";
import {
  CLOTHES,
  FRIENDS,
  SHELVES,
  WARDROBE,
  friendById,
  isWorn,
  loadCloset,
  outfitOf,
  saveCloset,
  toggleItem,
  type Closet,
  type WearItem,
} from "./wardrobe";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const VIEW: TapView = { fit: [3.3, 5.15], center: [0, 0.64, 0], elevation: 0.04, step: Math.PI / 2, softLight: true };

/**
 * "Tủ đồ của bé": pick a friend (two princesses, a prince, a girl, a boy),
 * then dress them from the wardrobe: hairstyles, tops, dresses, trousers,
 * shoes, hats, glasses, bags. Every item says its English name and its
 * Vietnamese meaning when it goes on; tapping it on the figure says it again.
 * The friend turns all the way round (swipe, arrows, or the twirl button).
 * The outfits are kept on this device, and the home screen can show the
 * friend as the child's face.
 */
export default function DressUp({ paused, savedState, api, reducedMotion }: GameProps) {
  const { t, ui, lang, mode } = useI18n();
  const scene = useRef<TapSceneHandle>(null);
  const doll = useRef<DollModel | null>(null);
  const [closet, setCloset] = useState<Closet>(() => loadCloset());
  const childId = useSettings().child.id;
  const earned = useEarned(childId);
  // Open on the shelf of something newly earned, so the child sees it first.
  const [shelf, setShelf] = useState(() => {
    if (typeof window !== "undefined") syncRewards(childId, getProgress(childId), getHabitLog(childId));
    const fresh = typeof window === "undefined" ? undefined : WARDROBE.find((i) => getEarned(childId).fresh.includes(i.id));
    return (fresh && SHELVES.find((s) => s.slots.includes(fresh.slot))?.id) || SHELVES[1].id;
  });
  const [said, setSaid] = useState<string | null>(null);
  const friend = friendById(closet.friend);
  const outfit = outfitOf(closet, friend.id);
  const showMeaning = mode !== "en";
  const en = lang === "en";

  // Items not earned yet don't count towards "knows all the clothes".
  const words = useMemo(() => CLOTHES.words.filter((w) => canWear(earned, w.id)), [earned]);
  const { heard, learn } = useVocabLesson({ words, savedState, api, paused, intro: t.dressIntro, done: t.dressDone });

  // The scene is built once; outfit changes rebuild the clothes in place.
  const closetRef = useRef(closet);
  useEffect(() => {
    closetRef.current = closet;
    const c = closet;
    doll.current?.wear(friendById(c.friend), outfitOf(c, c.friend));
  }, [closet]);
  const build = useCallback(() => {
    const d = createDoll();
    const c = closetRef.current;
    d.wear(friendById(c.friend), outfitOf(c, c.friend));
    doll.current = d;
    return d;
  }, []);

  // Pictures of the open shelf, by friend and item (each friend has their own colours).
  const items = useMemo(() => WARDROBE.filter((i) => SHELVES.find((s) => s.id === shelf)?.slots.includes(i.slot)), [shelf]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const thumbOf = (id: string) => thumbs[`${friend.id}:${id}`];
  useEffect(() => drawThumbs(items, friend, (id, url) => setThumbs((t) => ({ ...t, [`${friend.id}:${id}`]: url }))), [items, friend]);

  const update = (next: Closet) => {
    setCloset(next);
    saveCloset(next);
  };

  const pickFriend = (id: string) => {
    if (paused) return;
    const f = friendById(id);
    playSfx("whoosh");
    setSaid(f.en);
    void speakParts(t.vocabTap(f));
    if (id !== closet.friend) update({ ...closet, friend: id });
  };

  const wear = (item: WearItem) => {
    if (paused) return;
    const reward = REWARD_BY_ITEM.get(item.id);
    if (reward && !canWear(earned, item.id)) {
      playSfx("tap");
      setSaid(item.en);
      void speakParts([...t.vocabTap(item), ...t.line(reward.hint)]);
      return;
    }
    if (earned.fresh.includes(item.id)) markSeen(childId, item.id);
    const on = isWorn(outfit, item);
    if (on && item.slot !== "hair") {
      playSfx("whoosh");
      setSaid(null);
    } else {
      setSaid(item.en);
      learn(item.id);
    }
    const next = toggleItem(outfit, item);
    update({ ...closet, outfits: { ...closet.outfits, [friend.id]: next } });
    if (!on || item.slot === "hair") window.setTimeout(() => scene.current?.show(item.id, true), 30);
  };

  const undress = () => {
    if (paused) return;
    playSfx("whoosh");
    setSaid(null);
    update({ ...closet, outfits: { ...closet.outfits, [friend.id]: { hair: outfit.hair } } });
  };

  const twirl = () => {
    if (paused) return;
    playSfx("tada");
    scene.current?.turn(Math.PI * 2);
  };

  const onPart = (part: string) => {
    const item = WARDROBE.find((i) => i.id === part);
    if (item) {
      setSaid(item.en);
      learn(item.id);
      return;
    }
    const body = BODY_PARTS.words.find((w) => w.id === part);
    if (body) {
      playSfx("pop");
      setSaid(body.en);
      void speakParts(t.vocabTap(body));
    }
  };

  const roundBtn = "kid-btn grid place-items-center rounded-full bg-white shadow-md";

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-3">
      {/* Friends and the word just heard */}
      <div className="flex w-full max-w-4xl shrink-0 flex-col items-center gap-2 short:w-40 short:self-stretch">
        <div className="flex w-full justify-center gap-2 short:flex-wrap" role="radiogroup" aria-label={en ? "Friends" : "Bạn nhỏ"}>
          {FRIENDS.map((f) => {
            const active = f.id === friend.id;
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={en ? f.en : f.vi}
                onClick={() => pickFriend(f.id)}
                className={`kid-btn shrink-0 rounded-full border-4 bg-white p-0.5 shadow-md ${active ? "border-amber-400" : "border-white"}`}
              >
                <FriendFace friend={f} outfit={outfitOf(closet, f.id)} size={56} className="size-12 sm:size-16 short:size-11" />
              </button>
            );
          })}
        </div>
        <WordCard word={said ? { id: said, en: said, vi: wordVi(said) } : null} hint={ui.dressHint} count={heard.length} total={words.length} showMeaning={showMeaning} />
      </div>

      {/* The friend */}
      <TapScene ref={scene} build={build} view={VIEW} word={said && mode === "vi" ? wordVi(said) : said} paused={paused} reducedMotion={reducedMotion} labels={ui} onPart={onPart}>
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button type="button" onClick={twirl} aria-label={ui.twirl} className={`${roundBtn} size-14 text-3xl sm:size-16`}>
            <Icon3D e="💃" />
          </button>
          <button type="button" onClick={undress} aria-label={ui.undress} className={`${roundBtn} size-14 text-2xl sm:size-16`}>
            <Icon3D e="🧺" />
          </button>
        </div>
      </TapScene>

      {/* The wardrobe */}
      <div className="flex w-full max-w-4xl shrink-0 flex-col gap-2 short:w-60 short:self-stretch">
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:justify-center" role="tablist">
          {SHELVES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={shelf === s.id}
              onClick={() => {
                playSfx("tap");
                setShelf(s.id);
              }}
              className={`kid-btn flex shrink-0 items-center gap-1 rounded-2xl px-2.5 py-1.5 text-sm font-extrabold shadow-sm sm:text-base short:px-2 short:py-1 ${
                shelf === s.id ? "bg-amber-400 text-white" : "bg-white text-slate-600"
              }`}
            >
              <span className="text-xl" aria-hidden>
                <Icon3D e={s.icon} />
              </span>
              <span className="short:hidden">{en ? s.en : s.vi}</span>
            </button>
          ))}
        </div>
        <ul className="flex gap-2 overflow-x-auto pb-1 short:grid short:min-h-0 short:flex-1 short:grid-cols-3 short:content-start short:overflow-x-hidden short:overflow-y-auto">
          {items.map((i) => {
            const on = isWorn(outfit, i);
            const locked = !canWear(earned, i.id);
            const fresh = earned.fresh.includes(i.id);
            return (
              <li key={i.id} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={locked ? `${i.en}, ${ui.lockedItem}` : undefined}
                  onClick={() => wear(i)}
                  className={`kid-btn relative flex w-22 flex-col items-center rounded-2xl border-4 bg-white px-1 pt-1 pb-1.5 shadow-sm sm:w-28 short:w-full ${
                    on ? "border-amber-400 bg-amber-50" : "border-white"
                  }`}
                >
                  {thumbOf(i.id) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbOf(i.id)} alt="" className={`size-16 sm:size-20 short:size-12 ${locked ? "opacity-40 grayscale" : ""}`} draggable={false} />
                  ) : (
                    <span className="grid size-16 place-items-center text-3xl sm:size-20 short:size-12" aria-hidden>
                      <Icon3D e={(SHELVES.find((s) => s.slots.includes(i.slot))?.icon) ?? ""} />
                    </span>
                  )}
                  <span className="text-center text-sm leading-tight font-extrabold text-slate-700 sm:text-base short:text-xs">{mode === "vi" ? i.vi : i.en}</span>
                  {showMeaning && <span className="text-center text-xs leading-tight font-bold text-slate-400 short:hidden">{mode === "vi" ? i.en : i.vi}</span>}
                  {locked && (
                    <span className="absolute top-6 left-1/2 -translate-x-1/2 text-2xl sm:top-8" aria-hidden>
                      <Icon3D e="🔒" />
                    </span>
                  )}
                  {fresh && (
                    <span className="absolute -top-2 -left-1 rounded-full bg-pink-500 px-1.5 text-xs font-extrabold text-white shadow" aria-hidden>
                      <Icon3D e="✨" />
                    </span>
                  )}
                  {heard.includes(i.id) && (
                    <span className="absolute top-0.5 right-1 text-xs" aria-hidden>
                      <Icon3D e="⭐" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Vietnamese for the word on the card (a wardrobe item, a friend or a body part). */
function wordVi(en: string): string {
  return [...WARDROBE, ...FRIENDS, ...BODY_PARTS.words].find((w) => w.en === en)?.vi ?? "";
}
