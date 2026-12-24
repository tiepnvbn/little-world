import type { Play, Scene } from "./play";
import { APPLES_SCENES } from "./apples";
import { BEDTIME_SCENES } from "./bedtime";
import { BIRTHDAY_SCENES } from "./birthday";
import { RAIN_SCENES } from "./rain";

export interface EpisodeFilm {
  /** One scene for each beat of the episode, in the same order. */
  scenes: Scene[];
  /** The picture on the shelf: which scene, and at what moment. */
  poster: [scene: number, play: Partial<Play>];
}

/** The pictures of each episode in ../data, by its id. */
export const EPISODE_FILMS: Record<string, EpisodeFilm> = {
  apples: { scenes: APPLES_SCENES, poster: [6, { t: 3.2 }] },
  rain: { scenes: RAIN_SCENES, poster: [4, { t: 4.4 }] },
  birthday: { scenes: BIRTHDAY_SCENES, poster: [10, { t: 2.2 }] },
  bedtime: { scenes: BEDTIME_SCENES, poster: [9, { t: 5 }] },
};
