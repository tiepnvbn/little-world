export interface Animal {
  id: string;
  /** Placeholder art. Replace with illustrations in /public/images/animals. */
  emoji: string;
  name: string;
  /** Vietnamese onomatopoeia, spoken by TTS until real recordings exist. */
  sound: string;
  /** Optional real recording, e.g. "/sounds/animals/dog.mp3". */
  clip?: string;
}

export const ANIMALS: Animal[] = [
  { id: "dog", emoji: "🐶", name: "con chó", sound: "gâu gâu" },
  { id: "cat", emoji: "🐱", name: "con mèo", sound: "meo meo" },
  { id: "cow", emoji: "🐮", name: "con bò", sound: "ò ò, ụm bò" },
  { id: "duck", emoji: "🦆", name: "con vịt", sound: "cạp cạp" },
  { id: "pig", emoji: "🐷", name: "con lợn", sound: "ụt ịt" },
  { id: "rooster", emoji: "🐓", name: "con gà trống", sound: "ò ó o" },
  { id: "chick", emoji: "🐤", name: "con gà con", sound: "chíp chíp" },
  { id: "frog", emoji: "🐸", name: "con ếch", sound: "ộp ộp" },
  { id: "sheep", emoji: "🐑", name: "con cừu", sound: "be be" },
  { id: "horse", emoji: "🐴", name: "con ngựa", sound: "hí hí" },
  { id: "bee", emoji: "🐝", name: "con ong", sound: "vo ve" },
  { id: "lion", emoji: "🦁", name: "con sư tử", sound: "gừ gừ, gầm" },
];
