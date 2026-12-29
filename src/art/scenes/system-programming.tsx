import { Head } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Tint, type Key, type Span } from "../stage";

/* Three exercises from Phase_2/01_Code: free_and_sbrk.c watches the program break
   move as memory is taken and given back, zombie_demo leaves a dead child nobody
   waits for, and syscall64.nasm calls write and exit straight from registers. */
export const seconds = 16.5;

const HEAP: Span = [0, 5.6];
const ZOMBIE: Span = [5.6, 10.6];
const SYSCALL: Span = [10.6, 16.5];
const blocks = Array.from({ length: 5 }, (_, i) => 0.7 + i * 0.45);
const FREE = 3.6;
const CALL = 13;

const registers: [string, string, number][] = [
  ["rax", "1", 11.1],
  ["rdi", "1", 11.5],
  ["rsi", "msg", 11.9],
  ["rdx", "len", 12.3],
];

const Scene = () => (
  <Stage seconds={seconds} still={13.8}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[HEAP[0], "free_and_sbrk.c"], [ZOMBIE[0], "zombie_demo"], [SYSCALL[0], "syscall64.nasm"]]} />}>
      Phase_2/01_Code
    </Head>
    {/* which of the three */}
    {[HEAP, ZOMBIE, SYSCALL].map(([from, to], i) => (
      <g key={from}>
        <path d={`M${12 + i * 101} 29H${106 + i * 101}`} stroke={C.board} strokeWidth="3" />
        <g transform={`translate(${12 + i * 101} 29)`}>
          <Move linear keys={[[0, { sx: 0 }], [from, { sx: 0 }], [Math.min(to, seconds - 0.05), { sx: 1 }], [seconds - 0.05, { sx: 1 }], [seconds - 0.05, { sx: 0 }]]}>
            <path d="M0 0H94" stroke={C.teal} strokeWidth="3" />
          </Move>
        </g>
      </g>
    ))}

    {/* the heap, growing up from the end of bss */}
    <On at={[HEAP]}>
      <rect x="24" y="42" width="96" height="148" rx="4" fill={C.panel} stroke={C.line} />
      {[
        ["text", 172, C.dim],
        ["data", 156, C.dim],
        ["bss", 140, C.dim],
      ].map(([name, y, c]) => (
        <g key={name}>
          <path d={`M24 ${+y - 1}H120`} stroke={C.line} />
          <T x={72} y={+y + 11.5} anchor="middle" size={10.5} c={c as string}>{name}</T>
        </g>
      ))}
      {blocks.map((from, i) => (
        <Move key={from} keys={[[from, { o: 0, y: -8 }], [from + 0.25, { o: 1, y: 0 }], [FREE + (4 - i) * 0.12, { o: 1 }], [FREE + 0.3 + (4 - i) * 0.12, { o: 0 }]]}>
          <rect x="28" y={123 - i * 16} width="88" height="14" rx="2" fill={C.go} fillOpacity="0.4" stroke={C.go} />
        </Move>
      ))}
      <Move keys={[[0.7, { y: 139 }], ...blocks.flatMap((from, i): Key[] => [[from + 0.1, { y: 139 - i * 16 }], [from + 0.3, { y: 123 - i * 16 }]]), [FREE + 0.5, { y: 59 }], [FREE + 1, { y: 139 }]]}>
        <path d="M18 0H126M126 0l7 -4v8z" stroke={C.warn} strokeWidth="1.5" fill={C.warn} />
        <T x={138} y={4} size={11} c={C.warn}>program break</T>
      </Move>
      <T x={150} y={164} size={11} c={C.dim}>sbrk(0)</T>
      <Say x={150} y={182} size={12} at={[[0, "before malloc"], [blocks[0], "malloc()"], [blocks[4] + 0.4, "after malloc"], [FREE, "free()"], [FREE + 1.1, "after free"]]} />
    </On>

    {/* a child that has finished and is still in the table */}
    <On at={[ZOMBIE]}>
      <rect x="24" y="48" width="122" height="46" rx="6" fill={C.panel} stroke={C.teal} />
      <T x={85} y={67} anchor="middle" size={11.5}>parent</T>
      <Say x={85} y={84} anchor="middle" size={10.4} c={C.dim} at={[[ZOMBIE[0], "running"], [ZOMBIE[0] + 1.2, "sleep(), no wait()"]]} />
      <path d="M85 94V120" stroke={C.line} strokeWidth="1.5" />
      <Packet path={[[85, 94], [85, 120]]} at={[[ZOMBIE[0] + 0.5, ZOMBIE[0] + 0.9]]} />
      <Tint at={[[0, C.go], [ZOMBIE[0] + 2.2, C.stop]]}>
        <rect x="24" y="120" width="122" height="46" rx="6" fill={C.panel} stroke="currentColor" strokeWidth="1.5" />
        <T x={85} y={139} anchor="middle" size={11.5}>child</T>
        <Say x={85} y={156} anchor="middle" size={11} c="currentColor" at={[[ZOMBIE[0], "running"], [ZOMBIE[0] + 1.6, "exit()"], [ZOMBIE[0] + 2.2, "Z  <defunct>"]]} />
      </Tint>
      <rect x="164" y="48" width="144" height="118" rx="6" fill={C.bg} stroke={C.line} />
      <T x={173} y={66} size={11} c={C.dim}>STAT  COMMAND</T>
      <Say x={173} y={85} size={11} at={[[ZOMBIE[0], "R     parent"], [ZOMBIE[0] + 1.2, "S     parent"]]} />
      <Tint at={[[0, C.go], [ZOMBIE[0] + 2.2, C.stop]]}>
        <Say x={173} y={103} size={11} c="currentColor" at={[[ZOMBIE[0], ""], [ZOMBIE[0] + 0.9, "R     child"], [ZOMBIE[0] + 2.2, "Z     child"]]} />
      </Tint>
      <On at={[[ZOMBIE[0] + 2.8, ZOMBIE[1]]]}>
        <T x={173} y={133} size={10.5} c={C.dim}>its exit code waits</T>
        <T x={173} y={148} size={10.5} c={C.dim}>to be collected</T>
      </On>
    </On>

    {/* registers, then the kernel */}
    <On at={[SYSCALL]}>
      {registers.map(([name, value, from], i) => (
        <g key={name}>
          <T x={24} y={59 + i * 23} size={11.5} c={C.dim}>{name}</T>
          <rect x="54" y={44 + i * 23} width="60" height="20" rx="4" fill={C.panel} stroke={C.line} />
          <On at={[[from, name === "rax" ? 15 : name === "rdi" ? 15 : SYSCALL[1]]]}>
            <rect x="54" y={44 + i * 23} width="60" height="20" rx="4" fill={C.teal} fillOpacity="0.2" stroke={C.teal} />
            <T x={84} y={58.5 + i * 23} anchor="middle" size={12}>{value}</T>
          </On>
        </g>
      ))}
      <On at={[[15, SYSCALL[1]]]}>
        <T x={84} y={58.5} anchor="middle" size={12} c={C.warn}>60</T>
        <T x={84} y={81.5} anchor="middle" size={12} c={C.warn}>0</T>
      </On>
      <Say x={24} y={151} size={12} c={C.warn} at={[[SYSCALL[0], ""], [CALL - 0.2, "syscall"], [14.6, ""], [15.3, "syscall"]]} />
      <path d="M114 88H168" stroke={C.line} strokeWidth="1.5" />
      <Packet path={[[116, 88], [168, 88]]} at={[[CALL, CALL + 0.4], [15.4, 15.8]]} c={C.warn} />
      <rect x="170" y="44" width="138" height="88" rx="6" fill={C.panel} stroke={C.go} strokeOpacity="0.7" />
      <T x={239} y={64} anchor="middle" label size={12}>Kernel</T>
      <Say x={239} y={90} anchor="middle" size={11.5} c={C.go} at={[[SYSCALL[0], ""], [CALL + 0.4, "1 = write"], [15.7, "60 = exit"]]} />
      <Say x={239} y={108} anchor="middle" size={10.5} c={C.dim} at={[[SYSCALL[0], ""], [CALL + 0.4, "fd 1, stdout"], [15.7, "code 0"]]} />
      <rect x="24" y="162" width="284" height="28" rx="5" fill={C.bg} stroke={C.line} />
      <On at={[[CALL + 0.9, SYSCALL[1]]]}>
        <T x={34} y={180}>Hello World from x86_64 machine</T>
      </On>
    </On>
  </Stage>
);

export default Scene;
