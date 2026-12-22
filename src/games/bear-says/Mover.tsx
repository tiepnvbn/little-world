import { FIG_ORIGIN, FOREARM, HIP_L, HIP_R, MOVE_ANIMS, SHOULDER_L, SHOULDER_R, SIDE_ANIMS, SIDE_HIP, SIDE_SHOULDER, THIGH, UPPER_ARM, UPPER_ORIGIN, moveCss, sideCss } from "./moves-anim";

// Built once per page: the keyframes for all moves are small (a few KB).
let css: string | null = null;
const getCss = () => (css ??= `${moveCss()}\n${sideCss()}`);

const SKIN = "#FFD3AE";
const SHIRT = "#FF9F2E";
const PANTS = "#3B82F6";
const SHOE = "#FF6B57";
const HAIR = "#5A3524";
const INK = "#4A2C20";
const CHEEK = "#FF8D8D";

/** Each moving part pivots at its joint: a translate to the joint, then the animated group, so rotation is about (0, 0). */
function Joint({ at, part, children }: { at: readonly [number, number]; part: string; children: React.ReactNode }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <g className={`mv-${part}`}>{children}</g>
    </g>
  );
}

function Arm({ side }: { side: "L" | "R" }) {
  return (
    <Joint at={side === "L" ? SHOULDER_L : SHOULDER_R} part={`arm${side}`}>
      <line x1={0} y1={0} x2={0} y2={UPPER_ARM} stroke={SHIRT} strokeWidth={13} strokeLinecap="round" />
      <Joint at={[0, UPPER_ARM]} part={`fore${side}`}>
        <line x1={0} y1={0} x2={0} y2={FOREARM - 4} stroke={SKIN} strokeWidth={10} strokeLinecap="round" />
        <circle cx={0} cy={FOREARM} r={7.5} fill={SKIN} stroke="#F0B283" strokeWidth={1.5} />
      </Joint>
    </Joint>
  );
}

function Leg({ side }: { side: "L" | "R" }) {
  const toe = side === "L" ? -5 : 5;
  return (
    <Joint at={side === "L" ? HIP_L : HIP_R} part={`leg${side}`}>
      <line x1={0} y1={0} x2={0} y2={THIGH} stroke={PANTS} strokeWidth={15} strokeLinecap="round" />
      <Joint at={[0, THIGH]} part={`shin${side}`}>
        <line x1={0} y1={0} x2={0} y2={THIGH - 4} stroke={PANTS} strokeWidth={13} strokeLinecap="round" />
        <ellipse cx={toe} cy={THIGH + 1} rx={11} ry={6} fill={SHOE} />
      </Joint>
    </Joint>
  );
}

/**
 * A child doing the move, drawn in SVG and moved by CSS keyframes, so the
 * little one can copy it. Stops on a clear pose when motion is reduced or the
 * game is paused.
 */
