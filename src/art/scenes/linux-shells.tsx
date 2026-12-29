import { Head, Window } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Tint, Type, type Key, type Span } from "../stage";

/* SPL-Udemy: each shell does one thing the last one could not, with the prompts
   and messages of its own source. Below it, fork_demo3.c: x, y and z start at 5,
   0 and 10, go up once, then fork() gives the child its own copy; the parent adds
   1 every half second and the child 3. The demo runs at half speed here. */
export const seconds = 16;

const shells = [
  { name: "femto", gain: "echo", from: 0, lines: [{ in: "FemtoShell> ", cmd: "echo hi", out: "hi" }] },
  { name: "pico", gain: "fork + exec", from: 4, lines: [{ in: "Pico shell prompt > ", cmd: "ls", out: "mycat.c  mycp.c" }] },
  { name: "nano", gain: "variables", from: 8, lines: [{ in: "Nano Shell Prompt > ", cmd: "echo $x", out: "5" }] },
  { name: "micro", gain: "redirection", from: 12, lines: [{ in: "microshell> ", cmd: "ls > out.txt", out: "" }] },
];
const LEN = 4;
const FORK = 2.2;
const STEP = 1;
const count = (by: number, start: number) =>
  Array.from({ length: 13 }, (_, i): [number, string] => [FORK + 0.9 + i * STEP, `${start + (i + 1) * by}`]);
const vars = [
  { name: "x", start: 5 },
  { name: "y", start: 0 },
  { name: "z", start: 10 },
];

const Memory = ({ y, by, c }: { y: number; by: number; c: string }) => (
  <>
    {vars.map(({ name, start }, i) => (
      <g key={name} transform={`translate(${188 + i * 40} ${y})`}>
        <T x={0} y={0} size={10.5} c={C.dim}>{name}</T>
        <Say
          x={11}
          y={0}
          size={12.5}
          c={c}
          at={by === 1 ? [[0, `${start}`], [1.4, `${start + 1}`], ...count(1, start + 1)] : [[0, `${start + 1}`], ...count(3, start + 1)]}
        />
      </g>
    ))}
  </>
);

const Scene = () => (
  <Stage seconds={seconds} still={6.6}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={shells.map(({ from, gain }) => [from, `+ ${gain}`])} />}>
      SPL-Udemy
    </Head>

    {/* the line of shells */}
    <path d="M30 42H290" stroke={C.line} strokeWidth="2" />
    {shells.map(({ name, from }, i) => (
      <Tint key={name} at={[[0, i ? C.line : C.teal], [from, C.teal], [seconds - 0.2, i ? C.line : C.teal]]}>
        <rect x={12 + i * 77} y="30" width="65" height="24" rx="12" fill={C.bg} stroke="currentColor" strokeWidth="1.5" />
        <rect x={12 + i * 77} y="30" width="65" height="24" rx="12" fill="currentColor" fillOpacity="0.14" />
        <T x={44.5 + i * 77} y={46} anchor="middle" size={11.5}>{name}</T>
      </Tint>
    ))}

    <Window x={12} y={62} w={296} h={48} />
    {shells.map(({ from, lines: [line] }) => (
      <On key={from} at={[[from, from + LEN]]}>
        <T x={20} y={90} c={C.go}>{line.in}</T>
        <Type x={20 + line.in.length * 6.6} y={90} text={line.cmd} from={from + 0.4} to={from + LEN} cps={12} />
        <On at={[[from + 1.7, from + LEN]]}>
          <T x={20} y={104} c={C.dim}>{line.out || "(in out.txt)"}</T>
        </On>
      </On>
    ))}

    {/* one process becomes two */}
    <rect x="12" y="120" width="296" height="72" rx="6" fill={C.panel} stroke={C.line} />
    <T x={20} y={135} size={10.5} c={C.dim}>fork_demo3.c</T>
    <Say x={104} y={135} size={10.5} c={C.warn} at={[[0, "x++ y++ z++"], [FORK, "fork(): two copies"], [6, "parent +1, child +3"]]} />
    <g transform="translate(0 0)">
      <rect x="20" y="143" width="150" height="19" rx="4" fill={C.teal} fillOpacity="0.14" stroke={C.teal} />
      <T x={95} y={156.5} anchor="middle" size={11}>PARENT</T>
      <Memory y={157} by={1} c={C.teal} />
    </g>
    <Move
      keys={((): Key[] => [[FORK, { y: -23, o: 0 }], [FORK + 0.1, { o: 1 }], [FORK + 0.7, { y: 0, o: 1 }], [15.6, { o: 1 }], [15.9, { o: 0 }]])()}
    >
      <rect x="20" y="166" width="150" height="19" rx="4" fill={C.panel} />
      <rect x="20" y="166" width="150" height="19" rx="4" fill={C.warn} fillOpacity="0.14" stroke={C.warn} />
      <T x={95} y={179.5} anchor="middle" size={11}>CHILD</T>
      <Memory y={180} by={3} c={C.warn} />
    </Move>
    {[C.teal, C.warn].map((c, row) => (
      <Packet key={c} path={[[172, 152.5 + row * 23], [184, 152.5 + row * 23]]} at={Array.from({ length: 12 }, (_, i): Span => [FORK + 0.6 + i * STEP, FORK + 0.9 + i * STEP])} c={c} />
    ))}
  </Stage>
);

export default Scene;
