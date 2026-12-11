const COLORS = ["#FF8A5B", "#4D8DF7", "#F2B705", "#3FB466", "#9B5DE5", "#FF6FB5"];

/** Pure-CSS confetti. Not rendered at all when motion is reduced. */
export function Confetti({ count = 36 }: { count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const left = (i * 37) % 100;
        const delay = ((i * 13) % 20) / 20;
        const dur = 1.8 + ((i * 7) % 10) / 10;
        return (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${left}%`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${delay}s`,
              animationDuration: `${dur}s`,
              borderRadius: i % 3 === 0 ? "50%" : "3px",
            }}
          />
        );
      })}
    </div>
  );
}
