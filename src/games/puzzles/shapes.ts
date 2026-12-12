function starPath(cx: number, cy: number, R: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
}

export interface Shape {
  id: string;
  name: string;
  en: string;
  /** SVG path in a 100×100 box. */
  d: string;
  color: string;
}

export const SHAPES: Shape[] = [
  { id: "circle", en: "circle", name: "hình tròn", d: "M8 50 a42 42 0 1 0 84 0 a42 42 0 1 0 -84 0 z", color: "#EF4444" },
  { id: "square", en: "square", name: "hình vuông", d: "M12 12 h76 v76 h-76 z", color: "#3B82F6" },
  { id: "triangle", en: "triangle", name: "hình tam giác", d: "M50 8 L94 88 L6 88 Z", color: "#22C55E" },
  { id: "star", en: "star", name: "ngôi sao", d: starPath(50, 54, 46, 19), color: "#FACC15" },
  { id: "heart", en: "heart", name: "trái tim", d: "M50 90 C20 68 6 52 6 33 C6 19 17 9 30 9 C40 9 46 15 50 23 C54 15 60 9 70 9 C83 9 94 19 94 33 C94 52 80 68 50 90 Z", color: "#F472B6" },
  { id: "rectangle", en: "rectangle", name: "hình chữ nhật", d: "M4 28 h92 v44 h-92 z", color: "#FB923C" },
  { id: "diamond", en: "diamond", name: "hình thoi", d: "M50 4 L92 50 L50 96 L8 50 Z", color: "#A855F7" },
  { id: "oval", en: "oval", name: "hình bầu dục", d: "M4 50 a46 30 0 1 0 92 0 a46 30 0 1 0 -92 0 z", color: "#14B8A6" },
];

export const shapeById = (id: string) => SHAPES.find((s) => s.id === id)!;
