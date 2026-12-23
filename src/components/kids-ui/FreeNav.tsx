import { Icon3D } from "./Icon3D";

export interface FreeNavLink {
  icon: string;
  /** Read by screen readers: where the button goes. */
  label: string;
}

/** ⏮ or ⏭ with the picture of the place it goes to. */
export function FreeNavButton({ dir, icon, label, onClick, className = "" }: FreeNavLink & { dir: "back" | "next"; onClick: () => void; className?: string }) {
  const next = dir === "next";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`kid-btn flex h-12 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-2xl shadow-md sm:h-16 sm:px-4 sm:text-3xl short:h-12 short:text-2xl ${next ? "bg-amber-400" : "bg-white"} ${className}`}
    >
      {!next && <span className="text-lg sm:text-xl" aria-hidden><Icon3D e="⏮" /></span>}
      <span aria-hidden><Icon3D e={icon} /></span>
      {next && <span className="text-lg sm:text-xl" aria-hidden><Icon3D e="⏭" /></span>}
    </button>
  );
}

/**
 * The ways out of free play (GameApi.setFreePlay), always in sight because nothing there
 * ends by itself. A row of its own on a narrow phone; wider screens have room in the header.
 */
export function FreeNav({ back, next, onBack, onNext, className = "" }: { back?: FreeNavLink; next?: FreeNavLink; onBack: () => void; onNext: () => void; className?: string }) {
  if (!back && !next) return null;
  return (
    <nav className={`flex shrink-0 items-center justify-between px-3 pb-2 ${className}`}>
      {back ? <FreeNavButton dir="back" {...back} onClick={onBack} /> : <span />}
      {next && <FreeNavButton dir="next" {...next} onClick={onNext} />}
    </nav>
  );
}
