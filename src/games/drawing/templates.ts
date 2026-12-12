function petals() {
  const parts: string[] = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const cx = 50 + 15 * Math.cos(a);
    const cy = 36 + 15 * Math.sin(a);
    parts.push(`M${(cx - 11).toFixed(1)} ${cy.toFixed(1)} a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0`);
  }
  return parts.join(" ");
}

export interface DrawTemplate {
  id: string;
  name: string;
  en: string;
  icon: string;
  /** Outline path in a 100×100 box; empty for a blank page. */
  d: string;
}

/** Original line-art outlines for colouring. */
export const TEMPLATES: DrawTemplate[] = [
  { id: "blank", name: "Giấy trắng", en: "Blank page", icon: "📄", d: "" },
  {
    id: "sun",
    name: "Ông mặt trời", en: "Sunny sun",
    icon: "☀️",
    d: "M32 50 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M50 8 v16 M50 76 v16 M8 50 h16 M76 50 h16 M20 20 l11 11 M69 69 l11 11 M80 20 l-11 11 M31 69 l-11 11 M43 46 v1 M57 46 v1 M43 56 q7 6 14 0",
  },
  {
    id: "fish",
    name: "Chú cá", en: "Little fish",
    icon: "🐟",
    d: "M12 50 C24 26 60 24 72 50 C60 76 24 74 12 50 Z M72 50 L92 32 L92 68 Z M26 46 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M44 32 q8 18 0 36",
  },
  {
    id: "house",
    name: "Ngôi nhà", en: "House",
    icon: "🏠",
    d: "M14 46 L50 16 L86 46 Z M22 46 V88 H78 V46 M42 88 V64 H58 V88 M28 54 h12 v12 h-12 z M60 54 h12 v12 h-12 z M8 88 H92",
  },
  {
    id: "flower",
    name: "Bông hoa", en: "Flower",
    icon: "🌼",
    d: `${petals()} M42 36 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M50 59 V94 M50 80 q16 -14 24 -4 q-10 12 -24 4 M50 86 q-14 -12 -22 -4 q10 10 22 4`,
  },
  {
    id: "butterfly",
    name: "Con bướm", en: "Butterfly",
    icon: "🦋",
    d: "M50 32 V76 M50 32 l-7 -12 M50 32 l7 -12 M47 42 C30 14 6 22 12 44 C16 56 36 56 47 50 Z M53 42 C70 14 94 22 88 44 C84 56 64 56 53 50 Z M47 54 C34 58 18 72 28 84 C38 90 47 72 47 60 Z M53 54 C66 58 82 72 72 84 C62 90 53 72 53 60 Z",
  },
];

export const LINE_WIDTH = 2.2; // in template units
