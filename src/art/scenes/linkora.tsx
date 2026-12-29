import { Head } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Type, type Key, type Span } from "../stage";

/* Claiming a page: the handle is checked, then reserved in one Firestore
   transaction so that two people can't take it, links are dragged into order, and
   the phone shows the result live in the app's own themes (colours from themes.ts).
   The profile is the demo one from the repo. */
export const seconds = 15;

const CLAIM = 2.6;
const DRAG = 7;
const END = 14.6;
const themes = [
  { name: "Aurora", stops: ["#164e63", "#0b1a2a", "#070711"], swatch: "#0ea5e9", from: 0 },
  { name: "Sunset", stops: ["#f97316", "#c026d3", "#2e1065"], swatch: "#e11d48", from: 9 },
  { name: "Ocean", stops: ["#0ea5e9", "#0f766e", "#062c3f"], swatch: "#14b8a6", from: 10.4 },
  { name: "Forest", stops: ["#0a5c2c", "#052e16", "#022c22"], swatch: "#16a34a", from: 11.8 },
];
const links = [
  { name: "Portfolio", from: 4.4 },
  { name: "YouTube", from: 5 },
  { name: "Shop", from: 5.6 },
];
const rowY = (i: number) => i * 22;
/* The third link is dragged to the top; the others make room. */
const order: Key[][] = [
  [[0, { y: rowY(0) }], [DRAG + 0.5, { y: rowY(0) }], [DRAG + 0.9, { y: rowY(1) }], [END, { y: rowY(1) }], [END + 0.01, { y: rowY(0) }]],
  [[0, { y: rowY(1) }], [DRAG + 0.3, { y: rowY(1) }], [DRAG + 0.7, { y: rowY(2) }], [END, { y: rowY(2) }], [END + 0.01, { y: rowY(1) }]],
  [[0, { y: rowY(2) }], [DRAG, { y: rowY(2) }], [DRAG + 1.1, { y: rowY(0) }], [END, { y: rowY(0) }], [END + 0.01, { y: rowY(2) }]],
];

