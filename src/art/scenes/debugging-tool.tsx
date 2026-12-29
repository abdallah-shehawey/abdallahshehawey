import { Head } from "../parts";
import { C, Move, On, Say, Stage, T, Tint, type Key, type Span } from "../stage";

/* No public code for this one. The only figure is the card's: testing time down by
   30%, so the lower bar covers the same eight tests in 70% of the time. The code on
   the left is an ordinary off-by-one, not a sample of the tool. */
export const seconds = 13;

const GO = 0.6;
const LONG = 10;
const SHORT = LONG * 0.7;
const TESTS = 8;
const lines = ["int sum = 0;", "for (i = 0;", "     i <= 8; i++)", "  sum += buf[i];", "return sum;"];
/* The line the debugger stands on, and when. */
const steps: [number, number][] = [[0, 0], [1.2, 1], [2, 2], [2.8, 3], [3.6, 1], [4.2, 2], [5, 3], [7.6, 4]];
const STOP: Span = [5, 7.6];

const Scene = () => (
  <Stage seconds={seconds} still={6.2}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "running"], [STOP[0], "breakpoint"], [STOP[1], "fixed"], [seconds - 0.4, "running"]]} />}>
      Debugging tool
    </Head>

    {/* code */}
    <rect x="12" y="29" width="176" height="86" rx="5" fill={C.panel} stroke={C.line} />
    <path d="M34 29V115" stroke={C.line} />
    <Move keys={steps.flatMap(([from, line], i): Key[] => [[from, { y: line * 16 }], [(steps[i + 1]?.[0] ?? seconds) - 0.18, { y: line * 16 }]])}>
      <rect x="35" y="33" width="152" height="15" fill={C.teal} fillOpacity="0.18" />
      <path d="M38 37l5 3.5l-5 3.5z" fill={C.teal} />
    </Move>
    <circle cx="23" cy="88.5" r="4.5" fill={C.stop} />
    {lines.map((line, i) => (
      <g key={line}>
        {i === 2 ? (
          <Say x={50} y={44 + i * 16} size={11} at={[[0, line], [STOP[1] - 0.8, "     i < 8; i++)"], [seconds - 0.4, line]]} />
        ) : (
          <T x={50} y={44 + i * 16} size={11}>{line}</T>
        )}
      </g>
    ))}

    {/* what the tool sees */}
    <rect x="198" y="29" width="110" height="86" rx="5" fill={C.panel} stroke={C.line} />
    <T x={206} y={44} size={10.5} c={C.dim}>watch</T>
    <T x={206} y={62} size={11}>i</T>
    <Say x={300} y={62} size={11} anchor="end" c={C.teal} at={[[0, "0"], [3.6, "1"], [STOP[0], "8"], [STOP[1], "7"], [seconds - 0.4, "0"]]} />
    <T x={206} y={79} size={11}>buf</T>
    <T x={300} y={79} size={11} anchor="end" c={C.teal}>8 items</T>
    <On at={[STOP]}>
      <rect x="203" y="88" width="100" height="20" rx="4" fill={C.stop} fillOpacity="0.2" stroke={C.stop} />
      <T x={253} y={102} anchor="middle" size={11} c={C.stop}>past the end</T>
    </On>
    <On at={[[STOP[1], seconds - 0.4]]}>
      <rect x="203" y="88" width="100" height="20" rx="4" fill={C.go} fillOpacity="0.2" stroke={C.go} />
      <T x={253} y={102} anchor="middle" size={11} c={C.go}>in range</T>
    </On>

    {/* the same tests, with and without it */}
    {[
      { y: 136, name: "by hand", length: LONG, c: C.dim },
      { y: 164, name: "with it", length: SHORT, c: C.go },
    ].map(({ y, name, length, c }) => (
      <g key={name}>
        <T x={12} y={y + 11} size={11} c={c}>{name}</T>
        {Array.from({ length: TESTS }, (_, i) => {
          const w = (212 * length) / LONG / TESTS;
          return (
            <Tint key={i} at={[[0, C.board], [GO + ((i + 1) * length) / TESTS, c], [seconds - 0.3, C.board]]}>
              <rect x={70 + i * w} y={y} width={w - 2.5} height="15" rx="2.5" fill="currentColor" />
            </Tint>
          );
        })}
        <Move linear keys={[[0, { x: 70 }], [GO, { x: 70 }], [GO + length, { x: 70 + (212 * length) / LONG }], [seconds - 0.1, { x: 70 + (212 * length) / LONG }]]}>
          <path d={`M-1 ${y - 4}v23`} stroke={C.ink} strokeWidth="1.5" />
        </Move>
      </g>
    ))}
    <On at={[[GO + SHORT, seconds - 0.3]]}>
      <path d="M220 171.500H280M224 168l-4 3.500l4 3.500M276 168l4 3.500l-4 3.500" stroke={C.teal} />
      <T x={250} y={192} anchor="middle" size={12} c={C.teal}>-30% time</T>
    </On>
  </Stage>
);

export default Scene;
