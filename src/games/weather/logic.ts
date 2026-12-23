import type { PlayLevel } from "@/game-engine/types";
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

export function buildWeatherRounds(cfg: WeatherConfig, rng: Rng = Math.random): WeatherRound[] {
  const order: string[] = [];
  while (order.length < cfg.rounds) order.push(...shuffle(WEATHERS.map((x) => x.id), rng));
  return order.slice(0, cfg.rounds).map((id) => {
    const weather = WEATHERS.find((x) => x.id === id)!;
    const answers = sample(weather.items, Math.min(cfg.answers, weather.items.length), rng).map((i) => i.id);
    const others = WEATHERS.filter((x) => x.id !== id).flatMap((x) => x.items).filter((i) => !weather.alsoFits.includes(i.id));
    const wrong = sample(others, cfg.options - answers.length, rng).map((i) => i.id);
    return { weather: id, answers, options: shuffle([...answers, ...wrong], rng) };
  });
}
