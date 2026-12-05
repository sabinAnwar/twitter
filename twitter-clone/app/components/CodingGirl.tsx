// An original animated anime-style girl coding on her laptop (pure SVG + CSS,
// no images to download). She blinks, types, bobs her head, her coffee steams
// and little code symbols float up. The movements are small and calm, so they
// also play when the system's "reduce motion" setting is on.

const CSS = `
.cg-head { animation: cg-bob 3.2s ease-in-out infinite; transform-origin: 180px 200px; }
.cg-blink { transform-box: fill-box; transform-origin: center; animation: cg-blink 4.6s infinite; }
.cg-hand-l { animation: cg-type .3s ease-in-out infinite alternate; }
.cg-hand-r { animation: cg-type .3s ease-in-out infinite alternate-reverse; }
.cg-glow { opacity: .12; animation: cg-glow 2.2s ease-in-out infinite alternate; }
.cg-steam path { opacity: 0; animation: cg-steam 2.6s ease-in-out infinite; }
.cg-steam path:nth-child(2) { animation-delay: .9s; }
.cg-steam path:nth-child(3) { animation-delay: 1.7s; }
.cg-float { opacity: 0; animation: cg-float 4.8s ease-in-out infinite; }
.cg-float:nth-of-type(2) { animation-delay: 1.2s; }
.cg-float:nth-of-type(3) { animation-delay: 2.4s; }
.cg-float:nth-of-type(4) { animation-delay: 3.6s; }
.cg-leaf { transform-box: fill-box; transform-origin: bottom center; animation: cg-sway 3.6s ease-in-out infinite alternate; }
.cg-heart { transform-box: fill-box; transform-origin: center; animation: cg-pop 1.6s ease-in-out infinite; }
@keyframes cg-bob { 0%,100% { transform: rotate(0deg) translateY(0); } 50% { transform: rotate(-2.5deg) translateY(1.5px); } }
@keyframes cg-blink { 0%,93%,100% { transform: scaleY(1); } 96% { transform: scaleY(.1); } }
@keyframes cg-type { from { transform: translateY(0); } to { transform: translateY(-4px); } }
@keyframes cg-glow { from { opacity: .06; } to { opacity: .2; } }
@keyframes cg-steam { 0% { opacity: 0; transform: translateY(6px); } 30% { opacity: .75; } 100% { opacity: 0; transform: translateY(-16px); } }
@keyframes cg-float { 0% { opacity: 0; transform: translateY(12px); } 20%,75% { opacity: 1; } 100% { opacity: 0; transform: translateY(-26px); } }
@keyframes cg-sway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
@keyframes cg-pop { 0%,100% { transform: scale(1); } 50% { transform: scale(1.18); } }
`;

const HAIR = "#2b2140";
const SKIN = "#ffe2cf";
const HOODIE = "#7c6cf0";