const Scene = () => (
  <Stage seconds={seconds} still={9.8}>
    <defs>
      {themes.map(({ name, stops }) => (
        <linearGradient key={name} id={`linkora-${name}`} x1="0" y1="0" x2="0" y2="1">
          {stops.map((color, i) => (
            <stop key={color} offset={i / 2} stopColor={color} />
          ))}
        </linearGradient>
      ))}
    </defs>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "pick a handle"], [CLAIM, "runTransaction"], [links[0].from, "add links"], [DRAG, "drag to reorder"], [9, "themes"], [END, "pick a handle"]]} />}>
      linkora
    </Head>

    {/* the handle */}
    <rect x="12" y="32" width="176" height="24" rx="6" fill={C.panel} stroke={C.line} />
    <On at={[[1.9, END]]}>
      <rect x="12" y="32" width="176" height="24" rx="6" stroke={C.go} />
    </On>
    <T x={20} y={48} size={11} c={C.dim}>/</T>
    <Type x={27} y={48} size={11} text="layla.creates" from={0.4} to={END} cps={11} />
    <Say x={180} y={48} size={10.5} anchor="end" c={C.go} at={[[0, ""], [1.9, "available"], [CLAIM + 1.2, "yours"], [END, ""]]} />

    {/* both documents, or neither */}
    <path d="M56 56V66M144 56V66" stroke={C.line} strokeWidth="1.5" />
    <Packet path={[[56, 56], [56, 68]]} at={[[CLAIM + 0.3, CLAIM + 0.7]]} c={C.go} />
    <Packet path={[[144, 56], [144, 68]]} at={[[CLAIM + 0.3, CLAIM + 0.7]]} c={C.go} />
    {["usernames", "profiles"].map((name, i) => (
      <g key={name}>
        <rect x={12 + i * 91} y="66" width="85" height="22" rx="5" fill={C.panel} stroke={C.line} />
        <On at={[[CLAIM + 0.7, END]]}>
          <rect x={12 + i * 91} y="66" width="85" height="22" rx="5" fill={C.go} fillOpacity="0.16" stroke={C.go} />
        </On>
        <T x={54.5 + i * 91} y={81} anchor="middle" size={11}>{name}</T>
      </g>
    ))}

    {/* the editor's list */}
    <g transform="translate(12 98)">
      {links.map(({ name, from }, i) => (
        <On key={name} at={[[from, END]]}>
          <Move keys={order[i]}>
            <rect width="176" height="18" rx="5" fill={C.board} stroke={C.line} />
            {i === 2 && (
              <On at={[[DRAG - 0.2, DRAG + 1.3]]}>
                <rect width="176" height="18" rx="5" fill={C.teal} fillOpacity="0.25" stroke={C.teal} />
              </On>
            )}
            <path d="M9 6v.1M13 6v.1M9 9v.1M13 9v.1M9 12v.1M13 12v.1" stroke={C.dim} strokeWidth="2" />
            <T x={24} y={13} size={11}>{name}</T>
          </Move>
        </On>
      ))}
    </g>
    <Move keys={[[DRAG - 0.6, { x: 150, y: 190, o: 0 }], [DRAG - 0.2, { x: 120, y: 152, o: 1 }], [DRAG, { y: 152 }], [DRAG + 1.1, { y: 108 }], [DRAG + 1.4, { o: 1 }], [DRAG + 1.7, { o: 0 }]]}>
      <path d="M0 0l3 12l3 -4.500l5 -1z" fill={C.ink} stroke={C.bg} />
    </Move>

    {/* themes */}
    {themes.map(({ name, swatch, from }, i) => (
      <g key={name}>
        <rect x={12 + i * 45} y="170" width="39" height="18" rx="5" fill={swatch} />
        <On at={[[from, themes[i + 1]?.from ?? END], ...(i ? [] : [[END, seconds] as Span])]}>
          <rect x={9.5 + i * 45} y="167.5" width="44" height="23" rx="7" stroke={C.ink} strokeWidth="1.5" />
        </On>
      </g>
    ))}

    {/* the live page */}
    <rect x="206" y="28" width="100" height="164" rx="14" fill={C.bg} stroke={C.dim} strokeWidth="2" />
    {themes.map(({ name, from }, i) => (
      <On key={name} at={[[from, themes[i + 1]?.from ?? END], ...(i ? [] : [[END, seconds] as Span])]}>
        <rect x="210" y="32" width="92" height="156" rx="11" fill={`url(#linkora-${name})`} />
      </On>
    ))}
    <rect x="243" y="35" width="26" height="5" rx="2.5" fill="#000000" opacity="0.5" />
    <On at={[[CLAIM + 1.2, END]]}>
      <circle cx="256" cy="62" r="13" fill="#ffffff" fillOpacity="0.2" stroke="#ffffff" />
      <circle cx="256" cy="58.5" r="4.5" fill="#ffffff" />
      <path d="M248 70a8.5 7 0 0 1 16 0" fill="#ffffff" />
      <T x={256} y={90} anchor="middle" size={11} label c="#ffffff">Layla Hassan</T>
    </On>
    <g transform="translate(217 99)">
      {links.map(({ name, from }, i) => (
        <On key={name} at={[[from + 0.2, END]]}>
          <Move keys={order[i]}>
            <rect width="78" height="17" rx="8.5" fill="#ffffff" fillOpacity="0.14" stroke="#ffffff" strokeOpacity="0.3" />
            <T x={39} y={12.3} anchor="middle" size={10.5} label c="#ffffff">{name}</T>
          </Move>
        </On>
      ))}
    </g>
    <Say x={256} y={180} anchor="middle" size={10.5} c="#ffffff" at={[[0, ""], [9, "Sunset"], [10.4, "Ocean"], [11.8, "Forest"], [END, ""]]} />
  </Stage>
);

export default Scene;
