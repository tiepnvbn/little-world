"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DOMAINS, GAMES, domainGames, isRecommended } from "@/game-engine/registry";
import { useProgress } from "@/game-engine/progress";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { useMinuteClock } from "@/game-engine/session";
import { recentId, useLastVisit } from "@/game-engine/lastVisit";
import { WORLD_GAME_IDS } from "@/game-engine/world";
import { cornerGames, setCameFrom, useJourney } from "@/game-engine/journey";
import { useLegContext } from "@/game-engine/useLeg";
import { roadmapShown, useRoadmap } from "@/services/parent/roadmap";
import { CALM, JOURNEY } from "@/services/comeback/lines";
import { TOGETHER_TEXT } from "@/games/together/data";
import { GameCard } from "./GameCard";
import { LoadingBear } from "./LoadingBear";
import { PageShell } from "./PageShell";
import { ParentCheck } from "./ParentGate";
import { useAppTheme } from "./Seasonal";
import { WorldMap } from "./WorldMap";
import { Icon3D } from "./Icon3D";

/** Games on one page: few enough to take in at a glance. */
const PAGE = 6;

/**
 * "Góc chơi": where the child picks freely. It starts with a handful of games and
 * grows with those met on the map (journey.ts), six to a page. The places of
 * "Thế giới của bé", watching with the bear and playing with Mum or Dad have their
 * buttons on top. A parent can have every game listed here instead.
 */
