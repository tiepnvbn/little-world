import { lunarToSolar } from "./lunar";

/**
 * Looks for the home screen and album. Parents pick one; around holidays the
 * app switches to the holiday look by itself and back to the parent's pick
 * afterwards. A parent can turn that off, or switch back for one holiday.
 */
export type ThemeId = "sunny" | "ocean" | "garden" | "space" | "christmas" | "newyear" | "tet" | "midautumn" | "childrensday";

export type DecoMotion = "fall" | "rise" | "twinkle";

export interface AppTheme {
  id: ThemeId;
  /** Parent-facing name (Vietnamese). */
  label: string;
  icon: string;
  /** CSS background of the screen. */
  bg: string;
  /** Plain colour behind everything (overscroll, browser bars). */
  base: string;
  /** Headings and small text drawn straight on the background. */
  ink: string;
  inkSoft: string;
  /** Frame colour of cards (white on most looks). */
  border: string;
  /** Little things that float over the background; empty for none. */
  deco: string[];
  motion: DecoMotion;
  /** Holiday wish on the home screen. */
  greeting?: { vi: string; en: string };
  /** When it switches on by itself (parent-facing). */
  season?: string;
}

const SUNNY_BG =
  "radial-gradient(circle at 20% 0%,#FFF1C9 0,transparent 45%),radial-gradient(circle at 100% 30%,#DDEBFF 0,transparent 40%),linear-gradient(#FFF8EE,#FDEFF6)";

export const THEMES: AppTheme[] = [
  { id: "sunny", label: "Nắng ấm", icon: "☀️", bg: SUNNY_BG, base: "#FFF8EE", ink: "#475569", inkSoft: "#64748B", border: "#FFFFFF", deco: [], motion: "twinkle" },
  {
    id: "ocean",
    label: "Biển xanh",
    icon: "🐳",
    bg: "radial-gradient(circle at 15% 0%,#D3F2FF 0,transparent 45%),radial-gradient(circle at 100% 40%,#D8FFF1 0,transparent 40%),linear-gradient(#EEF9FF,#E4F1FF)",
    base: "#EEF9FF", ink: "#0F4C75", inkSoft: "#2B6A94", border: "#FFFFFF",
    deco: ["🫧", "🐠", "🫧", "🐟"],
    motion: "rise",
  },
  {
    id: "garden",
    label: "Vườn hoa",
    icon: "🌷",
    bg: "radial-gradient(circle at 15% 0%,#E2F8D4 0,transparent 45%),radial-gradient(circle at 100% 35%,#FFE1EE 0,transparent 40%),linear-gradient(#F6FCEE,#FFF3F7)",
    base: "#F6FCEE", ink: "#3F6212", inkSoft: "#4D7C0F", border: "#FFFFFF",
    deco: ["🦋", "🌷", "🐝", "🌼"],
    motion: "twinkle",
  },
  {
    id: "space",
    label: "Vũ trụ",
    icon: "🚀",
    bg: "radial-gradient(circle at 80% 5%,#3B3F8F 0,transparent 40%),radial-gradient(circle at 5% 45%,#4C2A7A 0,transparent 40%),linear-gradient(#1B2152,#2A1F55)",
    base: "#1B2152",
    ink: "#F1F5F9",
    inkSoft: "#CBD5E1",
    border: "#C7D2FE",
    deco: ["⭐", "✨", "🪐", "⭐", "☄️", "✨"],
    motion: "twinkle",
  },
  {
    id: "christmas",
    label: "Giáng sinh",
    icon: "🎄",
    bg: "radial-gradient(circle at 15% 0%,#FFDCDC 0,transparent 45%),radial-gradient(circle at 100% 35%,#D6F2DD 0,transparent 42%),linear-gradient(#F4FBF6,#FFF0F0)",
    base: "#F4FBF6", ink: "#9F1239", inkSoft: "#B4233C", border: "#FFFFFF",
    deco: ["❄️", "❄️", "⛄", "🎁", "❄️", "⭐"],
    motion: "fall",
    greeting: { vi: "Giáng sinh vui vẻ!", en: "Merry Christmas!" },
    season: "1/12 – 27/12",
  },
  {
    id: "newyear",
    label: "Năm mới",
    icon: "🎆",
    bg: "radial-gradient(circle at 15% 0%,#FFF0B3 0,transparent 45%),radial-gradient(circle at 100% 35%,#E6DDFF 0,transparent 42%),linear-gradient(#FFFBEA,#F1ECFF)",
    base: "#FFFBEA", ink: "#6D28D9", inkSoft: "#7C3AED", border: "#FDE68A",
    deco: ["🎆", "✨", "🎉", "🎇", "✨", "🎈"],
    motion: "twinkle",
    greeting: { vi: "Chúc mừng năm mới!", en: "Happy New Year!" },
    season: "28/12 – 3/1",
  },
  {
    id: "tet",
    label: "Tết Nguyên Đán",
    icon: "🧧",
    bg: "radial-gradient(circle at 15% 0%,#FFD9CF 0,transparent 45%),radial-gradient(circle at 100% 35%,#FFF0A8 0,transparent 42%),linear-gradient(#FFF7E8,#FFE8E2)",
    base: "#FFF7E8", ink: "#B91C1C", inkSoft: "#C2410C", border: "#FCD34D",
    deco: ["🌸", "🌼", "🌸", "🧧", "🌼", "🏮"],
    motion: "fall",
    greeting: { vi: "Tết đến rồi! Chúc bé năm mới vui khỏe!", en: "Happy Lunar New Year!" },
    season: "2 tuần trước Tết – mùng 6",
  },
  {
    id: "midautumn",
    label: "Trung thu",
    icon: "🏮",
    bg: "radial-gradient(circle at 85% 0%,#FFE8A8 0,transparent 40%),radial-gradient(circle at 0% 40%,#E4E0FF 0,transparent 42%),linear-gradient(#FFF7E6,#EFEAFF)",
    base: "#FFF7E6", ink: "#9A3412", inkSoft: "#B45309", border: "#FDE68A",
    deco: ["🏮", "⭐", "🥮", "🏮", "🐇", "⭐"],
    motion: "rise",
    greeting: { vi: "Trung thu vui vẻ!", en: "Happy Mid-Autumn Festival!" },
    season: "mùng 1 – 16/8 âm lịch",
  },
  {
    id: "childrensday",
    label: "Ngày của bé 1/6",
    icon: "🎈",
    bg: "radial-gradient(circle at 15% 0%,#FFE0F0 0,transparent 45%),radial-gradient(circle at 100% 35%,#D9F0FF 0,transparent 42%),linear-gradient(#FFFBEF,#F0FBFF)",
    base: "#FFFBEF", ink: "#BE185D", inkSoft: "#DB2777", border: "#FFFFFF",
    deco: ["🎈", "🎈", "🎀", "🎈", "🧸", "🎈"],
    motion: "rise",
    greeting: { vi: "Chúc mừng ngày Quốc tế Thiếu nhi!", en: "Happy Children's Day!" },
    season: "25/5 – 1/6",
  },
];

