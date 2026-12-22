// Every flat icon by its emoji, each a list of SVG shapes in a 128 x 128 box.
import animals from "./animals.mjs";
import nature from "./nature.mjs";
import food from "./food.mjs";
import things from "./things.mjs";
import people from "./people.mjs";
import places from "./places.mjs";
import signs from "./signs.mjs";
import extras from "./extras.mjs";

const icons = { ...animals, ...nature, ...food, ...things, ...people, ...places, ...signs, ...extras };

export default icons;
