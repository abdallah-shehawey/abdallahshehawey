import { createContext, memo, useContext, useId, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

/* Two boards on a UART link: the visitor's and mine. A message is typed on one
   display, crosses from TX to RX, and shows up on the other while the logic
   analyser below draws its bits; then the answer comes back. Everything runs on
   one clock, counted in bits, so the wire, the displays, the LEDs and the
   analyser always agree. */

type Pair = readonly [ask: string, answer: string];

const TALK: Pair[] = [
  ["Hello!", "Hi there!"],
  ["Got an idea", "On it!"],
  ["Let's build", "Done!"],
];

/** Opens with the visitor's own name once they gave one that fits the display. */
const talkWith = (name: string): Pair[] => {
  const first = name.trim().split(/\s+/)[0];
  return /^[A-Za-z'-]{2,9}$/.test(first) ? [[`I'm ${first}`, "Hey!"], ...TALK.slice(1)] : TALK;
};

/** One exchange, in bits: typing, the message, a pause to think, the answer. */
const FRAME = 10; // 8N1: start, eight data bits, stop
const SEND = 22;
const THINK = 14;
const WINDOW = 212;
/** The same exchange in seconds: the analyser's sweep, then a moment to read it. */
const SWEEP = 6.2;
const TURN = 7;
const TOTAL = TURN * TALK.length;

const TX = "hsl(var(--primary))";
const RX = "hsl(var(--accent))";
const DIM = "hsl(var(--muted-foreground))";

/** When each message is on the wire, as [first bit, last bit]. */
const schedule = (talk: Pair[]) => ({
  talk,
  spans: talk.map(([ask, answer]) => {
    const sent = SEND + ask.length * FRAME;
    const reply = sent + THINK;
    return { ask: [SEND, sent], answer: [reply, reply + answer.length * FRAME] };
  }),
});

const Talk = createContext(schedule(TALK));

/** Seconds on the clock at `bit` of exchange `turn`. */
const at = (turn: number, bit: number) => turn * TURN + (bit / WINDOW) * SWEEP;

type Key = [seconds: number, value: number | string];

/** Turns [time, value] pairs into the attributes of a looping SVG animation. */
const clock = (keys: Key[], step = false) => {
  const all: Key[] = keys[0][0] > 0 ? [[0, keys[0][1]], ...keys] : [...keys];
  if (!step) all.push([TOTAL, all[all.length - 1][1]]);
  return {
    dur: `${TOTAL}s`,
    repeatCount: "indefinite",
    calcMode: step ? "discrete" : "linear",
    values: all.map(([, value]) => value).join(";"),
    keyTimes: all.map(([time]) => +(time / TOTAL).toFixed(5)).join(";"),
  };
};

/** How far a line of `chars` letters is typed, letter by letter, between two bits. */
const typing = (turn: number, chars: number, from: number, to: number, unit: number): Key[] => [
  [turn * TURN, 0],
  ...Array.from({ length: chars }, (_, i): Key => [at(turn, from + ((i + 1) * (to - from)) / chars), (i + 1) * unit]),
];

/** UART line of `text`, idle high, least significant bit first: the real bits. */
const waveform = (text: string, start: number, bit: number, high: number, low: number) => {
  let d = `M0 ${high}H${start * bit}`;
  [...text].forEach((char, i) => {
    const code = char.charCodeAt(0);
    const bits = [0, ...Array.from({ length: 8 }, (_, b) => (code >> b) & 1), 1];
    bits.forEach((level, b) => {
      d += `V${level ? high : low}H${+((start + i * FRAME + b + 1) * bit).toFixed(2)}`;
    });
  });
  return `${d}H${WINDOW * bit}`;
};

/* The figure is drawn twice: for a column beside the title, and for a phone. */
const WIDE = { w: 760, board: 206, chip: 60, font: 14, label: 14, pill: 26, left: 44 };
const COMPACT = { w: 360, board: 124, chip: 44, font: 9.5, label: 10.5, pill: 20, left: 28 };
type Size = typeof WIDE;

const BOARD = { y: 6, h: 192 };
const OLED = { y: 20, h: 58 };
const CHIP_Y = 138; // centre
const PINS = { TX: 104, RX: 134, GND: 164 };
const SCOPE = { y: 212, h: 98 };
const HEIGHT = 316;

const Turn = ({ turn, still, children }: { turn: number; still: boolean; children: ReactNode }) => {
  if (still) return turn === 0 ? <g>{children}</g> : null;
  const keys = TALK.map((_, i): Key => [i * TURN, i === turn ? 1 : 0]);
  return (
    <g opacity={turn === 0 ? 1 : 0}>
      <animate attributeName="opacity" {...clock(keys, true)} />
      {children}
    </g>
  );
};

/** An LED that flickers with every letter of the messages it belongs to. */
const Led = ({ x, y, name, color, lane, still }: { x: number; y: number; name: string; color: string; lane: "ask" | "answer"; still: boolean }) => {
  const { spans } = useContext(Talk);
  const keys = spans.flatMap((span, turn): Key[] => {
    const [from, to] = span[lane];
    const steps = ((to - from) / FRAME) * 2;
    return [
      [turn * TURN, 0],
      ...Array.from({ length: steps }, (_, i): Key => [at(turn, from + (i * FRAME) / 2), i % 2 ? 0.25 : 1]),
      [at(turn, to), 0],
    ];
  });
  return (
    <g>
      <rect x={x - 4} y={y - 2.5} width="8" height="5" rx="1" fill={color} opacity="0.25" />
      <g opacity="0">
        {!still && <animate attributeName="opacity" {...clock(keys, true)} />}
        <circle cx={x} cy={y} r="10" fill={color} opacity="0.25" />
        <rect x={x - 4} y={y - 2.5} width="8" height="5" rx="1" fill={color} />
      </g>
      <text x={x} y={y + 13} fontSize="7" textAnchor="middle" fill={DIM}>{name}</text>
    </g>
  );
};

const Board = ({ side, size, id, still }: { side: "you" | "me"; size: Size; id: string; still: boolean }) => {
  const { talk, spans } = useContext(Talk);
  const mine = side === "me";
  const { w, board, chip, font } = size;
  const roomy = size === WIDE;
  const left = mine ? w - board : 0;
  /** x at `u` from the outer edge: the two boards mirror each other. */
  const x = (u: number) => (mine ? w - u : u);
  const dir = mine ? -1 : 1;
  const cx = x(roomy ? 82 : 45);
  const half = chip / 2;
  const top = CHIP_Y - half;
  const pitch = chip / 7;
  const glowLane = mine ? "ask" : "answer";
  const lines = (["ask", "answer"] as const).map((lane, row) => ({ lane, row, y: OLED.y + 24 + row * 21, writes: mine === (row === 1) }));
  const unit = font * 0.6;
  const textX = left + (roomy ? 26 : 15);
  const prompt = 2 * unit;

  return (
    <g>
      {/* Light under the board while it is receiving */}
      <rect x={left - 5} y={BOARD.y - 5} width={board + 10} height={BOARD.h + 10} rx="17" fill="none" stroke={mine ? TX : RX} strokeWidth="5" opacity="0">
        {!still && (
          <animate
            attributeName="opacity"
            {...clock(spans.flatMap((span, turn): Key[] => {
              const [from, to] = span[glowLane];
              return [[at(turn, from + 12), 0], [at(turn, from + 24), 0.22], [at(turn, to), 0.22], [at(turn, to + 10), 0]];
            }))}
          />
        )}
      </rect>

      {/* Bare board: solder mask, ground pour, mounting holes */}
      <rect x={left + 0.75} y={BOARD.y} width={board - 1.5} height={BOARD.h} rx="12" fill={`url(#${id}-mask)`} stroke={TX} strokeOpacity="0.5" strokeWidth="1.5" />
      <rect x={left + 5} y={BOARD.y + 4.5} width={board - 10} height={BOARD.h - 9} rx="8.5" fill={`url(#${id}-pour)`} stroke={TX} strokeOpacity="0.14" />
      {[[11, 11], [board - 11, 11], [11, BOARD.h - 11], [board - 11, BOARD.h - 11]].map(([u, v]) => (
        <circle key={`${u}-${v}`} cx={x(u)} cy={BOARD.y + v} r="3.6" fill="hsl(var(--background))" stroke="#c9a86a" strokeWidth="1.8" />
      ))}

      {/* Copper: chip to header, chip to display, and what leaves on the outer side */}
      <g fill="none" stroke={TX} strokeWidth="1.4">
        {Object.values(PINS).map((pin, i) => {
          const start = CHIP_Y + (i - 1) * pitch * 2;
          const bend = Math.abs(pin - start);
          const from = cx + dir * (half + 6);
          const end = x(board - 13);
          const d = `M${from} ${start}H${from + dir * (6 + Math.abs(i - 1) * 2)}l${dir * bend} ${pin - start}H${end}`;
          return (
            <g key={pin}>
              <path d={d} opacity="0.5" />
              {i < 2 && <path d={d} pathLength={100} className="animate-signal" stroke={(i === 0) !== mine ? TX : RX} strokeWidth="2.4" style={{ animationDuration: "2.6s", animationDirection: i ? "reverse" : "normal" }} />}
            </g>
          );
        })}
        {[-1, 1].map((k) => {
          const d = `M${cx + k * pitch} ${top - 6}V${OLED.y + OLED.h}`;
          return (
            <g key={k}>
              <path d={d} opacity="0.5" />
              <path d={d} pathLength={100} className="animate-signal" strokeWidth="2.4" style={{ animationDuration: "1.8s", animationDelay: `${k * 0.45}s` }} />
            </g>
          );
        })}
        {[-2, 0, 2].map((k) => {
          const from = cx - dir * (half + 6);
          return (
            <g key={k} opacity="0.4">
              <path d={`M${from} ${CHIP_Y + k * pitch}h${-dir * (roomy ? 20 - Math.abs(k) * 3 : 3)}`} />
              {roomy && <circle cx={from - dir * (23 - Math.abs(k) * 3)} cy={CHIP_Y + k * pitch} r="3" />}
            </g>
          );
        })}
      </g>

      {/* Chip */}
      <g fill={`url(#${id}-lead)`}>
        {Array.from({ length: 6 }, (_, i) => {
          const along = (i - 2.5) * pitch;
          return (
            <g key={i}>
              <rect x={cx + along - 1.7} y={top - 6} width="3.4" height={chip + 12} rx="0.6" />
              <rect x={cx - half - 6} y={CHIP_Y + along - 1.7} width={chip + 12} height="3.4" rx="0.6" />
            </g>
          );
        })}
      </g>
      <rect x={cx - half} y={top} width={chip} height={chip} rx="3.5" fill={`url(#${id}-body)`} stroke="#59626b" strokeWidth="0.8" />
      <circle cx={cx - half + 6} cy={top + 6} r="2" fill="#07080a" stroke="#59626b" strokeWidth="0.6" />
      {mine ? (
        /* The AS mark, as in Logo.tsx */
        <g transform={`translate(${cx - chip * 0.36} ${CHIP_Y - chip * 0.36}) scale(${(chip * 0.72) / 64})`} fill="none" stroke={`url(#${id}-mark)`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 46.5V23.5l6-6h5l6 6v23M11 34h17M53 17.5H40l-4 4V28l4 4h9l4 4v6.5l-4 4H35" strokeWidth="5.2" />
          <g fill="#1d2126" strokeWidth="2.6">
            <circle cx="11" cy="46.5" r="3.7" />
            <circle cx="53" cy="17.5" r="3.7" />
          </g>
        </g>
      ) : (
        <text x={cx} y={CHIP_Y + chip * 0.1} fontSize={chip * 0.3} fontWeight="700" textAnchor="middle" fill="#d3f5f2">YOU</text>
      )}

      {/* Crystal and a few passives, where there is room */}
      {roomy && (
        <g>
          <rect x={cx - 24} y={CHIP_Y + half + 11} width="22" height="9" rx="4.5" fill={`url(#${id}-lead)`} />
          {[8, 20].map((dx) => (
            <g key={dx}>
              <rect x={cx + dx} y={CHIP_Y + half + 11} width="6" height="9" rx="1" fill="#b3b9be" />
              <rect x={cx + dx} y={CHIP_Y + half + 13.4} width="6" height="4.2" fill="#8a6a43" />
            </g>
          ))}
        </g>
      )}

      {/* USB socket on the outer edge */}
      <rect x={mine ? w - 11 : -1} y={CHIP_Y - 13} width="12" height="26" rx="2.5" fill={`url(#${id}-lead)`} stroke="#3a4147" strokeWidth="0.8" />

      {/* LEDs: TX and RX as this board sees them */}
      <Led x={x(board - (roomy ? 50 : 42))} y={BOARD.y + 171} name="TX" color={mine ? RX : TX} lane={mine ? "answer" : "ask"} still={still} />
      <Led x={x(board - (roomy ? 30 : 26))} y={BOARD.y + 171} name="RX" color={mine ? TX : RX} lane={mine ? "ask" : "answer"} still={still} />

      {/* Header pins */}
      {Object.entries(PINS).map(([name, y]) => (
        <g key={name}>
          <rect x={x(board - 7) - 6} y={y - 6} width="12" height="12" rx="2" fill="#0a0d11" stroke="#c9a86a" strokeWidth="1.4" />
          <circle cx={x(board - 7)} cy={y} r="2.4" fill="#e8cf97" />
          <text x={x(board - 17)} y={y - 5} fontSize={roomy ? 9.5 : 7.5} textAnchor={mine ? "start" : "end"} fill="#d3f5f2">{name}</text>
        </g>
      ))}

      {/* Display */}
      <rect x={left + (roomy ? 18 : 9)} y={OLED.y} width={board - (roomy ? 36 : 18)} height={OLED.h} rx="5" fill="#04090b" stroke="#3a4a50" strokeWidth="1.2" />
      <rect x={left + (roomy ? 18 : 9)} y={OLED.y} width={board - (roomy ? 36 : 18)} height={OLED.h} rx="5" fill={`url(#${id}-glass)`} />
      <g fontSize={font} className="font-code">
        {lines.map(({ lane, row, y, writes }) => {
          const color = row ? RX : TX;
          const keys = spans.flatMap((span, turn) => {
            const [from, to] = span[lane];
            const chars = talk[turn][row].length;
            /* The writer types ahead of the wire; the reader follows it. */
            return writes ? typing(turn, chars, from - (row ? THINK - 2 : SEND - 2), from, unit) : typing(turn, chars, from, to, unit);
          });
          return (
            <g key={lane} fill={color}>
              <clipPath id={`${id}-${side}-${row}`}>
                <rect x={textX + prompt} y={y - font} width={still ? board : 0} height={font * 1.5}>
                  {!still && <animate attributeName="width" {...clock(keys, true)} />}
                </rect>
              </clipPath>
              <text x={textX} y={y} opacity="0.55">{writes ? ">" : "<"}</text>
              <g clipPath={`url(#${id}-${side}-${row})`}>
                {talk.map((pair, turn) => (
                  <Turn key={turn} turn={turn} still={still}>
                    <text x={textX + prompt} y={y} xmlSpace="preserve">{pair[row]}</text>
                  </Turn>
                ))}
              </g>
              {writes && !still && (
                <rect x={textX + prompt + 1.5} y={y - font * 0.78} width={unit * 0.85} height={font} className="animate-pulse-glow" style={{ animationDuration: "1.1s" }}>
                  <animate attributeName="x" {...clock(keys.map(([time, value]): Key => [time, textX + prompt + 1.5 + Number(value)]), true)} />
                </rect>
              )}
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** The two data wires, the ground, and the messages riding on them. */
const Wires = ({ size, still }: { size: Size; still: boolean }) => {
  const { talk, spans } = useContext(Talk);
  const { w, board, label, pill } = size;
  const from = board - 7;
  const to = w - board + 7;
  const reach = (to - from) * 0.45;
  const curve = (a: number, b: number) => `C${from + reach} ${a} ${to - reach} ${b} ${to} ${b}`;
  const back = `C${to - reach} ${PINS.TX} ${from + reach} ${PINS.RX} ${from} ${PINS.RX}`;
  const out = `M${from} ${PINS.TX}${curve(PINS.TX, PINS.RX)}`;
  const home = `M${to} ${PINS.TX}${back}`;
  /* Rides start and end under the boards, which are drawn on top. */
  const rides = { ask: `M${from - 60} ${PINS.TX}H${from}${curve(PINS.TX, PINS.RX)}H${to + 60}`, answer: `M${to + 60} ${PINS.TX}H${to}${back}H${from - 60}` };
  const mid = (PINS.TX + PINS.RX) / 2;

  return (
    <g>
      <path d={`M${from} ${PINS.GND}C${from + reach} ${PINS.GND + 26} ${to - reach} ${PINS.GND + 26} ${to} ${PINS.GND}`} fill="none" stroke={DIM} strokeOpacity="0.5" strokeWidth="2.5" />
      {[[out, TX], [home, RX]].map(([d, color]) => (
        <g key={color} fill="none" stroke={color} strokeLinecap="round">
          <path d={d} strokeWidth="7" opacity="0.1" />
          <path d={d} strokeWidth="2.5" opacity="0.6" />
        </g>
      ))}
      {talk.map((pair, turn) =>
        (["ask", "answer"] as const).map((lane, row) => {
          if (still && (turn || row)) return null;
          const [start, end] = spans[turn][lane];
          const width = pair[row].length * label * 0.6 + pill * 0.8;
          const color = row ? RX : TX;
          return (
            <g key={`${turn}-${lane}`} transform={still ? `translate(${w / 2} ${mid})` : undefined} opacity={still ? 1 : 0}>
              {!still && (
                <>
                  <animate attributeName="opacity" {...clock([[0, 0], [at(turn, start), 1], [at(turn, end), 0]], true)} />
                  <animateMotion
                    path={rides[lane]}
                    dur={`${TOTAL}s`}
                    repeatCount="indefinite"
                    calcMode="linear"
                    keyPoints="0;0;1;1"
                    keyTimes={[0, at(turn, start) / TOTAL, at(turn, end) / TOTAL, 1].map((time) => time.toFixed(5)).join(";")}
                  />
                </>
              )}
              <rect x={-width / 2 - 4} y={-pill / 2 - 4} width={width + 8} height={pill + 8} rx={pill / 2 + 2} fill={color} opacity="0.14" />
              <rect x={-width / 2} y={-pill / 2} width={width} height={pill} rx={pill / 3} fill={row ? "hsl(150 30% 12%)" : "hsl(180 30% 12%)"} stroke={color} strokeWidth="1.3" />
              <text y={label * 0.35} fontSize={label} textAnchor="middle" fill={color} className="font-code">{pair[row]}</text>
            </g>
          );
        }),
      )}
      {size === WIDE && (
        <g textAnchor="middle" fill={DIM}>
          <circle cx={w / 2 - 34} cy="38" r="3.5" fill={RX} className="animate-pulse-glow" />
          <text x={w / 2 + 6} y="42.5" fontSize="13" fill="hsl(var(--foreground))">Link up</text>
          <text x={w / 2} y="60" fontSize="11" className="font-code">UART 115200 8N1</text>
        </g>
      )}
    </g>
  );
};

/** Both lines as a logic analyser sees them, with every byte decoded. */
const Scope = ({ size, id, still }: { size: Size; id: string; still: boolean }) => {
  const { talk, spans } = useContext(Talk);
  const { w, left } = size;
  const plot = w - left - 12;
  const bit = plot / WINDOW;
  const lanes = [
    { name: "TX", color: TX, y: 10 },
    { name: "RX", color: RX, y: 55 },
  ];
  const sweep = (scale: number): Key[] => TALK.flatMap((_, turn): Key[] => [[turn * TURN, 0], [at(turn, WINDOW), scale], [(turn + 1) * TURN - 0.001, scale]]);
  return (
    <g transform={`translate(0 ${SCOPE.y})`}>
      <rect x="0.75" y="0.75" width={w - 1.5} height={SCOPE.h} rx="9" fill="#070c0f" stroke={TX} strokeOpacity="0.3" strokeWidth="1.2" />
      {lanes.map(({ name, color, y }) => (
        <text key={name} x={left / 2} y={y + 20} fontSize={size === WIDE ? 13 : 10} textAnchor="middle" fill={color}>{name}</text>
      ))}
      <g transform={`translate(${left} 0)`}>
        <path d={Array.from({ length: 11 }, (_, i) => `M${(i * plot) / 10} 6V${SCOPE.h - 5}`).join("") + `M0 49.5H${plot}`} stroke={TX} strokeOpacity="0.1" fill="none" />
        <clipPath id={`${id}-sweep`}>
          <rect y="0" width={still ? plot : 0} height={SCOPE.h}>
            {!still && <animate attributeName="width" {...clock(sweep(plot))} />}
          </rect>
        </clipPath>
        <g clipPath={`url(#${id}-sweep)`}>
          {talk.map((pair, turn) => (
            <Turn key={turn} turn={turn} still={still}>
              {lanes.map(({ name, color, y }, row) => {
                const [start] = spans[turn][row ? "answer" : "ask"];
                return (
                  <g key={name}>
                    <path d={waveform(pair[row], start, bit, y, y + 15)} fill="none" stroke={color} strokeWidth={size === WIDE ? 1.5 : 0.9} />
                    {[...pair[row]].map((char, i) => (
                      <g key={i} transform={`translate(${(start + i * FRAME) * bit} ${y + 19})`}>
                        <rect x="0.7" width={FRAME * bit - 1.4} height="14" rx="3" fill={color} fillOpacity="0.14" stroke={color} strokeOpacity="0.45" strokeWidth="0.8" />
                        <text x={(FRAME * bit) / 2} y="10.7" fontSize="10.5" textAnchor="middle" fill={color} className="font-code">{char === " " ? "␣" : char}</text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </Turn>
          ))}
        </g>
        {!still && (
          <g>
            <animateTransform attributeName="transform" type="translate" {...clock(sweep(plot))} />
            <path d={`M0 5V${SCOPE.h - 4}`} stroke="#d3f5f2" strokeWidth="1.2" opacity="0.75" />
            <path d={`M0 5V${SCOPE.h - 4}`} stroke={TX} strokeWidth="7" opacity="0.15" />
          </g>
        )}
      </g>
    </g>
  );
};

const Figure = ({ size, className }: { size: Size; className: string }) => {
  const id = useId().replace(/:/g, "");
  const still = useReducedMotion() ?? false;
  return (
    <svg viewBox={`-6 -2 ${size.w + 12} ${HEIGHT}`} className={`w-full h-auto ${className}`}>
      <defs>
        <linearGradient id={`${id}-mask`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#12393a" />
          <stop offset="0.55" stopColor="#0b2427" />
          <stop offset="1" stopColor="#0d2b26" />
        </linearGradient>
        <pattern id={`${id}-pour`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0H7M0 0V7" stroke={TX} strokeWidth="0.5" opacity="0.13" />
        </pattern>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2d3238" />
          <stop offset="0.5" stopColor="#1d2126" />
          <stop offset="1" stopColor="#14171b" />
        </linearGradient>
        <linearGradient id={`${id}-lead`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eceff1" />
          <stop offset="0.5" stopColor="#b3b9be" />
          <stop offset="1" stopColor="#6d7378" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="0.41" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-mark`} gradientUnits="userSpaceOnUse" x1="8" y1="56" x2="56" y2="8">
          <stop offset="0" stopColor="#2eb873" />
          <stop offset="1" stopColor="#26d9d9" />
        </linearGradient>
      </defs>
      <Wires size={size} still={still} />
      <Board side="you" size={size} id={id} still={still} />
      <Board side="me" size={size} id={id} still={still} />
      <Scope size={size} id={id} still={still} />
    </svg>
  );
};

/** Decorative: the form below does the real work. A new `name` starts the talk over. */
const ContactLink = ({ name = "" }: { name?: string }) => {
  const talk = talkWith(name);
  return (
    <Talk.Provider value={schedule(talk)}>
      <div key={talk[0][0]} className="animate-fade-in" aria-hidden="true">
        <Figure size={WIDE} className="hidden sm:block" />
        <Figure size={COMPACT} className="sm:hidden" />
      </div>
    </Talk.Provider>
  );
};

export default memo(ContactLink);