export default function CodingGirl({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 300"
      role="img"
      aria-label="Animated anime girl coding on her laptop"
      className={`cg ${className}`}
    >
      <style>{CSS}</style>

      {/* soft background blob */}
      <circle cx="180" cy="160" r="128" style={{ fill: "var(--accent-soft)" }} />
      <circle cx="292" cy="70" r="20" fill="#f3e8ff" />
      <circle cx="62" cy="96" r="12" fill="#ffe4ec" />

      {/* floating code symbols */}
      <g fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="18">
        <text className="cg-float" x="60" y="150" fill="#2f7cf6">{"</>"}</text>
        <text className="cg-float" x="270" y="130" fill="#a259ff">{"{ }"}</text>
        <text className="cg-float" x="96" y="80" fill="#14b8a6">✓</text>
        <text className="cg-float" x="250" y="64" fill="#f43f5e">♥</text>
      </g>

      {/* plant */}
      <g transform="translate(58 214)">
        <path className="cg-leaf" d="M18 22 Q2 6 8 -14 Q20 0 18 22 Z" fill="#34c38f" />
        <path className="cg-leaf" d="M20 22 Q36 4 32 -18 Q18 -2 20 22 Z" fill="#22a06b" />
        <path className="cg-leaf" d="M19 22 Q14 -6 22 -26 Q28 -4 19 22 Z" fill="#4ade80" />
        <path d="M4 22 H36 L32 52 H8 Z" fill="#f59e7b" />
      </g>

      {/* long hair behind the body */}
      <g className="cg-head">
        <path d="M118 112 Q104 190 116 236 L244 236 Q256 190 242 112 Z" fill={HAIR} />
      </g>

      {/* body */}
      <path d="M126 262 Q128 204 180 200 Q232 204 234 262 Z" fill={HOODIE} />
      <path d="M166 202 L180 222 L194 202" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <rect x="171" y="184" width="18" height="20" rx="6" fill={SKIN} />

      {/* head */}
      <g className="cg-head">
        <ellipse cx="180" cy="132" rx="52" ry="50" fill={SKIN} />
        {/* screen light on her face */}
        <ellipse className="cg-glow" cx="180" cy="146" rx="46" ry="34" fill="#7fb2ff" />

        {/* eyes */}
        <g className="cg-blink">
          <ellipse cx="161" cy="140" rx="9.5" ry="12" fill="#3b2a63" />
          <ellipse cx="161" cy="143" rx="6" ry="7" fill="#6d4bd8" />
          <circle cx="158" cy="135" r="3.6" fill="#fff" />
          <circle cx="164" cy="146" r="1.6" fill="#fff" />
        </g>
        <g className="cg-blink">
          <ellipse cx="199" cy="140" rx="9.5" ry="12" fill="#3b2a63" />
          <ellipse cx="199" cy="143" rx="6" ry="7" fill="#6d4bd8" />
          <circle cx="196" cy="135" r="3.6" fill="#fff" />
          <circle cx="202" cy="146" r="1.6" fill="#fff" />
        </g>
        <path d="M149 127 Q160 120 172 126" fill="none" stroke={HAIR} strokeWidth="3" strokeLinecap="round" />
        <path d="M188 126 Q200 120 211 127" fill="none" stroke={HAIR} strokeWidth="3" strokeLinecap="round" />

        {/* round glasses */}
        <g fill="none" stroke="#4b3f72" strokeWidth="2.6">
          <circle cx="161" cy="140" r="16" />
          <circle cx="199" cy="140" r="16" />
          <path d="M177 139 Q180 136 183 139" />
        </g>

        {/* blush + smile */}
        <ellipse cx="146" cy="160" rx="8" ry="4.5" fill="#ff8fa8" opacity=".55" />
        <ellipse cx="214" cy="160" rx="8" ry="4.5" fill="#ff8fa8" opacity=".55" />
        <path d="M173 162 Q180 169 187 162" fill="none" stroke="#c2416b" strokeWidth="2.6" strokeLinecap="round" />

        {/* bangs and side locks */}
        <path
          d="M126 132 Q122 76 180 74 Q238 76 234 132 Q224 104 204 98 Q200 116 184 102 Q174 118 158 102 Q144 112 126 132 Z"
          fill={HAIR}
        />
        <path d="M128 118 Q118 170 126 204 Q140 168 140 126 Z" fill={HAIR} />
        <path d="M232 118 Q242 170 234 204 Q220 168 220 126 Z" fill={HAIR} />
        {/* hair shine + a little heart clip */}
        <path d="M150 88 Q166 80 184 82" fill="none" stroke="#5b4a86" strokeWidth="3" strokeLinecap="round" />
        <path
          className="cg-heart"
          d="M222 96 c-3 -5 -10 -3 -9 3 c1 4 9 9 9 9 s8 -5 9 -9 c1 -6 -6 -8 -9 -3 z"
          fill="#ff5c8a"
        />
      </g>

      {/* arms + typing hands */}
      <g className="cg-hand-l">
        <path d="M140 222 Q116 236 122 256" fill="none" stroke={HOODIE} strokeWidth="17" strokeLinecap="round" />
        <ellipse cx="124" cy="258" rx="10" ry="8" fill={SKIN} />
      </g>
      <g className="cg-hand-r">
        <path d="M220 222 Q244 236 238 256" fill="none" stroke={HOODIE} strokeWidth="17" strokeLinecap="round" />
        <ellipse cx="236" cy="258" rx="10" ry="8" fill={SKIN} />
      </g>

      {/* laptop (we see the back of the lid) */}
      <rect x="128" y="196" width="104" height="66" rx="9" fill="#d5deec" />
      <rect x="128" y="196" width="104" height="66" rx="9" fill="none" stroke="#b8c5da" strokeWidth="2" />
      <text x="180" y="236" textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="16" fill="#2f7cf6">
        {"</>"}
      </text>
      <path d="M104 262 H256 L270 274 H90 Z" fill="#b8c5da" />

      {/* desk */}
      <rect x="40" y="272" width="280" height="12" rx="6" fill="#c9a37a" />

      {/* coffee */}
      <g transform="translate(276 238)">
        <g className="cg-steam" fill="none" stroke="#9aa8bd" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 -4 q-4 -6 0 -12 q4 -6 0 -12" />
          <path d="M14 -4 q-4 -6 0 -12 q4 -6 0 -12" />
          <path d="M22 -4 q-4 -6 0 -12 q4 -6 0 -12" />
        </g>
        <rect x="0" y="4" width="28" height="30" rx="6" fill="#ff8fa3" />
        <path d="M28 12 q12 0 10 10 q-2 8 -10 6" fill="none" stroke="#ff8fa3" strokeWidth="4" />
        <path d="M8 18 c-2 -3 2 -6 4 -3 c2 -3 6 0 4 3 l-4 4 z" fill="#fff" />
      </g>
    </svg>
  );
}
