import { Head, Lcd } from "../parts";
import { Person } from "../people";
import { C, Move, On, Read, Say, Stage, T, lerp, type Key, type Span } from "../stage";

/* The garden's loop: under 50% on the LDR the lamp on PB0 comes on, dry soil on
   PB2 starts the pump on PB1, and the bell on EXTI0 asks "Garden Door" and turns
   the gate's servo between 0° and 90°. Screens and pins are the project's. */
export const seconds = 15;

const light: [number, number][] = [[0.4, 84], [3, 40], [seconds - 0.6, 40], [seconds, 84]];
const DARK: Span = [2.45, 14.6];
const PUMP: Span = [4.4, 7.4];
const BELL = 9;
const GATE: Span = [10.4, 13.2];
const plants = [96, 122, 148];

const drops = plants.map((_, i): Key[] =>
  Array.from({ length: 4 }, (_, n) => PUMP[0] + 0.2 + n * 0.7 + i * 0.16).flatMap((from): Key[] => [
    [from, { y: 0, o: 0 }],
    [from + 0.08, { o: 1 }],
    [from + 0.5, { y: 26, o: 1 }],
    [from + 0.55, { o: 0 }],
  ]),
);

const Scene = () => (
  <Stage seconds={seconds} still={6}>
    <clipPath id="garden-sky">
      <rect x="12" y="28" width="296" height="116" rx="6" />
    </clipPath>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "LDR"], [DARK[0], "PB0 lamp on"], [PUMP[0], "PB1 pump on"], [PUMP[1], "PB1 pump off"], [BELL, "EXTI0 bell"], [GATE[0], "servo 90°"], [GATE[1], "servo 0°"], [14, "LDR"]]} />}>
      Smart garden
    </Head>

    <g clipPath="url(#garden-sky)">
      <rect x="12" y="28" width="296" height="116" fill="hsl(220 35% 9%)" />
      <Move keys={[[0.4, { o: 0.5 }], [3, { o: 0 }], [14.4, { o: 0 }], [seconds, { o: 0.5 }]]}>
        <rect x="12" y="28" width="296" height="116" fill="hsl(195 60% 32%)" />
      </Move>
      <Move keys={[[0.4, { x: 60, y: 48 }], [3, { x: 40, y: 160 }], [14.4, { x: 40, y: 160 }], [14.4, { x: 90, y: 20 }], [seconds, { x: 60, y: 48 }]]}>
        <circle r="11" fill={C.warn} />
        <circle r="18" fill={C.warn} opacity="0.18" />
      </Move>
      <Move keys={[[2, { y: 60, o: 0 }], [3.6, { y: 46, o: 1 }], [14, { y: 46, o: 1 }], [14.6, { o: 0 }]]}>
        <path d="M218 -8a9 9 0 1 0 9 12a8 8 0 0 1-9-12" fill={C.ink} opacity="0.85" />
        <path d="M180 -2v.1M250 6v.1M160 14v.1M276 -6v.1M138 -8v.1" stroke={C.ink} strokeWidth="2" opacity="0.7" />
      </Move>
      <rect x="12" y="126" width="296" height="20" fill="hsl(28 35% 15%)" />
      <Move keys={[[PUMP[0], { o: 0 }], [PUMP[1], { o: 0.75 }], [13.6, { o: 0.75 }], [14.6, { o: 0 }]]}>
        <rect x="76" y="126" width="94" height="20" fill="hsl(205 60% 28%)" />
      </Move>
    </g>

    {/* lamp post */}
    <On at={[DARK]}>
      <path d="M52 62L26 126H78Z" fill={C.warn} opacity="0.2" />
    </On>
    <path d="M52 126V62" stroke={C.dim} strokeWidth="2.5" />
    <circle cx="52" cy="58" r="6" fill={C.board} stroke={C.dim} />
    <On at={[DARK]}>
      <circle cx="52" cy="58" r="6" fill={C.warn} />
    </On>

    {/* drip line and plants, drooping until watered */}
    <path d="M78 90H168" stroke={C.dim} strokeWidth="2.5" />
    <Say x={123} y={83} anchor="middle" size={10.5} c={C.dim} at={[[0, ""], [3.6, "soil dry"], [PUMP[0], "watering"], [PUMP[1], ""]]} />
    {plants.map((x, i) => (
      <g key={x} transform={`translate(${x} 126)`}>
        <Move keys={[[PUMP[0], { r: 24, sy: 0.72 }], [PUMP[1], { r: 0, sy: 1 }], [13.8, { r: 0, sy: 1 }], [14.8, { r: 24, sy: 0.72 }]]}>
          <path d="M0 0V-20" stroke={C.go} strokeWidth="2" />
          <path d="M0 -9C-9 -9 -11 -16 -10 -18C-3 -18 0 -14 0 -9M0 -13C9 -13 11 -20 10 -22C3 -22 0 -18 0 -13" fill={C.go} />
        </Move>
        <g transform="translate(0 -33)">
          <Move linear keys={drops[i]}>
            <path d="M0 -3Q3.5 2 0 4Q-3.5 2 0 -3" fill={C.teal} />
          </Move>
        </g>
      </g>
    ))}

    {/* fence, gate and visitor */}
    <path d="M182 100V126M196 100V126M182 106H196M182 118H196M258 100V126M272 100V126M286 100V126M300 100V126M258 106H308M258 118H308" stroke={C.dim} strokeWidth="2" />
    <path d="M198 78V126M256 78V126" stroke={C.teal} strokeWidth="2.5" />
    <circle cx="264" cy="92" r="4" fill={C.board} stroke={C.warn} />
    <g clipPath="url(#garden-sky)">
      <Move linear keys={[[0, { x: 330 }], [7.8, { x: 330 }], [8.8, { x: 280 }], [11.2, { x: 280 }], [13, { x: 180 }], [13.4, { o: 1 }], [13.8, { o: 0 }], [13.9, { x: 330 }], [14, { o: 1 }]]}>
        <g transform="translate(0 125)">
          <Person walks={[[7.8, 8.8], [11.2, 13]]} flip />
        </g>
      </Move>
    </g>
    <On at={[[BELL, BELL + 0.25], [BELL + 0.5, BELL + 0.75], [BELL + 1, BELL + 1.25]]}>
      <circle cx="264" cy="92" r="4" fill={C.warn} />
      <circle cx="264" cy="92" r="9" stroke={C.warn} />
    </On>
    <g transform="translate(199 82)">
      <Move keys={[[GATE[0], { sx: 1 }], [GATE[0] + 0.7, { sx: 0.14 }], [GATE[1], { sx: 0.14 }], [GATE[1] + 0.6, { sx: 1 }]]}>
        <path d="M0 0H56V44H0ZM0 44L56 0M14 0V44M28 0V44M42 0V44" fill={C.panel} fillOpacity="0.6" stroke={C.teal} />
      </Move>
    </g>
    <rect x="12" y="28" width="296" height="116" rx="6" stroke={C.line} />

    <Lcd
      x={12}
      y={153}
      cols={22}
      rows={[
        [[0, "Sensors :"], [BELL, "someone on the door"], [GATE[0] - 0.4, "Garden Door :"], [GATE[1] + 0.8, "Sensors :"]],
        [[0, "S:N    G:N"], [PUMP[1], "S:Y    G:N"], [BELL, ""], [GATE[0] - 0.4, "1- Open 2- Lock"], [GATE[1] + 0.8, "S:Y    G:N"], [14.6, "S:N    G:N"]],
      ]}
    />
    <T x={190} y={170} size={11} c={C.dim}>light</T>
    <Read x={308} y={170} size={12} anchor="end" from={0.4} to={3} every={0.1} of={(t) => `L:${lerp(light, t).toFixed(0)}%`} />
    <path d="M190 182H308" stroke={C.board} strokeWidth="6" />
    <g transform="translate(190 182)">
      <Move linear keys={light.map(([time, value]): Key => [time, { sx: value / 100 }])}>
        <path d="M0 0H118" stroke={C.warn} strokeWidth="6" />
      </Move>
    </g>
    <path d="M249 176v12" stroke={C.ink} strokeWidth="1.5" />
  </Stage>
);

export default Scene;
