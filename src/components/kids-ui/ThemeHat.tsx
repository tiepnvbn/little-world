import type { ThemeId } from "@/game-engine/themes";

/**
 * What Gấu Nhỏ and the child's avatar wear in each look: a Santa hat at
 * Christmas, a party hat at New Year, a lantern at Trung thu... Drawn in the
 * same 120 × 120 box as the faces, so it can sit inside their SVG or on top.
 */
export function ThemeHat({ id }: { id: ThemeId }) {
  switch (id) {
    case "christmas":
      return (
        <g>
          <path d="M26 40 Q34 2 74 4 Q98 6 108 26 L100 30 Q92 18 82 19 Q92 30 94 40 Z" fill="#E53950" />
          <path d="M40 12 Q60 2 80 8" stroke="#FF7A8A" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
          <rect x="20" y="33" width="80" height="14" rx="7" fill="#FFFFFF" />
          <circle cx="30" cy="40" r="3" fill="#E2E8F0" />
          <circle cx="56" cy="38" r="3" fill="#E2E8F0" />
          <circle cx="84" cy="41" r="3" fill="#E2E8F0" />
          <circle cx="105" cy="30" r="8" fill="#FFFFFF" />
        </g>
      );
    case "newyear":
      return (
        <g transform="rotate(-14 60 30)">
          <path d="M44 32 L60 -8 L76 32 Z" fill="#8B5CF6" />
          <path d="M50 17 L70 17 L72 22 L48 22 Z M55 4 L65 4 L66 8 L54 8 Z" fill="#FDE047" />
          <ellipse cx="60" cy="32" rx="17" ry="4" fill="#6D28D9" />
          <circle cx="60" cy="-9" r="6" fill="#F472B6" />
          <circle cx="54" cy="27" r="2" fill="#F472B6" />
          <circle cx="66" cy="12" r="2" fill="#22D3EE" />
        </g>
      );
    case "tet":
      return (
        <g>
          {/* khăn đóng: red turban with a gold band */}
          <path d="M24 42 Q22 12 60 12 Q98 12 96 42 Z" fill="#DC2626" />
          <path d="M26 30 Q60 20 94 30" stroke="#B91C1C" strokeWidth="3" fill="none" />
          <path d="M28 22 Q60 12 92 22" stroke="#B91C1C" strokeWidth="3" fill="none" />
          <rect x="22" y="36" width="76" height="9" rx="4.5" fill="#FBBF24" />
          {/* hoa mai */}
          <g transform="translate(96 34)">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-6" rx="4.5" ry="6.5" fill="#FDE047" stroke="#EAB308" strokeWidth="1" transform={`rotate(${a})`} />
            ))}
            <circle r="3" fill="#F97316" />
          </g>
        </g>
      );
    case "midautumn":
      return (
        <g>
          {/* star lantern on a stick */}
          <path d="M98 116 L110 64" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M110 40 L114.7 52.5 L128 53 L117.6 61.3 L121.3 74 L110 66.5 L98.7 74 L102.4 61.3 L92 53 L105.3 52.5 Z"
            fill="#EF4444"
            stroke="#FBBF24"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="110" cy="59" r="4" fill="#FDE68A" />
        </g>
      );
    case "childrensday":
      return (
        <g>
          <path d="M100 98 Q112 70 104 40" stroke="#94A3B8" strokeWidth="1.5" fill="none" />
          <ellipse cx="106" cy="22" rx="14" ry="17" fill="#F43F5E" />
          <ellipse cx="101" cy="16" rx="4" ry="6" fill="#FFFFFF" opacity="0.5" />
          <path d="M103 39 L109 39 L106 43 Z" fill="#E11D48" />
          {/* bow */}
          <path d="M60 22 L46 12 L46 32 Z M60 22 L74 12 L74 32 Z" fill="#38BDF8" />
          <circle cx="60" cy="22" r="5" fill="#0EA5E9" />
        </g>
      );
    case "ocean":
      return (
        <g>
          {/* sailor cap */}
          <ellipse cx="60" cy="22" rx="36" ry="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M34 24 L36 38 L84 38 L86 24 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="35" y="30" width="50" height="9" fill="#1D4ED8" />
          <path d="M60 18 v8 M56 22 h8 M55 24 q5 6 10 0" stroke="#1D4ED8" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    case "garden":
      return (
        <g>
          <path d="M22 40 Q60 14 98 40" stroke="#16A34A" strokeWidth="4" fill="none" />
          {[
            [26, 36, "#F472B6"],
            [42, 26, "#FDE047"],
            [60, 22, "#F87171"],
            [78, 26, "#A78BFA"],
            [94, 36, "#FB923C"],
          ].map(([x, y, c]) => (
            <g key={`${x}`} transform={`translate(${x} ${y})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx="0" cy="-5" r="4.2" fill={c as string} transform={`rotate(${a})`} />
              ))}
              <circle r="3" fill="#FEF08A" />
            </g>
          ))}
        </g>
      );
    case "space":
      return (
        <g>
          {/* astronaut helmet */}
          <circle cx="60" cy="64" r="55" fill="#BAE6FD" opacity="0.22" stroke="#E2E8F0" strokeWidth="6" />
          <path d="M26 44 Q34 22 56 16" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M60 9 V-2" stroke="#E2E8F0" strokeWidth="3" />
          <circle cx="60" cy="-4" r="4.5" fill="#F43F5E" />
        </g>
      );
    default:
      return null;
  }
}
