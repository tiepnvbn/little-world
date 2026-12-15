"use client";

/**
 * Keeping the web app up to date. The service worker already installs a new
 * version in the background whenever the browser checks sw.js; this adds a
 * daily check for apps left open for days, and a manual check for parents.
 * The page is only reloaded when a parent asks, never in the middle of a game.
 */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "dev";
export const BUILT_AT = process.env.NEXT_PUBLIC_BUILT_AT ?? "";

const LAST_CHECK = "lw:v1:update-check";
const DAY = 24 * 60 * 60 * 1000;

export type UpdateStatus = "latest" | "available" | "offline";

async function registration(): Promise<ServiceWorkerRegistration | undefined> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return undefined;
  return navigator.serviceWorker.getRegistration();
}

/** Asks the server for the newest version and starts downloading it if it differs. */
export async function checkForUpdate(): Promise<UpdateStatus> {
  let latest: string;
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return "offline";
    latest = ((await res.json()) as { version?: string }).version ?? "";
  } catch {
    return "offline";
  }
  try {
    localStorage.setItem(LAST_CHECK, String(Date.now()));
  } catch {
    /* private mode */
  }
  if (!latest || latest === APP_VERSION) return "latest";
  const reg = await registration();
  await reg?.update().catch(() => {});
  return "available";
}

/** Once a day at most: check, and let the new version download in the background. */
export async function dailyCheck(now = Date.now()): Promise<void> {
  let last = 0;
  try {
    last = Number(localStorage.getItem(LAST_CHECK)) || 0;
  } catch {
    /* private mode */
  }
  if (now - last < DAY) return;
  await checkForUpdate();
}

/** Waits (up to 20 s) for the new service worker to take over, then reloads. */
export async function applyUpdate(): Promise<void> {
  const reg = await registration();
  if (reg) {
    await reg.update().catch(() => {});
    const worker = reg.installing ?? reg.waiting;
    if (worker) {
      await new Promise<void>((resolve) => {
        const t = setTimeout(resolve, 20000);
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          clearTimeout(t);
          resolve();
        });
      });
    }
  }
  location.reload();
}

/** "15/12/2026" for the build date, or "" in development. */
export function builtDate(): string {
  if (!BUILT_AT) return "";
  const d = new Date(BUILT_AT);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("vi-VN");
}
