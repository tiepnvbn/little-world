"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { playSfx } from "@/game-engine/audio";
import { SoundToggle } from "./SoundToggle";
import { Icon3D } from "./Icon3D";

/**
 * A full-screen kids page with a home button, a title and the sound button.
 * `scene` is a picture that fills the page behind everything; it can be tapped
 * wherever the content on top lets taps through (pointer-events-none).
 */
export function PageShell({ title, home, bg, extra, scene, children }: { title: string; home: string; bg: string; extra?: ReactNode; scene?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative flex h-dvh flex-col overflow-hidden" style={{ background: bg }}>
      {scene}
      <header className="relative flex shrink-0 items-center gap-3 px-3 py-2 sm:px-5 sm:py-3">
        <Link
          href="/"
          aria-label={home}
          onClick={() => playSfx("tap")}
          className="kid-btn grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-md sm:h-16 sm:w-16 sm:text-3xl"
        >
          <Icon3D e="🏠" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-center text-2xl font-extrabold text-slate-700 sm:text-3xl">{title}</h1>
        {extra}
        <SoundToggle className="shrink-0" />
      </header>
      <main className={`relative flex min-h-0 flex-1 flex-col items-center gap-3 px-4 pb-5 sm:gap-5 ${scene ? "pointer-events-none" : ""}`}>{children}</main>
    </div>
  );
}