export function Mover({ move, paused, still, className }: { move: string; paused?: boolean; still?: boolean; className?: string }) {
  const side = SIDE_ANIMS[move];
  const anim = side ?? MOVE_ANIMS[move];
  const [ux, uy] = UPPER_ORIGIN;
  const [fx, fy] = FIG_ORIGIN;
  // A held pose for reduced motion: the key pose of the move (sitting, bent over, or the first move pose).
  const holdAt = side ? 2 : 1;
  const hold = anim ? -(anim.secs * Math.min(1, holdAt / (anim.poses.length - 1))) : 0;
  const style = { ["--mv-delay" as string]: still ? `${hold}s` : "0s", ["--mv-state" as string]: still || paused ? "paused" : "running" };
  if (side)
    return (
      <svg viewBox="0 -24 200 264" className={`mover-${move} ${className ?? ""}`} style={style} aria-hidden>
        <style>{getCss()}</style>
        <SideFigure />
      </svg>
    );
  return (
    <svg
      viewBox="0 -24 200 264"
      className={`mover-${move} ${className ?? ""}`}
      style={style}
      aria-hidden
    >
      <style>{getCss()}</style>
      <ellipse cx={100} cy={232} rx={46} ry={6} fill="#000" opacity={0.08} />
      <g transform={`translate(${fx} ${fy})`}>
        <g className="mv-fig">
          <g transform={`translate(${-fx} ${-fy})`}>
            <Leg side="L" />
            <Leg side="R" />
            <g transform={`translate(${ux} ${uy})`}>
              <g className="mv-upper">
                <g transform={`translate(${-ux} ${-uy})`}>
                  {/* Body */}
                  <rect x={78} y={96} width={44} height={70} rx={18} fill={SHIRT} />
                  <circle cx={100} cy={124} r={6} fill="#FDE68A" />
                  {/* Head */}
                  <rect x={94} y={88} width={12} height={12} fill={SKIN} />
                  <circle cx={70} cy={68} r={7} fill={SKIN} />
                  <circle cx={130} cy={68} r={7} fill={SKIN} />
                  <circle cx={100} cy={64} r={30} fill={SKIN} />
                  {/* The same tufted hair and dot eyes as the boy in the action pictures. */}
                  <path d="M69 66 C64 40 82 29 100 29 C118 29 136 40 131 66 C128 57 124 51 117 45 C106 55 84 57 69 66Z" fill={HAIR} />
                  <path d="M100 30 q2 -8 9 -7 M96 30 q-2 -6 -8 -6" stroke={HAIR} strokeWidth={4} fill="none" strokeLinecap="round" />
                  <ellipse cx={89} cy={67} rx={3.6} ry={4.5} fill={INK} />
                  <ellipse cx={111} cy={67} rx={3.6} ry={4.5} fill={INK} />
                  <circle cx={90.2} cy={65.2} r={1.4} fill="#FFFFFF" />
                  <circle cx={112.2} cy={65.2} r={1.4} fill="#FFFFFF" />
                  <ellipse cx={80} cy={76} rx={5.4} ry={3.8} fill={CHEEK} opacity={0.6} />
                  <ellipse cx={120} cy={76} rx={5.4} ry={3.8} fill={CHEEK} opacity={0.6} />
                  <path d="M92 78 q8 8 16 0" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
                  <Joint at={[100, 82]} part="mouth">
                    <ellipse cx={0} cy={0} rx={9} ry={8} fill="#A8323E" />
                    <ellipse cx={0} cy={4} rx={5} ry={3} fill="#FF8F8F" />
                  </Joint>
                  {/* Arms last, so hands can cover the eyes. */}
                  <Arm side="L" />
                  <Arm side="R" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

function SideLeg({ back }: { back?: boolean }) {
  const pants = back ? "#2563EB" : PANTS;
  return (
    <g transform={back ? "translate(-5 0)" : undefined}>
      <g className="sv-thigh">
        <line x1={0} y1={0} x2={0} y2={THIGH} stroke={pants} strokeWidth={15} strokeLinecap="round" />
        <g transform={`translate(0 ${THIGH})`}>
          <g className="sv-shin">
            <line x1={0} y1={0} x2={0} y2={THIGH - 4} stroke={pants} strokeWidth={13} strokeLinecap="round" />
            <ellipse cx={7} cy={THIGH + 1} rx={12} ry={6} fill={SHOE} />
          </g>
        </g>
      </g>
    </g>
  );
}

function SideArm({ back }: { back?: boolean }) {
  return (
    <g transform={`translate(${back ? -4 : 0} ${-SIDE_SHOULDER})`}>
      <g className="sv-arm">
        <line x1={0} y1={0} x2={0} y2={UPPER_ARM} stroke={back ? "#EE8A12" : SHIRT} strokeWidth={13} strokeLinecap="round" />
        <g transform={`translate(0 ${UPPER_ARM})`}>
          <g className="sv-fore">
            <line x1={0} y1={0} x2={0} y2={FOREARM - 4} stroke={SKIN} strokeWidth={10} strokeLinecap="round" />
            <circle cx={0} cy={FOREARM} r={7.5} fill={SKIN} stroke="#F0B283" strokeWidth={1.5} />
          </g>
        </g>
      </g>
    </g>
  );
}

/** The same child seen from the side, facing right. */
function SideFigure() {
  return (
    <>
      <ellipse cx={100} cy={232} rx={46} ry={6} fill="#000" opacity={0.08} />
      <g transform={`translate(${SIDE_HIP[0]} ${SIDE_HIP[1]})`}>
        <g className="sv-hip">
          <SideLeg back />
          <g className="sv-torso">
            <SideArm back />
            {/* Body and bottom */}
            <rect x={-15} y={-60} width={30} height={66} rx={14} fill={SHIRT} />
            <circle cx={-2} cy={2} r={13} fill={PANTS} />
            {/* Head, in profile */}
            <rect x={-5} y={-66} width={11} height={10} fill={SKIN} />
            <circle cx={4} cy={-86} r={26} fill={SKIN} />
            <circle cx={28} cy={-82} r={5} fill={SKIN} />
            <path d="M-22 -84 Q-24 -114 6 -113 Q28 -112 28 -96 Q14 -102 2 -98 Q-6 -94 -8 -80 Q-16 -78 -22 -84Z" fill={HAIR} />
            <circle cx={-6} cy={-84} r={5} fill={SKIN} stroke="#F0B283" strokeWidth={1.5} />
            <ellipse cx={16} cy={-87} rx={3.4} ry={4.3} fill={INK} />
            <circle cx={17.2} cy={-88.8} r={1.3} fill="#FFFFFF" />
            <ellipse cx={13} cy={-76} rx={5} ry={3.6} fill={CHEEK} opacity={0.6} />
            <path d="M18 -70 Q24 -68 27 -73" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
          <SideLeg />
          <g className="sv-torso">
            <SideArm />
          </g>
        </g>
      </g>
    </>
  );
}
