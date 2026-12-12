export interface Animal {
  id: string;
  /** Placeholder art. Replace with illustrations in /public/images/animals. */
  emoji: string;
  name: string;
  /** Vietnamese onomatopoeia, spoken by TTS until real recordings exist. */
  sound: string;
  /** English name and sound, e.g. { name: "dog", sound: "woof woof" }. */
  en: { name: string; sound: string };
  /** Optional real recording, e.g. "/sounds/animals/dog.mp3". */
  clip?: string;
}

export const ANIMALS: Animal[] = [
  { id: "dog", emoji: "🐶", name: "con chó", sound: "gâu gâu", en: { name: "dog", sound: "woof woof" } },
  { id: "cat", emoji: "🐱", name: "con mèo", sound: "meo meo", en: { name: "cat", sound: "meow meow" } },
  { id: "cow", emoji: "🐮", name: "con bò", sound: "ò ò, ụm bò", en: { name: "cow", sound: "moo" } },
  { id: "duck", emoji: "🦆", name: "con vịt", sound: "cạp cạp", en: { name: "duck", sound: "quack quack" } },
  { id: "pig", emoji: "🐷", name: "con lợn", sound: "ụt ịt", en: { name: "pig", sound: "oink oink" } },
  { id: "rooster", emoji: "🐓", name: "con gà trống", sound: "ò ó o", en: { name: "rooster", sound: "cock-a-doodle-doo" } },
  { id: "chick", emoji: "🐤", name: "con gà con", sound: "chíp chíp", en: { name: "chick", sound: "cheep cheep" } },
  { id: "frog", emoji: "🐸", name: "con ếch", sound: "ộp ộp", en: { name: "frog", sound: "ribbit ribbit" } },
  { id: "sheep", emoji: "🐑", name: "con cừu", sound: "be be", en: { name: "sheep", sound: "baa baa" } },
  { id: "horse", emoji: "🐴", name: "con ngựa", sound: "hí hí", en: { name: "horse", sound: "neigh" } },
  { id: "bee", emoji: "🐝", name: "con ong", sound: "vo ve", en: { name: "bee", sound: "buzz buzz" } },
  { id: "lion", emoji: "🦁", name: "con sư tử", sound: "gừ gừ, gầm", en: { name: "lion", sound: "roar" } },
];
