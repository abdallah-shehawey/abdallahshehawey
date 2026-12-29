import { Fragment, type ReactNode } from "react";
import { C, On, Say, T, Tint, type Span } from "./stage";

/* The pieces the project drawings share: one look for every chip, screen and
   terminal, so the whole page reads as one set. */

/** The strip on top of a scene: the file it was drawn from. */
export const Head = ({ children, side, w = 320 }: { children: string; side?: ReactNode; w?: number }) => (
  <g>
    <rect width={w} height="21" fill={C.board} opacity="0.55" />
    <path d={`M0 21H${w}`} stroke={C.line} />
    <T x={12} y={14.5} c={C.dim} size={10.5}>
      {children}
    </T>
    {side}
  </g>
);

/** Text at the right end of the top strip. */
export const side = { x: 308, y: 14.5, size: 10.5, anchor: "end" } as const;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** An IC seen from above, with `pins` down each side and pin 1 marked. */
export const Chip = ({
  x,
  y,
  w,
  h,
  pins = 0,
  across = 0,
  name,
  sub,
  c = C.teal,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  pins?: number;
  across?: number;
  name?: string;
  sub?: string;
  c?: string;
}) => {
  const gapY = h / (pins + 1);
  const gapX = w / (across + 1);
  return (
    <g>
      <path
        d={[
          ...range(pins).map((i) => `M${x - 5} ${y + gapY * (i + 1)}h5M${x + w} ${y + gapY * (i + 1)}h5`),
          ...range(across).map((i) => `M${x + gapX * (i + 1)} ${y - 5}v5M${x + gapX * (i + 1)} ${y + h}v5`),
        ].join("")}
        stroke={C.dim}
        strokeWidth="1.5"
      />
      <rect x={x} y={y} width={w} height={h} rx="3" fill={C.panel} stroke={c} strokeOpacity="0.7" />
      <circle cx={x + 6} cy={y + 6} r="1.6" fill={c} opacity="0.8" />
      {name && (
        <T x={x + w / 2} y={y + h / 2 + (sub ? -1 : 4)} anchor="middle" label>
          {name}
        </T>
      )}
      {sub && (
        <T x={x + w / 2} y={y + h / 2 + 12} anchor="middle" size={10} c={C.dim}>
          {sub}
        </T>
      )}
    </g>
  );
};

/** Width of one character cell of an LCD, and of the terminal text. */
export const CELL = 6.6;
const LINE = 13;

export const lcdSize = (cols: number, rows: number) => ({ w: cols * CELL + 14, h: rows * LINE + 10 });

/** A character LCD. Each row is what it shows from which second. */
export const Lcd = ({
  x,
  y,
  cols,
  rows,
  hot = [],
}: {
  x: number;
  y: number;
  cols: number;
  rows: [number, string][][];
  /** Seconds during which the whole screen turns to the alarm colour. */
  hot?: Span[];
}) => {
  const { w, h } = lcdSize(cols, rows.length);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={C.panel} stroke={C.go} strokeOpacity="0.6" />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx="2" fill="hsl(var(--accent) / 0.1)" />
      {hot.length > 0 && (
        <On at={hot}>
          <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx="2" fill={C.stop} opacity="0.22" />
        </On>
      )}
      {rows.map((at, i) => (
        <Say key={i} x={x + 7} y={y + 14.5 + i * LINE} c="hsl(150 70% 72%)" at={at} />
      ))}
    </g>
  );
};

/** A light that glows during `at`. */
export const Led = ({ x, y, r = 4, c = C.go, at }: { x: number; y: number; r?: number; c?: string; at: Span[] }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={C.panel} stroke={C.dim} />
    <On at={at}>
      <circle cx={x} cy={y} r={r * 2.4} fill={c} opacity="0.2" />
      <circle cx={x} cy={y} r={r} fill={c} />
    </On>
  </g>
);

