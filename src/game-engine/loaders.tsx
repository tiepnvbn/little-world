"use client";

import dynamic from "next/dynamic";
import type { GameComponent } from "./types";
import { LoadingBear } from "@/components/kids-ui/LoadingBear";

/**
 * Lazy-loaded game components keyed by registry id. Each game is its own
 * chunk so the home screen stays light; the service worker caches them for
 * offline play.
 */

/** Most steps of the twelve-week path are cards on one shared screen. */
const PathCards = dynamic(() => import("@/games/path/PathCards"), { ssr: false, loading: () => <LoadingBear /> });

export const GAME_COMPONENTS: Record<string, GameComponent> = {
  peekaboo: dynamic(() => import("@/games/skills/HideGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "bring-it": dynamic(() => import("@/games/skills/GiveGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "red-light": dynamic(() => import("@/games/skills/LightGame"), { ssr: false, loading: () => <LoadingBear /> }),
  remember: dynamic(() => import("@/games/skills/PackGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "rule-switch": dynamic(() => import("@/games/skills/RuleGame"), { ssr: false, loading: () => <LoadingBear /> }),
  rhyme: dynamic(() => import("@/games/skills/RhymeGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "fair-share": dynamic(() => import("@/games/skills/ShareGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "calm-down": dynamic(() => import("@/games/skills/CalmDownGame"), { ssr: false, loading: () => <LoadingBear /> }),
  rhythm: dynamic(() => import("@/games/skills/BeatGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "mirror-art": dynamic(() => import("@/games/skills/MirrorGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "odd-one": dynamic(() => import("@/games/odd-one/OddOneOut"), { ssr: false, loading: () => <LoadingBear /> }),
  compare: dynamic(() => import("@/games/compare/CompareGame"), { ssr: false, loading: () => <LoadingBear /> }),
  feelings: dynamic(() => import("@/games/feelings/FeelingsGame"), { ssr: false, loading: () => <LoadingBear /> }),
  xylophone: dynamic(() => import("@/games/xylophone/Xylophone"), { ssr: false, loading: () => <LoadingBear /> }),
  dots: dynamic(() => import("@/games/dots/DotsGame"), { ssr: false, loading: () => <LoadingBear /> }),
  pairs: dynamic(() => import("@/games/pairs/PairsGame"), { ssr: false, loading: () => <LoadingBear /> }),
  sequence: dynamic(() => import("@/games/sequence/SequenceGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "vn-letters": dynamic(() => import("@/games/grade1/VnLetters"), { ssr: false, loading: () => <LoadingBear /> }),
  "tone-marks": dynamic(() => import("@/games/grade1/ToneMarks"), { ssr: false, loading: () => <LoadingBear /> }),
  "count-20": dynamic(() => import("@/games/grade1/Count20"), { ssr: false, loading: () => <LoadingBear /> }),
  stories: dynamic(() => import("@/games/stories/StoryBook"), { ssr: false, loading: () => <LoadingBear /> }),
  "read-words": dynamic(() => import("@/games/grade1/ReadWords"), { ssr: false, loading: () => <LoadingBear /> }),
  "add-take": dynamic(() => import("@/games/grade1/AddTake"), { ssr: false, loading: () => <LoadingBear /> }),
  speak: dynamic(() => import("@/games/speak/SpeakGame"), { ssr: false, loading: () => <LoadingBear /> }),
  episodes: dynamic(() => import("@/games/episodes/EpisodePlayer"), { ssr: false, loading: () => <LoadingBear /> }),
  "kind-choices": dynamic(() => import("@/games/explore/KindChoices"), { ssr: false, loading: () => <LoadingBear /> }),
  "sink-float": dynamic(() => import("@/games/explore/SinkFloat"), { ssr: false, loading: () => <LoadingBear /> }),
  jobs: dynamic(() => import("@/games/explore/Jobs"), { ssr: false, loading: () => <LoadingBear /> }),
  kitchen: dynamic(() => import("@/games/kitchen/Kitchen"), { ssr: false, loading: () => <LoadingBear /> }),
  habits: dynamic(() => import("@/games/habits/HabitsGame"), { ssr: false, loading: () => <LoadingBear /> }),
  weather: dynamic(() => import("@/games/weather/WeatherGame"), { ssr: false, loading: () => <LoadingBear /> }),
  position: dynamic(() => import("@/games/position/PositionGame"), { ssr: false, loading: () => <LoadingBear /> }),
  riddle: dynamic(() => import("@/games/riddle/RiddleGame"), { ssr: false, loading: () => <LoadingBear /> }),
  safety: dynamic(() => import("@/games/safety/SafetyGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "pop-bubbles": dynamic(() => import("@/games/toddler/PopBubblesGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "water-flowers": dynamic(() => import("@/games/toddler/WaterFlowersGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "roll-ball": dynamic(() => import("@/games/toddler/RollBallGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "comfort-friend": dynamic(() => import("@/games/toddler/ComfortGame"), { ssr: false, loading: () => <LoadingBear /> }),
  "bear-says": dynamic(() => import("@/games/bear-says/BearSaysGame"), { ssr: false, loading: () => <LoadingBear /> }),
  tracing: dynamic(() => import("@/games/tracing/TracingGame"), { ssr: false, loading: () => <LoadingBear /> }),
  sorting: dynamic(() => import("@/games/sorting/SortingGame"), { ssr: false, loading: () => <LoadingBear /> }),
  shadow: dynamic(() => import("@/games/shadow/ShadowMatch"), { ssr: false, loading: () => <LoadingBear /> }),
  pattern: dynamic(() => import("@/games/pattern/PatternGame"), { ssr: false, loading: () => <LoadingBear /> }),
  memory: dynamic(() => import("@/games/memory/MemoryCards"), { ssr: false, loading: () => <LoadingBear /> }),
  "animal-sounds": dynamic(() => import("@/games/animal-sounds/AnimalSounds"), { ssr: false, loading: () => <LoadingBear /> }),
  "color-matching": dynamic(() => import("@/games/color-matching/ColorMatching"), { ssr: false, loading: () => <LoadingBear /> }),
  counting: dynamic(() => import("@/games/counting/Counting"), { ssr: false, loading: () => <LoadingBear /> }),
  "shape-puzzle": dynamic(() => import("@/games/puzzles/ShapePuzzle"), { ssr: false, loading: () => <LoadingBear /> }),
  "missing-part": dynamic(() => import("@/games/picture-match/MissingPart"), { ssr: false, loading: () => <LoadingBear /> }),
  "two-halves": dynamic(() => import("@/games/picture-match/TwoHalves"), { ssr: false, loading: () => <LoadingBear /> }),
  "missing-piece": dynamic(() => import("@/games/picture-match/MissingPiece"), { ssr: false, loading: () => <LoadingBear /> }),
  drawing: dynamic(() => import("@/games/drawing/MagicDrawing"), { ssr: false, loading: () => <LoadingBear /> }),
  abc: dynamic(() => import("@/games/alphabet/AbcBoard"), { ssr: false, loading: () => <LoadingBear /> }),
  "find-letter": dynamic(() => import("@/games/alphabet/FindLetter"), { ssr: false, loading: () => <LoadingBear /> }),
  words: dynamic(() => import("@/games/english/WordCards"), { ssr: false, loading: () => <LoadingBear /> }),
  "word-quiz": dynamic(() => import("@/games/english/WordQuiz"), { ssr: false, loading: () => <LoadingBear /> }),
  blending: dynamic(() => import("@/games/english/Blending"), { ssr: false, loading: () => <LoadingBear /> }),
  songs: dynamic(() => import("@/games/songs/SingAlong"), { ssr: false, loading: () => <LoadingBear /> }),
  "dress-up": dynamic(() => import("@/games/dressup/DressUp"), { ssr: false, loading: () => <LoadingBear /> }),
  "body-parts": dynamic(() => import("@/games/vocab/body/BodyParts"), { ssr: false, loading: () => <LoadingBear /> }),
  "home-rooms": dynamic(() => import("@/games/vocab/home/HomeRooms"), { ssr: false, loading: () => <LoadingBear /> }),
  "home-day": dynamic(() => import("@/games/roleplay/home/DayAtHome"), { ssr: false, loading: () => <LoadingBear /> }),
  supermarket: dynamic(() => import("@/games/vocab/market/Supermarket"), { ssr: false, loading: () => <LoadingBear /> }),
  kindergarten: dynamic(() => import("@/games/vocab/school/Kindergarten"), { ssr: false, loading: () => <LoadingBear /> }),
  "school-day": dynamic(() => import("@/games/roleplay/school/SchoolDay"), { ssr: false, loading: () => <LoadingBear /> }),
  "park-day": dynamic(() => import("@/games/roleplay/park/ParkDay"), { ssr: false, loading: () => <LoadingBear /> }),
  "doctor-visit": dynamic(() => import("@/games/roleplay/doctor/DoctorVisit"), { ssr: false, loading: () => <LoadingBear /> }),
  park: dynamic(() => import("@/games/vocab/park/Park"), { ssr: false, loading: () => <LoadingBear /> }),
  clinic: dynamic(() => import("@/games/vocab/doctor/Clinic"), { ssr: false, loading: () => <LoadingBear /> }),
  "shopping-trip": dynamic(() => import("@/games/roleplay/shop/ShoppingTrip"), { ssr: false, loading: () => <LoadingBear /> }),
  "path-review": PathCards,
  "path-sound": PathCards,
  "path-build": PathCards,
  "path-math": PathCards,
  "path-story": PathCards,
  "path-check": PathCards,
  "path-test": PathCards,
  "path-write": dynamic(() => import("@/games/path/PathWrite"), { ssr: false, loading: () => <LoadingBear /> }),
};

/** Warm the chunks in idle time so every game works offline after one visit. */
export function preloadAllGames() {
  void import("@/games/path/PathCards");
  void import("@/games/path/PathWrite");
  void import("@/games/dressup/DressUp");
  void import("@/games/animal-sounds/AnimalSounds");
  void import("@/games/memory/MemoryCards");
  void import("@/games/pattern/PatternGame");
  void import("@/games/shadow/ShadowMatch");
  void import("@/games/sorting/SortingGame");
  void import("@/games/tracing/TracingGame");
  void import("@/games/odd-one/OddOneOut");
  void import("@/games/compare/CompareGame");
  void import("@/games/feelings/FeelingsGame");
  void import("@/games/xylophone/Xylophone");
  void import("@/games/dots/DotsGame");
  void import("@/games/pairs/PairsGame");
  void import("@/games/sequence/SequenceGame");
  void import("@/games/habits/HabitsGame");
  void import("@/games/stories/StoryBook");
  void import("@/games/episodes/EpisodePlayer");
  void import("@/games/speak/SpeakGame");
  void import("@/games/grade1/ReadWords");
  void import("@/games/grade1/AddTake");
  void import("@/games/explore/KindChoices");
  void import("@/games/explore/SinkFloat");
  void import("@/games/explore/Jobs");
  void import("@/games/kitchen/Kitchen");
  void import("@/games/grade1/VnLetters");
  void import("@/games/grade1/ToneMarks");
  void import("@/games/grade1/Count20");
  void import("@/games/weather/WeatherGame");
  void import("@/games/position/PositionGame");
  void import("@/games/riddle/RiddleGame");
  void import("@/games/safety/SafetyGame");
  void import("@/games/toddler/PopBubblesGame");
  void import("@/games/toddler/WaterFlowersGame");
  void import("@/games/toddler/RollBallGame");
  void import("@/games/toddler/ComfortGame");
  void import("@/games/skills/HideGame");
  void import("@/games/skills/GiveGame");
  void import("@/games/skills/LightGame");
  void import("@/games/skills/PackGame");
  void import("@/games/skills/RuleGame");
  void import("@/games/skills/RhymeGame");
  void import("@/games/skills/ShareGame");
  void import("@/games/skills/CalmDownGame");
  void import("@/games/skills/BeatGame");
  void import("@/games/skills/MirrorGame");
  void import("@/games/bear-says/BearSaysGame");
  void import("@/games/color-matching/ColorMatching");
  void import("@/games/counting/Counting");
  void import("@/games/puzzles/ShapePuzzle");
  void import("@/games/picture-match/MissingPart");
  void import("@/games/picture-match/TwoHalves");
  void import("@/games/picture-match/MissingPiece");
  void import("@/games/drawing/MagicDrawing");
  void import("@/games/alphabet/AbcBoard");
  void import("@/games/alphabet/FindLetter");
  void import("@/games/english/WordCards");
  void import("@/games/english/WordQuiz");
  void import("@/games/english/Blending");
  void import("@/games/songs/SingAlong");
  void import("@/games/vocab/body/BodyParts");
  void import("@/games/vocab/home/HomeRooms");
  void import("@/games/roleplay/home/DayAtHome");
  void import("@/games/vocab/market/Supermarket");
  void import("@/games/roleplay/shop/ShoppingTrip");
  void import("@/games/vocab/school/Kindergarten");
  void import("@/games/vocab/park/Park");
  void import("@/games/roleplay/school/SchoolDay");
  void import("@/games/roleplay/park/ParkDay");
  void import("@/games/roleplay/doctor/DoctorVisit");
  void import("@/games/vocab/doctor/Clinic");
}
