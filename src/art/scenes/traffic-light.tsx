import { Head } from "../parts";
import { C, Move, On, Stage, T, Tint, type Key, type Span } from "../stage";

/* No public code for this one: a crossing run by a timed state machine, which is
   what the card and its tags (RTOS, Timers, State Machine) say it is. */
export const seconds = 14;

/* Each state and when it ends. */
const states = [
  { name: "A green", from: 0, to: 4.5 },
  { name: "A yellow", from: 4.5, to: 6 },
  { name: "B green", from: 6, to: 11.5 },
  { name: "B yellow", from: 11.5, to: 14 },
];
const lights = {
  a: { green: [[0, 4.5]], yellow: [[4.5, 6]], red: [[6, 14]] },
  b: { green: [[6, 11.5]], yellow: [[11.5, 13]], red: [[0, 6], [13, 14]] },
} as Record<"a" | "b", Record<string, Span[]>>;

const Lights = ({ x, y, road, turn = 0 }: { x: number; y: number; road: "a" | "b"; turn?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x="-6" y="-17" width="12" height="34" rx="4" fill={C.bg} stroke={C.dim} />
    {(
      [["red", -10, C.stop], ["yellow", 0, C.warn], ["green", 10, C.go]] as const
    ).map(([name, cy, c]) => (
      <g key={name}>
        <circle cy={cy} r="3.6" fill={C.board} />
        <On at={lights[road][name]}>
          <circle cy={cy} r="8" fill={c} opacity="0.25" />
          <circle cy={cy} r="3.6" fill={c} />
        </On>
      </g>
    ))}
  </g>
);

const Car = ({ c }: { c: string }) => (
  <g>
    <rect x="-9" y="-5.5" width="18" height="11" rx="3" fill={C.panel} stroke={c} strokeWidth="1.5" />
    <path d="M3 -3.5V3.5" stroke={c} />
  </g>
);

/* Cars on road A run left to right along y, cars on B top to bottom along x. */
const roadA: Key[][] = [
  [[0, { x: 52 }], [1.8, { x: 210 }], [6.5, { x: 210 }], [6.5, { x: -14 }], [8, { x: 52 }], [seconds, { x: 52 }]],
  [[0, { x: 28 }], [0.4, { x: 28 }], [2.5, { x: 210 }], [7.2, { x: 210 }], [7.2, { x: -14 }], [8.8, { x: 28 }], [seconds, { x: 28 }]],
  [[0, { x: 4 }], [0.8, { x: 4 }], [3.3, { x: 210 }], [8, { x: 210 }], [8, { x: -14 }], [9.6, { x: 4 }], [seconds, { x: 4 }]],
];
const roadB: Key[][] = [
  [[0, { y: 60 }], [6.1, { y: 60 }], [8, { y: 200 }], [11.8, { y: 200 }], [11.8, { y: 20 }], [13, { y: 60 }]],
  [[0, { y: 20 }], [2, { y: 36 }], [6.5, { y: 36 }], [8.8, { y: 200 }], [12.6, { y: 200 }], [12.6, { y: 12 }], [seconds, { y: 20 }]],
];

const Scene = () => (
  <Stage seconds={seconds} still={3}>
    <clipPath id="traffic-map">
      <rect x="0" y="22" width="196" height="178" />
    </clipPath>
    <Head>Traffic light, state machine</Head>

    <g clipPath="url(#traffic-map)">
      <rect y="92" width="196" height="38" fill={C.board} />
      <rect x="82" y="22" width="38" height="178" fill={C.board} />
      <path d="M0 111H76M126 111H196M101 22V86M101 136V200" stroke={C.ink} opacity="0.35" strokeDasharray="7 6" />
      <path d="M76 113V129M103 86H119" stroke={C.ink} strokeWidth="2.5" opacity="0.7" />
      {roadA.map((keys, i) => (
        <g key={i} transform="translate(0 121)">
          <Move keys={keys}>
            <Car c={C.teal} />
          </Move>
        </g>
      ))}
      {roadB.map((keys, i) => (
        <g key={i} transform="translate(111 0)">
          <Move keys={keys}>
            <g transform="rotate(90)">
              <Car c={C.warn} />
            </g>
          </Move>
        </g>
      ))}
    </g>
    <Lights x={62} y={154} road="a" />
    <Lights x={142} y={68} road="b" />
    <T x={62} y={187} anchor="middle" size={10.5} c={C.teal}>A</T>
    <T x={160} y={72} anchor="middle" size={10.5} c={C.warn}>B</T>
    <path d="M196 22V200" stroke={C.line} />

    {/* the machine */}
    {states.map(({ name, from, to }, i) => {
      const y = 34 + i * 38;
      const c = i % 2 ? C.warn : C.go;
      return (
        <g key={name}>
          <Tint at={[[0, i ? C.line : c], [from, c], [to, C.line]]}>
            <rect x="212" y={y} width="88" height="26" rx="13" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" />
          </Tint>
          <T x={256} y={y + 17} anchor="middle" label size={11.5}>{name}</T>
          {i < 3 && <path d={`M256 ${y + 27}v9M253 ${y + 33}l3 3l3-3`} stroke={C.dim} />}
          {/* the timer of this state */}
          <On at={[[from, to]]}>
            <g transform={`translate(224 ${y + 21.5})`}>
              <Move linear keys={[[from, { sx: 1 }], [to, { sx: 0 }]]}>
                <path d="M0 0H64" stroke={c} strokeWidth="2" />
              </Move>
            </g>
          </On>
        </g>
      );
    })}
    <path d="M300 161H310V47H301M304 44l-3 3l3 3" stroke={C.dim} />
    <T x={256} y={190} anchor="middle" size={10.5} c={C.dim}>timer ends: next</T>
  </Stage>
);

export default Scene;