/** A window frame with its title. */
export const Window = ({
  x = 0,
  y = 0,
  w,
  h,
  title,
  fill = C.bg,
}: {
  x?: number;
  y?: number;
  w: number;
  h: number;
  title?: string;
  fill?: string;
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="5" fill={fill} stroke={C.line} />
    <path d={`M${x} ${y + 14}h${w}`} stroke={C.line} />
    {["#f4596b", "#f5a524", "#2eb86f"].map((dot, i) => (
      <circle key={dot} cx={x + 8 + i * 7} cy={y + 7} r="2" fill={dot} opacity="0.75" />
    ))}
    {title && (
      <T x={x + w / 2 + 8} y={y + 10.5} anchor="middle" size={9.5} c={C.dim}>
        {title}
      </T>
    )}
  </g>
);

/** A row of register bits; a lit bit keeps its value until the next change. */
export const Bits = ({
  x,
  y,
  w,
  h = 14,
  bits,
  lit = C.teal,
}: {
  x: number;
  y: number;
  /** Width of one bit. */
  w: number;
  h?: number;
  /** Per bit, most significant first: the seconds at which it becomes 0 or 1. */
  bits: [number, 0 | 1][][];
  lit?: string;
}) => (
  <g className="art-snap">
    {bits.map((steps, i) => (
      <Tint key={i} at={steps.map(([from, bit]) => [from, bit ? lit : C.line])}>
        <rect x={x + i * w + 0.75} y={y} width={w - 1.5} height={h} rx="1.5" fill="currentColor" fillOpacity="0.9" />
      </Tint>
    ))}
  </g>
);

/** A push button that sinks during `at`. */
export const Key = ({
  x,
  y,
  w = 15,
  h = 15,
  name,
  at = [],
  c = C.teal,
  size = 10.5,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  name: string;
  at?: Span[];
  c?: string;
  size?: number;
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={C.board} stroke={C.line} />
    <On at={at}>
      <rect x={x} y={y} width={w} height={h} rx="3" fill={c} fillOpacity="0.45" stroke={c} />
    </On>
    <T x={x + w / 2} y={y + h / 2 + size * 0.36} anchor="middle" size={size}>
      {name}
    </T>
  </g>
);

/** A 4×4 keypad; `press` names the key held during each span. */
export const Keypad = ({
  x,
  y,
  size = 15,
  gap = 2,
  layout,
  press,
}: {
  x: number;
  y: number;
  size?: number;
  gap?: number;
  layout: string[];
  press: [string, Span][];
}) => (
  <g>
    <rect
      x={x - 4}
      y={y - 4}
      width={layout[0].length * (size + gap) - gap + 8}
      height={layout.length * (size + gap) - gap + 8}
      rx="5"
      fill={C.panel}
      stroke={C.teal}
      strokeOpacity="0.5"
    />
    {layout.map((row, r) => (
      <Fragment key={r}>
        {[...row].map((name, c) => (
          <Key
            key={name + c}
            x={x + c * (size + gap)}
            y={y + r * (size + gap)}
            w={size}
            h={size}
            name={name}
            at={press.filter(([key]) => key === name).map(([, span]) => span)}
          />
        ))}
      </Fragment>
    ))}
  </g>
);

/* Segments a to g of a 7-segment digit in an 18 × 32 box, and which each figure lights. */
const SEGMENTS = [
  "M3 1H15L12.5 4H5.5Z",
  "M17 2.5V14.5L14 13V5.5Z",
  "M17 17.5V29.5L14 26.5V19Z",
  "M3 31H15L12.5 28H5.5Z",
  "M1 17.5V29.5L4 26.5V19Z",
  "M1 2.5V14.5L4 13V5.5Z",
  "M3.5 16L5.5 14.5H12.5L14.5 16L12.5 17.5H5.5Z",
];
const FIGURES = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];

/** A 7-segment digit. `value` is what it shows from which second; when `on` is
    given it is lit only during those spans. */
export const Digit = ({
  x,
  y,
  scale = 1,
  value,
  on,
  c = C.stop,
}: {
  x: number;
  y: number;
  scale?: number;
  value: [number, number][];
  on?: Span[];
  c?: string;
}) => {
  const lit = value.map(([from], i): Span => [from, value[i + 1]?.[0] ?? 1e6]);
  const body = SEGMENTS.map((d, segment) => {
    const at = lit.filter((_, i) => (FIGURES[value[i][1]] >> segment) & 1);
    return at.length ? (
      <On key={d} at={at}>
        <path d={d} fill={c} />
      </On>
    ) : null;
  });
  return (
    <g className="art-snap" transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={SEGMENTS.join("")} fill={c} opacity="0.09" />
      {on ? <On at={on}>{body}</On> : body}
    </g>
  );
};
