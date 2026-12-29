import { Chip, Head, Lcd } from "../parts";
import { Person } from "../people";
import { C, Move, On, Packet, Say, Stage, T, type Key, type Span } from "../stage";

/* No public code for this one: a drawing of what the card and its tags say
   (Security, UART, LCD, results as they come in). The names on the ballot are
   shapes, and a second try by the same voter is turned away. */
export const seconds = 14;

const visits = [
  { from: 0.3, pick: 1, ok: true },
  { from: 4.9, pick: 0, ok: true },
  { from: 9.5, pick: 1, ok: false },
];
const choices = [
  { c: C.teal, d: "M0 -5a5 5 0 1 0 .1 0", bar: [[0, 0.35], [7.9, 0.35], [8.2, 0.55]] },
  { c: C.warn, d: "M-5 -5H5V5H-5Z", bar: [[0, 0.5], [3.3, 0.5], [3.6, 0.7]] },
  { c: "#a78bfa", d: "M0 -6L6 5H-6Z", bar: [[0, 0.3]] },
] as { c: string; d: string; bar: [number, number][] }[];
const BAR = 72;

const visitor = (from: number): Key[] => [
  [from, { x: -16, o: 1 }], [from + 0.9, { x: 24 }], [from + 3.5, { x: 24 }], [from + 4.2, { x: -16 }],
];

const Scene = () => (
  <Stage seconds={seconds} still={7}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "one person, one vote"]]} />}>Voting machine</Head>

    {/* the booth */}
    <rect x="50" y="30" width="134" height="118" rx="7" fill={C.panel} stroke={C.teal} />
    <Lcd
      x={58}
      y={38}
      cols={15}
      hot={[[10.9, 13]]}
      rows={[
        [[0, "Show your card"], ...visits.flatMap(({ from, ok }): [number, string][] => ok ? [[from + 1.2, "Choose:"], [from + 2.3, "Vote saved"], [from + 3.7, "Show your card"]] : [[from + 1.4, "Already voted"], [from + 3.5, "Show your card"]])],
      ]}
    />
    {choices.map(({ c, d }, i) => {
      const at: Span[] = visits.filter(({ pick, ok }) => ok && pick === i).map(({ from }) => [from + 1.9, from + 2.3]);
      return (
        <g key={d} transform={`translate(${78 + i * 39} 84)`}>
          <rect x="-15" y="-13" width="30" height="26" rx="5" fill={C.board} stroke={C.line} />
          <On at={at}>
            <rect x="-15" y="-13" width="30" height="26" rx="5" fill={c} fillOpacity="0.3" stroke={c} />
          </On>
          <path d={d} fill={c} />
        </g>
      );
    })}
    {/* card reader */}
    <path d="M58 112H176" stroke={C.line} />
    <rect x="62" y="122" width="44" height="5" rx="2" fill={C.bg} stroke={C.dim} />
    <T x={114} y={129} size={10.5} c={C.dim}>card</T>
    {visits.map(({ from, ok }) => (
      <g key={from}>
        <Move keys={[[from + 0.7, { x: 84, y: 150, o: 0 }], [from + 0.8, { o: 1 }], [from + 1.15, { y: 131 }], [from + 3.3, { y: 131, o: 1 }], [from + 3.6, { y: 150, o: 0 }]]}>
          <rect x="-15" y="-9" width="30" height="19" rx="2.5" fill={C.board} stroke={ok ? C.go : C.stop} />
          <path d="M-10 -3h8M-10 1h12" stroke={ok ? C.go : C.stop} />
        </Move>
        <On at={[[from + 1.15, from + 3.3]]}>
          {ok ? (
            <path d="M156 126l5 5l9-10" stroke={C.go} strokeWidth="2.5" />
          ) : (
            <path d="M157 121l10 10M167 121l-10 10" stroke={C.stop} strokeWidth="2.5" />
          )}
        </On>
      </g>
    ))}

    {visits.map(({ from }, i) => (
      <g key={from} transform="translate(0 192)">
        <Move linear keys={[[0, { x: -16 }], ...visitor(from)]}>
          <Person walks={[[from, from + 0.9]]} c={i === 1 ? C.go : C.ink} />
        </Move>
      </g>
    ))}
    <path d="M8 193H184" stroke={C.dim} />

    {/* UART to the counter: the vote travels locked */}
    <path d="M117 148V170H218V156" stroke={C.line} strokeWidth="1.5" />
    <T x={190} y={186} size={10.5} c={C.dim}>UART</T>
    {visits
      .filter(({ ok }) => ok)
      .map(({ from, pick }) => (
        <Packet key={from} path={[[117, 150], [117, 170], [218, 170], [218, 158]]} at={[[from + 2.3, from + 3.1]]}>
          <rect x="-8" y="-6" width="16" height="12" rx="2.5" fill={C.panel} stroke={choices[pick].c} strokeWidth="1.5" />
          <path d="M-4 -6v-2a4 4 0 0 1 8 0v2" stroke={choices[pick].c} strokeWidth="1.5" />
        </Packet>
      ))}
    <Chip x={198} y={128} w={40} h={26} pins={0} />
    <T x={218} y={145} anchor="middle" size={10.5}>count</T>

    {/* the results */}
    <path d="M200 116H308" stroke={C.dim} />
    {choices.map(({ c, d, bar }, i) => (
      <g key={d} transform={`translate(${216 + i * 38} 116)`}>
        <Move keys={[...bar.map(([time, share]): Key => [time, { sy: share }]), [seconds - 0.5, { sy: bar[bar.length - 1][1] }], [seconds, { sy: bar[0][1] }]]}>
          <rect x="-12" y={-BAR} width="24" height={BAR} fill={c} fillOpacity="0.55" />
        </Move>
        <On at={visits.filter(({ pick, ok }) => ok && pick === i).map(({ from }): Span => [from + 3, from + 4])}>
          <T x={0} y={-BAR * bar[bar.length - 1][1] - 6} anchor="middle" size={12} c={c}>+1</T>
        </On>
      </g>
    ))}
    {choices.map(({ c, d }, i) => (
      <path key={d} d={d} fill={c} transform={`translate(${264 + i * 18} 142) scale(0.8)`} />
    ))}
    <T x={308} y={186} anchor="end" size={10.5} c={C.dim}>live results</T>
  </Stage>
);

export default Scene;