export function PlayCorner() {
  const settings = useSettings();
  const { child, showAllGames } = settings;
  const { t, ui, lang } = useI18n();
  const { theme } = useAppTheme();
  const reduce = useReducedMotion();
  const context = useLegContext();
  const progress = useProgress(child.id);
  const journey = useJourney(child.id);
  const minute = useMinuteClock();
  const recent = recentId(useLastVisit(), minute * 60000);
  const roadmap = roadmapShown(useRoadmap(child.id), child.age, lang);
  const [tab, setTab] = useState<"games" | "world">("games");
  const [page, setPage] = useState(0);

  useEffect(() => {
    void speakParts(t.line(JOURNEY.corner));
    // Once each time the corner opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pill = "kid-btn flex min-h-13 items-center gap-2 rounded-full border-4 border-white px-2.5 text-left text-sm leading-tight min-[380px]:text-base font-extrabold text-slate-700 shadow-md sm:min-h-16 sm:px-5 sm:text-xl short:min-h-10 short:px-2.5 short:text-sm";
  const tabButton = (id: typeof tab, icon: string, label: string) => (
    <button
      type="button"
      aria-pressed={tab === id}
      onClick={() => {
        unlockAudio();
        playSfx("pop");
        setTab(id);
      }}
      className={`${pill} ${tab === id ? "bg-violet-200" : "bg-white/70"}`}
    >
      <span className="text-2xl sm:text-3xl short:text-xl" aria-hidden>
        <Icon3D e={icon} />
      </span>
      {label}
    </button>
  );
  const door = (href: string, icon: string, label: string, hint?: string) => (
    <Link href={href} aria-label={hint} onClick={() => playSfx("pop")} className={`${pill} bg-white/70`}>
      <span className="text-2xl sm:text-3xl short:text-xl" aria-hidden>
        <Icon3D e={icon} />
      </span>
      {label}
    </Link>
  );

  let games = null;
  if (!context || !minute) games = <LoadingBear />;
  else if (showAllGames) games = <AllGames recent={recent} />;
  else {
    const { games: list, fresh } = cornerGames(journey, context);
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    const now = Math.min(page, pages - 1);
    const turn = (dir: 1 | -1) => (
      <button
        type="button"
        aria-label={dir > 0 ? ui.pageNext : ui.pageBack}
        disabled={dir > 0 ? now >= pages - 1 : now === 0}
        onClick={() => {
          playSfx("tap");
          setPage(now + dir);
        }}
        className="kid-btn grid size-14 place-items-center rounded-full bg-white text-2xl font-black text-slate-600 shadow-md disabled:opacity-30 sm:size-16 short:size-11"
      >
        {dir > 0 ? "▶" : "◀"}
      </button>
    );
    games = (
      <div className="flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3 short:flex-row-reverse short:items-center">
        <ul className="grid min-h-0 w-full flex-1 grid-cols-2 grid-rows-3 gap-x-3 gap-y-4 pt-2 sm:gap-6 landscape:grid-cols-3 landscape:grid-rows-2 short:h-full short:gap-3">
          {list.slice(now * PAGE, (now + 1) * PAGE).map((g) => (
            <li key={g.id} className="min-h-0">
              <GameCard game={g} progress={progress[g.id]} recent={recent === g.id} fresh={fresh.has(g.id)} shape="page" />
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <div className="flex shrink-0 items-center justify-center gap-5 short:flex-col-reverse short:gap-3">
            {turn(-1)}
            <span className="flex gap-2 short:flex-col" aria-hidden>
              {Array.from({ length: pages }, (_, i) => (
                <span key={i} className={`size-3 rounded-full ${i === now ? "bg-violet-500" : "bg-slate-300"}`} />
              ))}
            </span>
            {turn(1)}
          </div>
        )}
      </div>
    );
  }

  return (
    <PageShell title={ui.playCorner} home={ui.home} bg={theme.bg}>
      <nav className="grid w-full max-w-6xl shrink-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-3 short:flex-nowrap short:gap-2">
        {tabButton("games", "🧸", ui.games)}
        {tabButton("world", "🗺️", ui.world)}
        {door("/calm", "📺", lang === "en" ? "Watch with Bear" : "Xem cùng Gấu", lang === "en" ? CALM.intro.en : CALM.intro.vi)}
        {door("/together", "👨‍👩‍👧", lang === "en" ? "Play with Mum & Dad" : "Chơi cùng bố mẹ", lang === "en" ? TOGETHER_TEXT.intro.en : TOGETHER_TEXT.intro.vi)}
        {roadmap && door("/roadmap", "🎒", "12 tuần vào lớp 1")}
      </nav>
      {tab === "world" ? (
        <div className="min-h-0 w-full max-w-6xl flex-1 overflow-y-auto pt-3" onClickCapture={() => setCameFrom("/play")}>
          <WorldMap reducedMotion={reduce} />
        </div>
      ) : (
        games
      )}
    </PageShell>
  );
}

/** Every game by area (a parent's choice): best for the age first. */
function AllGames({ recent }: { recent: string | null }) {
  const { child, hideOutOfAge } = useSettings();
  const { lang } = useI18n();
  const progress = useProgress(child.id);
  const age = child.age;
  // Little ones (2–3) see only the games made for their age; a grown-up can open the rest.
  const [showOlder, setShowOlder] = useState(false);
  const [ask, setAsk] = useState(false);
  const corner = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id));
  const trim = age <= 3 && !hideOutOfAge && !showOlder;
  // "Ready for school" leads at five; younger children find it last.
  const domains = age >= 5 ? DOMAINS : [...DOMAINS.filter((d) => d.id !== "school"), ...DOMAINS.filter((d) => d.id === "school")];
  const all = domains.map((d) => ({ domain: d, games: domainGames(corner, d.id, age, hideOutOfAge) }));
  const older = trim ? all.reduce((n, r) => n + r.games.filter((g) => !isRecommended(g, age)).length, 0) : 0;
  const rows = all.map((r) => (trim ? { ...r, games: r.games.filter((g) => isRecommended(g, age)) } : r)).filter((r) => r.games.length);
  return (
    <div className="flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-5 overflow-y-auto px-1 pt-3 pb-4">
      {rows.map(({ domain, games }) => (
        <section key={domain.id} aria-label={lang === "en" ? domain.en : domain.vi} className="flex flex-col gap-3">
          <h2 className="theme-ink-soft flex items-center gap-2 text-lg font-extrabold text-slate-500 sm:text-xl">
            <span aria-hidden>
              <Icon3D e={domain.icon} />
            </span>{" "}
            {lang === "en" ? domain.en : domain.vi}
          </h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-6 landscape:grid-cols-3 lg:portrait:grid-cols-3 lg:landscape:grid-cols-5 short:gap-4">
            {games.map((g) => (
              <li key={g.id}>
                <GameCard game={g} progress={progress[g.id]} recent={recent === g.id} shape="list" />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {older > 0 && (
        <button type="button" onClick={() => setAsk(true)} className="mx-auto flex items-center gap-2 rounded-full bg-white/80 px-5 py-3 font-sans text-sm font-bold text-slate-500 shadow-sm">
          🔒 {lang === "en" ? `Games for older children (${older}) · for grown-ups` : `Trò cho bé lớn hơn (${older}) · dành cho bố mẹ mở`}
        </button>
      )}
      {ask && (
        <ParentCheck
          title={lang === "en" ? "Show the games for older children" : "Hiện các trò cho bé lớn hơn"}
          onPass={() => {
            setAsk(false);
            setShowOlder(true);
          }}
          onCancel={() => setAsk(false)}
        />
      )}
    </div>
  );
}