export const DEFAULT_THEME: ThemeId = "sunny";

export function getTheme(id: ThemeId | string | undefined): AppTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/** A holiday that is on now; `key` names this year's one, so a parent can skip just it. */
export interface Season {
  theme: ThemeId;
  key: string;
}

const DAY = 86400000;
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const within = (d: Date, from: Date, to: Date) => d >= from && d <= to;

/** The holiday the given local date falls in, if any. Tết wins over the rest. */
export function seasonOn(date: Date): Season | null {
  const d = midnight(date);
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();

  // Tết: two weeks before mùng 1 until mùng 6. It can start in late January
  // of this year or (rarely) still be on from last year's lunar new year.
  for (const ly of [y, y + 1]) {
    const tet = lunarToSolar(1, 1, ly);
    if (within(d, new Date(tet.getTime() - 14 * DAY), new Date(tet.getTime() + 5 * DAY))) return { theme: "tet", key: `tet-${ly}` };
  }
  if (m === 12 && day >= 28) return { theme: "newyear", key: `newyear-${y + 1}` };
  if (m === 1 && day <= 3) return { theme: "newyear", key: `newyear-${y}` };
  if (m === 12 && day <= 27) return { theme: "christmas", key: `christmas-${y}` };
  if ((m === 5 && day >= 25) || (m === 6 && day === 1)) return { theme: "childrensday", key: `childrensday-${y}` };
  const moon = lunarToSolar(1, 8, y);
  if (within(d, moon, lunarToSolar(16, 8, y))) return { theme: "midautumn", key: `midautumn-${y}` };
  return null;
}

/** Holiday looks come and go by themselves; only everyday looks are kept as the parent's pick. */
export const isHolidayTheme = (id: ThemeId) => !!getTheme(id).season;

const dayOf = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** A holiday look the parent picked by hand: it lasts the day it was picked. */
export function holidayPickFor(theme: ThemeId, date: Date) {
  return { theme, day: dayOf(date) };
}

export interface ThemePrefs {
  /** The parent's last everyday look; the app comes back to it after every holiday. */
  theme: ThemeId;
  holidayPick: { theme: ThemeId; day: string } | null;
  /** Switch to holiday looks by themselves. */
  seasonal: boolean;
  /** A holiday (by key) the parent switched back from. */
  skipSeason: string | null;
}

/** The look to show: this holiday's, unless turned off or skipped, else the parent's pick. */
export function activeTheme(
  prefs: ThemePrefs,
  date: Date | null,
): { theme: AppTheme; season: Season | null; auto: boolean; base: AppTheme; picked: boolean } {
  const base = getTheme(isHolidayTheme(prefs.theme) ? DEFAULT_THEME : prefs.theme);
  const season = date ? seasonOn(date) : null;
  if (date && prefs.holidayPick && prefs.holidayPick.day === dayOf(date)) {
    return { theme: getTheme(prefs.holidayPick.theme), season, auto: false, base, picked: true };
  }
  const auto = !!season && prefs.seasonal && prefs.skipSeason !== season.key;
  return { theme: auto ? getTheme(season!.theme) : base, season, auto, base, picked: false };
}
