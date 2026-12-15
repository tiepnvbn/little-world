export interface Animal {
  id: string;
  /** Placeholder art. Replace with illustrations in /public/images/animals. */
  emoji: string;
  name: string;
  /** Vietnamese onomatopoeia, spoken by TTS until real recordings exist. */
  sound: string;
  /** English name and sound, e.g. { name: "dog", sound: "woof woof" }. */
  en: { name: string; sound: string };
  /** Real recording, played before the spoken question. Sources: public/sounds/animals/CREDITS.md */
  clip?: string;
}

export const ANIMALS: Animal[] = [
  { id: "dog", emoji: "🐶", name: "con chó", sound: "gâu gâu", en: { name: "dog", sound: "woof woof" }, clip: "/sounds/animals/dog.mp3" },
  { id: "cat", emoji: "🐱", name: "con mèo", sound: "meo meo", en: { name: "cat", sound: "meow meow" }, clip: "/sounds/animals/cat.mp3" },
  { id: "cow", emoji: "🐮", name: "con bò", sound: "ò ò, ụm bò", en: { name: "cow", sound: "moo" }, clip: "/sounds/animals/cow.mp3" },
  { id: "duck", emoji: "🦆", name: "con vịt", sound: "cạp cạp", en: { name: "duck", sound: "quack quack" }, clip: "/sounds/animals/duck.mp3" },
  { id: "pig", emoji: "🐷", name: "con lợn", sound: "ụt ịt", en: { name: "pig", sound: "oink oink" }, clip: "/sounds/animals/pig.mp3" },
  { id: "rooster", emoji: "🐓", name: "con gà trống", sound: "ò ó o", en: { name: "rooster", sound: "cock-a-doodle-doo" }, clip: "/sounds/animals/rooster.mp3" },
  { id: "chick", emoji: "🐤", name: "con gà con", sound: "chíp chíp", en: { name: "chick", sound: "cheep cheep" }, clip: "/sounds/animals/chick.mp3" },
  { id: "frog", emoji: "🐸", name: "con ếch", sound: "ộp ộp", en: { name: "frog", sound: "ribbit ribbit" }, clip: "/sounds/animals/frog.mp3" },
  { id: "sheep", emoji: "🐑", name: "con cừu", sound: "be be", en: { name: "sheep", sound: "baa baa" }, clip: "/sounds/animals/sheep.mp3" },
  { id: "horse", emoji: "🐴", name: "con ngựa", sound: "hí hí", en: { name: "horse", sound: "neigh" }, clip: "/sounds/animals/horse.mp3" },
  { id: "bee", emoji: "🐝", name: "con ong", sound: "vo ve", en: { name: "bee", sound: "buzz buzz" }, clip: "/sounds/animals/bee.mp3" },
  { id: "lion", emoji: "🦁", name: "con sư tử", sound: "gừ gừ, gầm", en: { name: "lion", sound: "roar" }, clip: "/sounds/animals/lion.mp3" },
];
