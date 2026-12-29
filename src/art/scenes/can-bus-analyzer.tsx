import { Head } from "../parts";
import { C, Move, On, Say, Stage, T, type Span } from "../stage";

/* No public code for this one, so it shows only what any CAN bus does and what
   the card says the tool is for: watching the two wires and debugging them. The
   frame is a standard one, its CRC-15 worked out here; the last one is broken. */
export const seconds = 13.5;

const bitsOf = (value: number, length: number) => Array.from({ length }, (_, i) => (value >> (length - 1 - i)) & 1);
const crc15 = (bits: number[]) =>
  bits.reduce((crc, bit) => {
    const next = bit ^ ((crc >> 14) & 1);
    return ((crc << 1) & 0x7fff) ^ (next ? 0x4599 : 0);
  }, 0);

const frame = (id: number, data: number[]) => {
  const head = [0, ...bitsOf(id, 11), 0, 0, 0, ...bitsOf(data.length, 4), ...data.flatMap((byte) => bitsOf(byte, 8))];
  return [...head, ...bitsOf(crc15(head), 15), 1, 0, 1, 1, 1, 1, 1, 1, 1, 1];
};
const good = [frame(0x135, [0x3a, 0x5c]), frame(0x2c6, [0x91, 0x0f])];
/* A node that sees a bad bit answers with six dominant bits in a row. */
const broken = [...frame(0x3e2, [0x64, 0xb2]).slice(0, 38), 0, 0, 0, 0, 0, 0, ...Array(17).fill(1)];
const frames = [good[0], good[1], broken];
const LEN = 4.3;
const SENT = 2.9;
const X = 26;
const W = (308 - X) / good[0].length;
const from = (n: number) => 0.4 + n * LEN;

const wire = (bits: number[], sign: 1 | -1) =>
  bits.map((bit, i) => `${i ? "V" : `M${X} `}${92 + (bit ? sign * 3 : sign * 17)}H${(X + (i + 1) * W).toFixed(1)}`).join("");

const fields = [
  { name: "ID", at: 1, bits: 11, c: C.teal },
  { name: "DLC", at: 15, bits: 4, c: C.warn },
  { name: "DATA", at: 19, bits: 16, c: C.go },
  { name: "CRC", at: 35, bits: 15, c: "#a78bfa" },
  { name: "ACK", at: 51, bits: 1, c: C.teal },
];
const nodes = ["Node A", "Node B", "Node C"];

const Scene = () => (
  <Stage seconds={seconds} still={11.9}>
    <clipPath id="can-window">
      <rect x={X} y="70" width={307 - X} height="44" />
    </clipPath>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.dim} at={[[0, "bus idle"], ...[0, 1, 2].flatMap((n): [number, string][] => [[from(n), `${nodes[n]} sends`], [from(n) + SENT, "bus idle"]])]} />}>
      CAN bus analyzer
    </Head>

    {nodes.map((name, i) => {
      const x = 14 + i * 102;
      const busy: Span[] = [[from(i), from(i) + SENT]];
      return (
        <g key={name}>
          <path d={`M${x + 44} 54V66`} stroke={C.line} strokeWidth="2" />
          <rect x={x} y="29" width="88" height="25" rx="5" fill={C.panel} stroke={C.line} />
          <On at={busy}>
            <rect x={x} y="29" width="88" height="25" rx="5" fill={C.teal} fillOpacity="0.14" stroke={C.teal} />
            <path d={`M${x + 44} 54V66`} stroke={C.teal} strokeWidth="2" />
          </On>
          <T x={x + 44} y={46} anchor="middle" label size={11.5}>{name}</T>
        </g>
      );
    })}
    {/* A and B start together: the lower ID stays on the bus, the other waits */}
    <On at={[[from(0) + 0.6, from(1)]]}>
      <T x={166} y={64.5} size={9.8} c={C.warn}>waits</T>
    </On>

    <rect x="12" y="69" width="296" height="46" rx="4" fill={C.panel} stroke={C.line} />
    <g clipPath="url(#can-window)">
      {frames.map((bits, n) => (
        <On key={n} at={[[from(n), from(n) + LEN - 0.15]]}>
          <path d={wire(bits, -1)} stroke={C.warn} strokeWidth="1.5" />
          <path d={wire(bits, 1)} stroke={C.teal} strokeWidth="1.5" />
        </On>
      ))}
      {/* the part of the frame that has not been sent yet */}
      <Move
        linear
        keys={[[0, { x: 0 }], ...[0, 1, 2].flatMap((n): [number, { x: number }][] => [[from(n), { x: 0 }], [from(n) + SENT, { x: 308 - X }], [from(n) + LEN - 0.02, { x: 308 - X }], [from(n) + LEN - 0.02, { x: 0 }]])]}
      >
        <rect x={X} y="70" width="300" height="44" fill={C.panel} />
        <path d={`M${X} 89H320M${X} 95H320`} stroke={C.line} />
        <path d={`M${X} 70V114`} stroke={C.ink} strokeWidth="1.5" />
      </Move>
    </g>
    <T x={16} y={80} size={9.5} c={C.warn}>H</T>
    <T x={16} y={111} size={9.5} c={C.teal}>L</T>

    {/* decoded as it goes by */}
    {fields.map(({ name, at, bits, c }) => {
      const x = X + at * W;
      const w = Math.max(bits * W, 0);
      const seen = [0, 1, 2]
        .filter((n) => n < 2 || at < 35)
        .map((n): Span => [from(n) + ((at + bits) * W * SENT) / (308 - X), from(n) + LEN - 0.15]);
      return (
        <g key={name}>
          <path d={`M${x + 1} 119v5h${Math.max(w - 2, 2)}v-5`} stroke={c} opacity="0.45" />
          <On at={seen}>
            <path d={`M${x + 1} 119v5h${Math.max(w - 2, 2)}v-5`} stroke={c} strokeWidth="2" />
            <T x={x + w / 2} y={137} anchor="middle" size={10.5} c={c}>{name}</T>
          </On>
        </g>
      );
    })}

    {/* the analyzer's log */}
    <rect x="12" y="145" width="296" height="48" rx="5" fill={C.bg} stroke={C.line} />
    {nodes.map((name, n) => (
      <On key={name} at={[[from(n) + SENT, seconds - 0.2]]}>
        <T x={22} y={159 + n * 14} size={11}>{name}</T>
        <T x={88} y={159 + n * 14} size={11} c={n < 2 ? C.go : C.stop}>{n < 2 ? "frame OK" : "CRC error, error flag on the bus"}</T>
      </On>
    ))}
    <path d="M78 150V188" stroke={C.line} />
  </Stage>
);

export default Scene;
