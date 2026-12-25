"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import type { GameProps } from "@/game-engine/types";
import { getSettings, useI18n } from "@/game-engine/settings";
import { playSfx, speakParts, type SpeechPart } from "@/game-engine/audio";
import { TapScene, type TapSceneHandle, type TapView } from "@/games/vocab/TapScene";
import { chooseFriend, kidLook, myFriendId, PLAYABLE } from "../avatar";
import { FriendFace, useCloset } from "@/components/kids-ui/Avatar";
import { outfitOf } from "@/games/dressup/wardrobe";
import { createShopWorld, SHOP_VIEWS, type ShopView } from "./shopWorld";
import {
  bagAnswer,
  buildShoppingList,
  COINS_ON_HAND,
  SHOP_ITEMS,
  shopEmoji,
  shopWord,
  TALK,
  TALK_VI,
  type Reply,
} from "./script";
import { E } from "@/voice/phrases-en";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const VIEW: TapView = {
  fit: [8.4, 5.4],
  center: [0, 0.55, 0.1],
  elevation: 0.62,
  yawRange: [-0.22, -0.22],
  startYaw: -0.22,
  step: 0,
  fixed: true,
  markTaps: false,
};

type Phase = "avatar" | "shop" | "checkout" | "talk" | "pay" | "done";

const VIEW_KEY = "lw-shop-view";
const VIEW_ICONS: Record<ShopView, { icon: string; vi: string; en: string }> = {
  overview: { icon: "🗺️", vi: "Nhìn cả siêu thị", en: "See the whole shop" },
  follow: { icon: "🎥", vi: "Đi theo bé", en: "Follow me" },
  eyes: { icon: "👀", vi: "Nhìn bằng mắt bé", en: "Through my eyes" },
};

/** The parent's last choice, or "follow" on small screens (the whole shop is too small there). */
function startView(): ShopView {
  try {
    const saved = localStorage.getItem(VIEW_KEY) as ShopView | null;
    if (saved && SHOP_VIEWS.includes(saved)) return saved;
  } catch {
    /* ignore */
  }
  return Math.min(window.innerWidth, window.innerHeight) < 600 ? "follow" : "overview";
}

interface Saved {
  list: string[];
  got: string[];
}

function savedFrom(saved: unknown): Saved | null {
  const s = saved as Partial<Saved> | null;
  const ids = SHOP_ITEMS.map((i) => i.id);
  if (!s || !Array.isArray(s.list) || !Array.isArray(s.got)) return null;
  if (!s.list.length || !s.list.every((id) => ids.includes(id))) return null;
  return { list: s.list, got: s.got.filter((id) => s.list!.includes(id)) };
}

/**
 * Role-play "Đi siêu thị cùng mẹ / Shopping with Mum": pick your character,
 * walk round the shop (tap the floor), put the things on mum's list in the
 * cart (tap them), then go to the checkout, answer the cashier by tapping
 * what to say, and pay by counting coins.
 */
