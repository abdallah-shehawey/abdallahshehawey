import { Head, Keypad, Lcd } from "../parts";
import { C, Move, On, Say, Stage, T, type Key, type Span } from "../stage";

/* SECURITY_prog.c: three tries kept in EEPROM byte 0x12, a "Time out" that counts
   down from 5 when they run out, and "Successfully Sign in". The countdown here
   runs at twice its real speed. */
export const seconds = 14;

const attempts = [0.5, 2.9, 4.8, 8.7];
const STEP = 0.16;
const code = ["7", "3", "9", "1", "5"];
const right = ["2", "6", "0", "8", "4"];
const presses: [string, Span][] = attempts.flatMap((from, i) =>
  (i === 3 ? right : [...code.slice(i), ...code.slice(0, i)]).map((key, k): [string, Span] => [key, [from + k * STEP, from + k * STEP + 0.12]]),
);
const typed = (from: number): [number, string][] => code.map((_, i) => [from + i * STEP, "*".repeat(i + 1)]);
const refused: Span[] = [[1.5, 2.2], [3.9, 4.4], [5.8, 8.3]];
const OPEN = 10;
const shake = (from: number): Key[] => [
  [from, { x: 0 }], [from + 0.06, { x: -4 }], [from + 0.14, { x: 4 }], [from + 0.22, { x: -3 }], [from + 0.3, { x: 0 }],
];

const Scene = () => (
  <Stage seconds={seconds} still={6.6}>
    <Head side={<T x={308} y={14.5} size={10.5} anchor="end" c={C.dim}>Tries_Max 3</T>}>SECURITY_prog.c</Head>
    <Lcd
      x={12}
      y={32}
      cols={16}
      hot={refused}
      rows={[
        [[0, "Check PassWord"], [1.5, "Invalid Username"], [2.2, "Check PassWord"], [3.9, "Invalid Username"], [4.4, "Check PassWord"], [5.8, "Time out :  5"], [6.3, "Time out :  4"], [6.8, "Time out :  3"], [7.3, "Time out :  2"], [7.8, "Time out :  1"], [8.3, "Check PassWord"], [9.8, "Successfully"], [13.3, "Check PassWord"]],
        [[0, ""], ...typed(attempts[0]), [1.5, "or Password"], [2.2, "Tries Left : 2"], ...typed(attempts[1]), [3.9, "or Password"], [4.4, "Tries Left : 1"], ...typed(attempts[2]), [5.8, ""], ...typed(attempts[3]), [9.8, "Sign in"], [13.3, ""]],
      ]}
    />
    <Keypad x={22} y={84} size={20} gap={3} layout={["789/", "456*", "123-", "?0=+"]} press={presses} />
    <path d="M114 128H142V50H132M142 128H183" stroke={C.line} strokeWidth="1.5" />

    {/* the byte that survives a power cut */}
    <rect x="122" y="140" width="50" height="38" rx="5" fill={C.panel} stroke={C.warn} strokeOpacity="0.6" />
    <T x={147} y={153} anchor="middle" size={10} c={C.dim}>0x12</T>
    <Say x={147} y={171} anchor="middle" size={14} c={C.warn} at={[[0, "3"], [1.5, "2"], [3.9, "1"], [5.8, "0"], [8.3, "3"]]} />

    {/* the safe */}
    <Move keys={refused.flatMap(([from]) => shake(from))}>
      <rect x="184" y="34" width="124" height="146" rx="8" fill={C.panel} stroke={C.dim} strokeWidth="2" />
      <path d="M196 180v8h16v-8M280 180v8h16v-8" stroke={C.dim} strokeWidth="2" />
      <rect x="194" y="44" width="104" height="126" rx="5" fill="hsl(220 20% 4%)" stroke={C.line} />
      {/* inside */}
      <path d="M194 108H298" stroke={C.line} strokeWidth="2" />
      <On at={[[OPEN + 0.7, 13]]}>
        <rect x="194" y="44" width="104" height="126" rx="5" fill={C.warn} opacity="0.1" />
      </On>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={242 + (i % 2) * 24 - (i === 2 ? -12 : 0)} y={i === 2 ? 84 : 95} width="22" height="11" rx="2" fill={C.warn} fillOpacity="0.55" stroke={C.warn} />
      ))}
      <path d="M244 150h40v18h-40zM244 158h40" stroke={C.teal} opacity="0.7" />

      {/* the door swings on its left edge */}
      <g transform="translate(194 44)">
        <Move keys={[[OPEN + 0.6, { sx: 1 }], [OPEN + 1.4, { sx: 0.2 }], [12.6, { sx: 0.2 }], [13.3, { sx: 1 }]]}>
          <rect width="104" height="126" rx="5" fill={C.board} stroke={C.teal} strokeWidth="1.5" />
          <rect x="8" y="8" width="88" height="110" rx="4" stroke={C.line} />
          {[26, 63, 100].map((y) => (
            <Move key={y} keys={[[OPEN, { x: 0 }], [OPEN + 0.5, { x: -9 }], [13.3, { x: -9 }], [13.6, { x: 0 }]]}>
              <rect x="94" y={y - 4} width="14" height="8" rx="2" fill={C.dim} />
            </Move>
          ))}
          <g transform="translate(50 63)">
            <circle r="27" fill={C.panel} stroke={C.teal} />
            <Move keys={[[OPEN - 0.1, { r: 0 }], [OPEN + 0.55, { r: 270 }], [13.3, { r: 270 }], [13.8, { r: 0 }]]}>
              <path d="M0 -21V21M-21 0H21M-15 -15L15 15M15 -15L-15 15" stroke={C.teal} strokeWidth="2" opacity="0.8" />
              <circle cy="-21" r="4" fill={C.teal} />
            </Move>
            <circle r="7" fill={C.board} stroke={C.teal} strokeWidth="1.5" />
          </g>
        </Move>
      </g>
      <On at={refused}>
        <rect x="184" y="34" width="124" height="146" rx="8" stroke={C.stop} strokeWidth="2.5" />
      </On>
      <On at={[[9.8, 13.3]]}>
        <rect x="184" y="34" width="124" height="146" rx="8" stroke={C.go} strokeWidth="2.5" />
      </On>
    </Move>
  </Stage>
);

export default Scene;
