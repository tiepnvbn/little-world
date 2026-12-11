/** Progress through rounds, shown as dots (no numbers to read). */
export function RoundDots({ total, done, accent }: { total: number; done: number; accent: string }) {
  return (
    <div className="flex justify-center gap-2" aria-label={`Câu ${Math.min(done + 1, total)} trên ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className="h-4 w-4 rounded-full border-2 border-white shadow"
          style={{ background: i < done ? accent : "rgba(255,255,255,0.7)" }}
        />
      ))}
    </div>
  );
}
