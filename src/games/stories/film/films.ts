import type { Shot } from "./kit";
import { DARK_SHOTS } from "./dark";
import { DOCTOR_SHOTS } from "./doctor";
import { DUCKLING_SHOTS } from "./duckling";
import { HANDS_SHOTS } from "./hands";
import { MARKET_SHOTS } from "./market";
import { SEED_SHOTS } from "./seed";
import { SHARE_SHOTS } from "./share";

export interface Film {
  /** One shot for each page of the story. */
  shots: Shot[];
  /** The picture on the shelf: which shot, at what second. */
  poster: [shot: number, t: number];
}

/** The film of each story in ../data, by story id. */
export const FILMS: Record<string, Film> = {
  dark: { shots: DARK_SHOTS, poster: [3, 4.6] },
  share: { shots: SHARE_SHOTS, poster: [4, 2.6] },
  hands: { shots: HANDS_SHOTS, poster: [3, 2.6] },
  doctor: { shots: DOCTOR_SHOTS, poster: [2, 3.9] },
  market: { shots: MARKET_SHOTS, poster: [0, 5.6] },
  seed: { shots: SEED_SHOTS, poster: [4, 5] },
  duckling: { shots: DUCKLING_SHOTS, poster: [0, 5.6] },
};