export default function ShoppingTrip({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { t, ui, mode } = useI18n();
  const scene = useRef<TapSceneHandle>(null);
  const [resume] = useState(() => savedFrom(savedState));
  const [list] = useState<string[]>(() => resume?.list ?? buildShoppingList(age, Math.random, api.asked()));
  useEffect(() => api.markAsked(list), [api, list]);
  const [got, setGot] = useState<string[]>(() => resume?.got ?? []);
  const [me, setMe] = useState(myFriendId);
  const closet = useCloset();
  const [view, setView] = useState<ShopView>(startView);
  const [world] = useState(() => {
    const w = createShopWorld(kidLook(me), view);
    (resume?.got ?? []).forEach((id) => w.addToCart(id));
    return w;
  });
  const [phase, setPhase] = useState<Phase>(resume ? (resume.got.length === resume.list.length ? "checkout" : "shop") : "avatar");
  const [step, setStep] = useState(0);
  const [replies, setReplies] = useState<Reply[] | null>(null);
  const [said, setSaid] = useState<{ who: "cashier" | "kid"; key: keyof typeof TALK_VI; text: string } | null>(null);
  const [paid, setPaid] = useState(0);
  const busy = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);
  // Talk at the till goes on by itself, line after line: hold it while the game is paused.
  const waiting = useRef<(() => void)[]>([]);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) waiting.current.splice(0).forEach((go) => go());
  }, [paused]);
  const whenPlaying = () => (pausedRef.current ? new Promise<void>((go) => waiting.current.push(go)) : undefined);

  // While choosing a character, look at it up close; then use the chosen view.
  useEffect(() => {
    world.setView(phase === "avatar" ? "follow" : view);
  }, [world, phase, view]);

  const chooseView = (v: ShopView) => {
    playSfx("tap");
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* ignore */
    }
  };

  const price = list.length;
  const kidVoice = () => getSettings().voiceGender;
  const cashierVoice = () => (getSettings().voiceGender === "female" ? "male" : "female");
  const showMeaning = mode !== "en";
  /** Speaks, then tells whether the game is still open. Never waits more than 8 s (e.g. audio blocked). */
  const say = (parts: SpeechPart[]) =>
    Promise.race([speakParts(parts), new Promise<void>((r) => setTimeout(r, 8000))])
      .then(whenPlaying)
      .then(() => alive.current);

  // Opening line, once.
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => {
      if (phase === "avatar") void say(t.shopPick);
      else if (phase === "shop") void say(t.shopIntro(list.map(shopWord)));
      else if (phase === "checkout") void say(t.shopGotAll);
    }, 400);
    return () => clearTimeout(timer);
    // Only when opened or resumed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const chooseAvatar = (id: string) => {
    playSfx("tap");
    setMe(id);
    chooseFriend(id);
    world.setLook(kidLook(id));
  };

  const startShopping = () => {
    playSfx("whoosh");
    setPhase("shop");
    api.saveState({ list, got });
    void say([...t.shopIntro(list.map(shopWord)), ...t.shopWalk]);
  };

  const take = (id: string) => {
    const w = shopWord(id);
    if (!list.includes(id)) {
      playSfx("wrong");
      void say(t.shopNotNeeded(w));
      return;
    }
    if (got.includes(id)) {
      void say(t.vocabTap(w));
      return;
    }
    const next = [...got, id];
    setGot(next);
    world.addToCart(id);
    playSfx("correct");
    api.correct({ item: id });
    api.saveState({ list, got: next });
    if (next.length < list.length) {
      void say(t.vocabTap(w));
      return;
    }
    setPhase("checkout");
    void say(t.vocabTap(w)).then((ok) => {
      if (!ok) return;
      scene.current?.show("checkout");
      void say(t.shopGotAll);
    });
  };

  // ---- The talk at the till --------------------------------------------------
  const runStep = async (i: number) => {
    const s = TALK[i];
    if (!s) return;
    setStep(i);
    setReplies(null);
    setSaid({ who: "cashier", key: s.cashier, text: s.cashier === "pay" ? E.payCoins(price) : E.cashier[s.cashier] });
    if (!(await say(t.cashier(s.cashier, price, cashierVoice())))) return;
    if ("replies" in s) {
      setReplies(s.replies);
      if (i === 0 && mode !== "en") void say(t.shopReplyHint);
    } else if (s.action === "scan") {
      for (const id of list) {
        world.scan(id);
        playSfx("snap");
        if (!(await say(t.scanned(shopWord(id), cashierVoice())))) return;
      }
      void runStep(i + 1);
    } else if (s.action === "pay") {
      setPhase("pay");
      void say(t.shopPayHint);
    }
  };

  const goToCheckout = () => {
    if (busy.current) return;
    busy.current = true;
    playSfx("whoosh");
    world.walkToCheckout(() => {
      busy.current = false;
      world.unloadToBelt();
      setPhase("talk");
      api.clearState();
      void runStep(0);
    });
  };

  const answer = async (r: Reply) => {
    if (busy.current || paused) return;
    busy.current = true;
    playSfx("tap");
    setReplies(null);
    setSaid({ who: "kid", key: r.id, text: E.reply[r.id] });
    api.correct({ reply: r.id });
    const ok = await say(t.reply(r.id, kidVoice()));
    busy.current = false;
    if (!ok) return;
    const s = TALK[step];
    if (s.cashier === "bag") {
      const line = bagAnswer(r.id);
      setSaid({ who: "cashier", key: line, text: E.cashier[line] });
      if (!(await say(t.cashier(line, price, cashierVoice())))) return;
    }
    if (step === TALK.length - 1) {
      setPhase("done");
      setSaid(null);
      playSfx("tada");
      await say(t.shopDone);
      api.complete({ stars: 3 });
    } else {
      void runStep(step + 1);
    }
  };

  const payCoin = () => {
    if (phase !== "pay" || paid >= price || paused) return;
    const n = paid + 1;
    setPaid(n);
    playSfx("pop");
    void say(t.number(n)).then((ok) => {
      if (!ok || n < price) return;
      setPhase("talk");
      void runStep(step + 1);
    });
  };

  const onPart = (part: string, point: THREE.Vector3) => {
    if (paused || phase === "avatar" || phase === "talk" || phase === "pay" || phase === "done") return;
    if (busy.current) return;
    if (part === "floor") {
      playSfx("tap");
      world.walkTo(point);
    } else if (part === "checkout") {
      if (phase === "checkout") goToCheckout();
      else world.walkTo(point);
    } else if (SHOP_ITEMS.some((i) => i.id === part)) {
      playSfx("tap");
      world.walkToItem(part, () => take(part));
    }
  };

  const hint = (id: string) => {
    if (paused || phase !== "shop") return;
    scene.current?.show(id);
    void say(t.vocabTap(shopWord(id)));
  };

  const bubble = "rounded-3xl bg-white px-4 py-2 shadow-lg";

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4">
      {/* Mum's shopping list */}
      <div className="flex w-full max-w-4xl shrink-0 items-center gap-2 rounded-3xl bg-white px-2 py-2 shadow-md sm:px-3 short:py-1">
        <span className="hidden text-3xl sm:inline" aria-hidden>
          <Icon3D e="📝" />
        </span>
        {/* On a phone all the things fit side by side: one hidden off the edge would never be found. */}
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto sm:gap-2">
          {list.map((id) => {
            const done = got.includes(id);
            const w = shopWord(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => hint(id)}
                className={`kid-btn relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl border-4 px-0.5 py-1 sm:flex-none sm:flex-row sm:px-2 ${done ? "border-green-300 bg-green-50" : "border-amber-200 bg-amber-50"}`}
              >
                <span className="text-2xl sm:text-3xl" aria-hidden>
                  {shopEmoji(id)}
                </span>
                <span className="text-center leading-tight sm:text-left">
                  <span className="block text-xs font-extrabold text-slate-700 sm:text-lg">{w.en}</span>
                  {showMeaning && <span className="block text-xs font-bold text-slate-400 short:hidden">{w.vi}</span>}
                </span>
                {done && (
                  <span className="absolute right-1 top-0 text-xl text-green-600 sm:static" aria-hidden>
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <span className="hidden text-2xl sm:inline" aria-hidden>
          <Icon3D e="🛒" />
        </span>
        <span className="text-sm font-bold text-slate-400">
          {got.length}/{list.length}
        </span>
      </div>

      <TapScene ref={scene} build={world.build} view={VIEW} word={null} paused={paused} reducedMotion={reducedMotion} labels={ui} onPart={onPart}>
        {phase !== "avatar" && phase !== "done" && (
          <div className={`absolute flex flex-col gap-1 rounded-2xl bg-white/90 p-1 shadow-md ${phase === "talk" || phase === "pay" ? "top-24 right-3" : "top-3 right-3"}`}>
            {SHOP_VIEWS.map((v) => (
              <button
                key={v}
                type="button"
                aria-label={showMeaning ? VIEW_ICONS[v].vi : VIEW_ICONS[v].en}
                aria-pressed={view === v}
                onClick={() => chooseView(v)}
                className={`kid-btn grid size-11 place-items-center rounded-xl text-2xl sm:size-12 ${view === v ? "bg-amber-200" : "bg-transparent"}`}
              >
                <Icon3D e={VIEW_ICONS[v].icon} />
              </button>
            ))}
          </div>
        )}

        {phase === "avatar" && (
          <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-3 rounded-3xl bg-white/95 p-3 shadow-xl sm:inset-x-auto sm:left-1/2 sm:w-[28rem] sm:-translate-x-1/2 short:w-auto short:flex-row short:gap-2 short:p-2">
            {/* The friends from Tủ đồ, each in the clothes the child gave them. */}
            <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label={showMeaning ? "Bạn nhỏ" : "Friends"}>
              {PLAYABLE.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={me === f.id}
                  aria-label={showMeaning ? f.vi : f.en}
                  onClick={() => chooseAvatar(f.id)}
                  className={`kid-btn rounded-full border-4 bg-white p-0.5 shadow ${me === f.id ? "border-amber-400" : "border-slate-100"}`}
                >
                  <FriendFace friend={f} outfit={outfitOf(closet, f.id)} size={56} className="size-12 sm:size-14 short:size-11" />
                </button>
              ))}
            </div>
            <button type="button" onClick={startShopping} className="kid-btn rounded-full bg-orange-500 px-6 py-3 text-xl font-extrabold whitespace-nowrap text-white shadow-md short:px-4 short:text-lg">
              ▶ {showMeaning ? "Đi siêu thị!" : "Let's go!"}
            </button>
          </div>
        )}

        {phase === "checkout" && (
          <button
            type="button"
            onClick={goToCheckout}
            className="kid-btn absolute bottom-3 left-1/2 -translate-x-1/2 animate-bounce rounded-full bg-indigo-500 px-5 py-3 text-lg font-extrabold whitespace-nowrap text-white shadow-lg"
          >
            🛒 {showMeaning ? "Ra quầy thanh toán" : "Go to the checkout"}
          </button>
        )}

        {(phase === "talk" || phase === "pay") && said && (
          <div className={`absolute top-3 max-w-[80%] ${said.who === "cashier" ? "right-3" : "left-3"} ${bubble}`}>
            <span className="mr-1 text-2xl" aria-hidden>
              {said.who === "cashier" ? "🧑‍💼" : <FriendFace friend={kidLook(me).friend} outfit={outfitOf(closet, me)} size={32} className="inline size-8 align-middle" />}
            </span>
            <span className="text-lg font-extrabold text-slate-700 sm:text-xl">{said.text}</span>
            {showMeaning && (
              <span className="block text-sm font-bold text-slate-400">{said.key === "pay" ? `Của bé hết ${price} đồng xu nhé.` : TALK_VI[said.key]}</span>
            )}
          </div>
        )}

        {phase === "talk" && replies && (
          <div className="absolute inset-x-3 bottom-3 flex flex-wrap justify-center gap-3">
            {replies.map((r) => (
              <button key={r.id} type="button" onClick={() => void answer(r)} className={`kid-btn flex items-center gap-2 border-4 border-sky-200 ${bubble}`}>
                <span className="text-3xl" aria-hidden>
                  <Icon3D e={r.emoji} />
                </span>
                <span className="text-left">
                  <span className="block text-lg font-extrabold text-slate-700 sm:text-xl">{E.reply[r.id]}</span>
                  {showMeaning && <span className="block text-xs font-bold text-slate-400">{TALK_VI[r.id]}</span>}
                </span>
              </button>
            ))}
          </div>
        )}

        {phase === "pay" && (
          <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-2">
            <div className={`${bubble} text-lg font-extrabold text-slate-600`}>
              {Array.from({ length: price }, (_, i) => (
                <span key={i} className={`mx-0.5 inline-block size-7 rounded-full border-2 align-middle ${i < paid ? "border-amber-500 bg-amber-300" : "border-dashed border-slate-300"}`} />
              ))}
            </div>
            <div className="flex gap-2">
              {Array.from({ length: COINS_ON_HAND - paid }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label="Đồng xu"
                  onClick={payCoin}
                  className="kid-btn grid size-14 place-items-center rounded-full border-4 border-amber-500 bg-amber-300 text-xl font-extrabold text-amber-700 shadow-md sm:size-16"
                >
                  1
                </button>
              ))}
            </div>
          </div>
        )}
      </TapScene>
    </div>
  );
}
