/** Pictures for the missing-piece game. Art is in SceneArt.tsx. */
export interface PuzzleScene {
  id: string;
  /** Groups of 3×3 cells (0–8, row by row) that look alike, mostly plain sky: one is never offered as a wrong piece for another. */
  alike?: number[][];
}

export const SCENES: PuzzleScene[] = [
  { id: "farm" },
  { id: "sea", alike: [[0, 1, 2]] },
  { id: "pond", alike: [[0, 1]] },
  { id: "garden" },
  { id: "fruits" },
  { id: "veggies" },
  { id: "night", alike: [[1, 2]] },
  { id: "snow", alike: [[6, 7, 8]] },
  { id: "rainbow", alike: [[1, 2], [6, 8]] },
  { id: "road" },
  { id: "space", alike: [[0, 3, 5, 6, 8]] },
  { id: "beach" },
  { id: "orchard" },
  { id: "home", alike: [[0, 2]] },
  { id: "birthday", alike: [[0, 3, 5]] },
  { id: "autumn", alike: [[0, 3]] },
];
