import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { WEATHERS } from "./data";

export interface WeatherConfig {
  rounds: number;
  options: number;
  /** Things to find for the weather (5-year-olds pick everything that fits). */
  answers: number;
}

export function weatherConfig(age: PlayLevel): WeatherConfig {
  return age <= 3 ? { rounds: 4, options: 3, answers: 1 } : age === 4 ? { rounds: 5, options: 4, answers: 1 } : age === 5 ? { rounds: 6, options: 5, answers: 2 } : { rounds: 8, options: 6, answers: 2 };
}

export interface WeatherRound {
  weather: string;
  answers: string[];
  options: string[];
}

const itemKey = (weather: string, item: string) => `${weather}/${item}`;
/** What a round is remembered by: what helped in this weather, then the weather. */
export const weatherKeys = (r: WeatherRound) => [...r.answers.map((a) => itemKey(r.weather, a)), r.weather];

export function buildWeatherRounds(cfg: WeatherConfig, rng: Rng = Math.random, asked: Asked = []): WeatherRound[] {
  const before = [...asked];
  return deal(WEATHERS, cfg.rounds, (x) => x.id, asked, rng).map((weather) => {
    const id = weather.id;
    // Rain comes back often, so each time something else keeps the child dry.
    const answers = deal(weather.items, Math.min(cfg.answers, weather.items.length), (i) => itemKey(id, i.id), before, rng).map((i) => i.id);
    before.push(...answers.map((a) => itemKey(id, a)));
    const others = WEATHERS.filter((x) => x.id !== id).flatMap((x) => x.items).filter((i) => !weather.alsoFits.includes(i.id));
    const wrong = sample(others, cfg.options - answers.length, rng).map((i) => i.id);
    return { weather: id, answers, options: shuffle([...answers, ...wrong], rng) };
  });
}
