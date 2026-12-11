import { Mascot } from "./Mascot";

export function LoadingBear() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4" role="status">
      <Mascot size={120} className="animate-bob" />
      <p className="text-2xl font-bold text-slate-600">Chờ một chút nhé…</p>
    </div>
  );
}
