import { Head } from "../parts";
import { C, Move, On, Say, Stage, T, Tint, type Key, type Span } from "../stage";

/* No public code for this one. The two figures are the card's own: memory down by
   25% (20 blocks to 15) and execution 30% faster, so the lower dot really does
   go round 1.3 times for every lap of the upper one. */
export const seconds = 14;

const SQUEEZE = 2.6;
const DONE = 5;
const RACE: Span = [5.4, 13.4];
const gone = [3, 7, 8, 14, 17];
const block = (i: number): [number, number] => [18 + (i % 5) * 24, 39 + Math.floor(i / 5) * 24];
const kept = Array.from({ length: 20 }, (_, i) => i).filter((i) => !gone.includes(i));

const lap = (speed: number, y: number): Key[] => {
  const keys: Key[] = [];
  const length = 2 * (84 + 30);
  let t = 0;
  const perSide = [84, 30, 84, 30];
  const corners = [[208, y], [292, y], [292, y + 30], [208, y + 30]];
  for (let i = 0; ; i++) {
    keys.push([t, { x: corners[i % 4][0], y: corners[i % 4][1] }]);
    const next = t + (perSide[i % 4] / length) * (1.6 / speed);
    if (next > RACE[1] - RACE[0]) break;
    t = next;
  }
  return keys.map(([time, to]) => [RACE[0] + time, to]);
};
const laps = (speed: number): [number, string][] =>
  Array.from({ length: Math.floor((RACE[1] - RACE[0]) / (1.6 / speed)) }, (_, i) => [RACE[0] + (i + 1) * (1.6 / speed), `${i + 1}`]);

const Scene = () => (
  <Stage seconds={seconds} still={9}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "before"], [SQUEEZE, "optimizing"], [DONE, "after"], [seconds - 0.4, "before"]]} />}>
      Firmware image
    </Head>

    {/* memory */}
    <rect x="12" y="34" width="126" height="102" rx="6" fill={C.panel} stroke={C.line} />
    {Array.from({ length: 20 }, (_, i) => {
      const [x, y] = block(i);
      const slot = kept.indexOf(i);
      if (slot < 0) {
        const at = SQUEEZE + gone.indexOf(i) * 0.25;
        return (
          <Move key={i} keys={[[0, { x, y, o: 1 }], [at, { x, y, o: 1 }], [at + 0.35, { x: x + 4, y: y + 10, o: 0 }], [seconds - 0.4, { x, y, o: 0 }], [seconds, { o: 1 }]]}>
            <rect width="20" height="18" rx="3" fill={C.stop} fillOpacity="0.5" stroke={C.stop} />
          </Move>
        );
      }
      const [nx, ny] = block(slot);
      return (
        <Move key={i} keys={[[SQUEEZE + 1.4, { x, y }], [SQUEEZE + 2.1, { x: nx, y: ny }], [seconds - 0.5, { x: nx, y: ny }], [seconds, { x, y }]]}>
          <Tint at={[[0, C.dim], [DONE, C.teal], [seconds - 0.4, C.dim]]}>
            <rect width="20" height="18" rx="3" fill="currentColor" fillOpacity="0.35" stroke="currentColor" />
          </Tint>
        </Move>
      );
    })}
    <On at={[[DONE, seconds - 0.4]]}>
      <rect x="16" y="110" width="118" height="23" rx="3" stroke={C.go} strokeDasharray="4 4" />
      <T x={75} y={126} anchor="middle" size={11} c={C.go}>free</T>
      <T x={14} y={166} size={20} c={C.teal} label>-25%</T>
    </On>
    <T x={14} y={184} size={11} c={C.dim}>memory usage</T>

    {/* speed: the same loop, before and after */}
    <path d="M150 30V190" stroke={C.line} />
    {[
      { y: 44, name: "before", c: C.dim, speed: 1 },
      { y: 106, name: "after", c: C.teal, speed: 1.3 },
    ].map(({ y, name, c, speed }) => (
      <g key={name}>
        <rect x="208" y={y} width="84" height="30" rx="2" stroke={C.line} strokeWidth="5" />
        <T x={160} y={y + 12} size={11} c={c}>{name}</T>
        <T x={250} y={y + 19} anchor="middle" size={10.5} c={C.dim}>main loop</T>
        <Say x={160} y={y + 32} size={17} c={c} at={[[0, ""], [RACE[0], "0"], ...laps(speed), [seconds - 0.4, ""]]} />
        <Move linear keys={lap(speed, y)}>
          <circle r="5" fill={c} />
        </Move>
      </g>
    ))}
    <On at={[[DONE, seconds - 0.4]]}>
      <T x={160} y={166} size={20} c={C.teal} label>+30%</T>
    </On>
    <T x={160} y={184} size={11} c={C.dim}>execution speed</T>
  </Stage>
);

export default Scene;
