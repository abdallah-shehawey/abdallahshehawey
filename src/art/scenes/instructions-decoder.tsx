import { Bits, Head } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, type Key } from "../stage";

/* Assempler.c turning five lines of its own test file into machine code. The hex
   words are the ones in MachineCodeFile.text; the 32 bits are those words, split
   the way an ARM data-processing instruction is. */
export const seconds = 15;

const LEN = 3;
const program = [
  { code: "MOV R0, #10", hex: "E3A0000A", op: "MOV", rn: "-", rd: "R0", op2: "#10" },
  { code: "ADD R2, R0, R1", hex: "E0802001", op: "ADD", rn: "R0", rd: "R2", op2: "R1" },
  { code: "SUB R3, R2, R0", hex: "E0423000", op: "SUB", rn: "R2", rd: "R3", op2: "R0" },
  { code: "CMP R3, R0", hex: "E1530000", op: "CMP", rn: "R3", rd: "-", op2: "R0" },
  { code: "LSL R10, R0, #2", hex: "E1A0A100", op: "LSL", rn: "-", rd: "R10", op2: "R0, #2" },
].map((line, i) => ({ ...line, from: i * LEN }));

/* cond 31-28 · 00 I · opcode 24-21 · S · Rn 19-16 · Rd 15-12 · operand 2 */
const fields = [
  { name: "cond", key: "cond", from: 0, bits: 4, c: C.dim, late: 0.7 },
  { name: "opcode", key: "op", from: 4, bits: 8, c: C.teal, late: 0.9 },
  { name: "Rn", key: "rn", from: 12, bits: 4, c: C.go, late: 1.2 },
  { name: "Rd", key: "rd", from: 16, bits: 4, c: C.warn, late: 1.45 },
  { name: "operand 2", key: "op2", from: 20, bits: 12, c: "#a78bfa", late: 1.7 },
] as const;
const W = 9.25;
const bitOf = (hex: string, i: number) => ((parseInt(hex, 16) >>> (31 - i)) & 1) as 0 | 1;
const lineY = (i: number) => 42 + i * 16;

const Scene = () => (
  <Stage seconds={seconds} still={5.4}>
    <Head side={<T x={308} y={14.5} size={10.5} anchor="end" c={C.dim}>ARM, 32 bits</T>}>Assempler.c</Head>

    {/* source on the left, machine code on the right */}
    <rect x="12" y="29" width="146" height="85" rx="5" fill={C.panel} stroke={C.line} />
    <rect x="206" y="29" width="102" height="85" rx="5" fill={C.panel} stroke={C.line} />
    <path d="M164 71H198M192 66l6 5l-6 5" stroke={C.dim} strokeWidth="1.5" />
    <Move keys={program.flatMap(({ from }, i): Key[] => [[from, { y: i * 16 }], [from + LEN - 0.3, { y: i * 16 }]])}>
      <rect x="16" y="31" width="138" height="15" rx="3" fill={C.teal} fillOpacity="0.18" />
    </Move>
    {program.map(({ code, hex, from }, i) => (
      <g key={code}>
        <T x={22} y={lineY(i)} size={11.5}>{code}</T>
        <T x={222} y={lineY(i)} size={11.5} c={C.line}>--------</T>
        <On at={[[from + 2.1, seconds - 0.2]]}>
          <rect x="216" y={lineY(i) - 10} width="82" height="14" fill={C.panel} />
          <T x={222} y={lineY(i)} size={11.5} c={C.teal}>{hex}</T>
        </On>
      </g>
    ))}

    {/* the fields, filled one by one */}
    {fields.map(({ name, key, from, bits, c, late }) => {
      const x = 12 + from * W;
      const w = bits * W;
      return (
        <g key={name}>
          <T x={x + w / 2} y={130} anchor="middle" size={10} c={c}>{name}</T>
          <Bits
            x={x}
            y={136}
            w={W}
            h={17}
            lit={c}
            bits={Array.from({ length: bits }, (_, i) => [
              [0, 0],
              ...program.flatMap(({ from: start, hex }): [number, 0 | 1][] => [[start, 0], [start + late, bitOf(hex, from + i)]]),
            ])}
          />
          <path d={`M${x + 1.5} 158v4h${w - 3}v-4`} stroke={c} opacity="0.6" />
          <Say
            x={x + w / 2}
            y={175}
            anchor="middle"
            size={11.5}
            at={program.flatMap((line): [number, string][] => [[line.from, ""], [line.from + late, key === "cond" ? "AL" : line[key]]])}
          />
          {program.map(({ from: start }, i) => (
            <Packet key={i} path={[[70, lineY(i) - 4], [x + w / 2, 134]]} at={[[start + late - 0.42, start + late]]} c={c} />
          ))}
        </g>
      );
    })}
    <Say
      x={12}
      y={193}
      size={11}
      c={C.dim}
      at={program.flatMap((line): [number, string][] => [[line.from, "pass 2"], [line.from + 1.95, `0x${line.hex}`]])}
    />
    <T x={308} y={193} size={10.5} c={C.dim} anchor="end">base | Rn &lt;&lt; 16 | Rd &lt;&lt; 12</T>
  </Stage>
);

export default Scene;
