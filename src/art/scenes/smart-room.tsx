import { Head, Lcd, side } from "../parts";
import { Fan, Person, spin } from "../people";
import { C, Move, On, Read, Say, Stage, T, lerp, type Span } from "../stage";

/* APP_Layer of the Smart Room: an LDR beside each lamp checks that it really lit
   (over 50 means ON, less means "Lamp has Error"), and when the presence sensor
   sees nobody for three timer counts the lamps go off by themselves. */
export const seconds = 14;

const IN: Span = [0.4, 2.2];
const OUT: Span = [7.6, 9];
const counts = [9.6, 10.3, 11];
const lamps: { x: number; at: Span[]; ldr: [number, number][] }[] = [
  { x: 96, at: [[2.8, 11.1]], ldr: [[2.8, 8], [3, 82], [11.1, 82], [11.3, 8]] },
  { x: 164, at: [[3.4, 11.1]], ldr: [[3.4, 9], [3.6, 79], [11.1, 79], [11.3, 9]] },
  { x: 232, at: [[6, 11.1]], ldr: [[6, 7], [6.2, 81], [11.1, 81], [11.3, 7]] },
];
const present: Span[] = [[1, 8.6]];

const Scene = () => (
  <Stage seconds={seconds} still={4.6}>
    <Head side={<Say {...side} c={C.teal} at={[[0, "Room Options :"], [2.6, "1- Led1 ON/OFF"], [3.2, "2- Led2 ON/OFF"], [3.9, "3- Led3 ON/OFF"], [6.6, "Room Options :"], [9.6, "nobody: 1"], [10.3, "nobody: 2"], [11, "nobody: 3"], [12.6, "Room Options :"]]} />}>
      APP_Layer
    </Head>

    {/* the room */}
    <path d="M24 32H308V146H24Z" fill={C.panel} stroke={C.teal} />
    <path d="M24 146H308" stroke={C.dim} strokeWidth="1.5" />
    {lamps.map(({ x, at, ldr }, i) => (
      <g key={x} transform={`translate(${x} 32)`}>
        <On at={at}>
          <path d="M-7 18L-34 114H34L7 18Z" fill={C.warn} opacity="0.13" />
        </On>
        <path d="M0 0V9" stroke={C.dim} />
        <path d="M-9 18a9 9 0 0 1 18 0z" fill={C.board} stroke={C.dim} />
        <On at={at}>
          <path d="M-9 18a9 9 0 0 1 18 0z" fill={C.warn} />
        </On>
        {i === 2 && (
          <On at={[[4.2, 6]]}>
            <path d="M-9 18a9 9 0 0 1 18 0z" fill={C.stop} fillOpacity="0.5" stroke={C.stop} />
            <path d="M-4 25l8 8M4 25l-8 8" stroke={C.stop} strokeWidth="1.5" />
          </On>
        )}
        {/* its LDR */}
        <circle cx="0" cy="47" r="7" fill={C.board} stroke={C.teal} strokeOpacity="0.7" />
        <path d="M-4 47h2l1.5 -3l2 6l1.5 -3h1.5" stroke={C.teal} />
        <Read x={0} y={68} anchor="middle" size={11} from={0} to={13} every={0.1} of={(t) => `${lerp(ldr, t).toFixed(0)}`} />
      </g>
    ))}
    <T x={266} y={100} size={10.5} c={C.dim}>LDR</T>
    <g transform="translate(284 128)">
      <Fan r={10} keys={spin([[0, 2.2, 0], [2.2, 11, 0.8], [11, 14, 0]])} />
    </g>

    {/* presence sensor over the door */}
    <rect x="28" y="66" width="12" height="9" rx="2" fill={C.board} stroke={C.dim} />
    <T x={44} y={74} size={10} c={C.dim}>IR</T>
    <On at={present}>
      <path d="M34 77L60 146H28Z" fill={C.go} opacity="0.16" />
      <circle cx="34" cy="70.5" r="2.5" fill={C.go} />
    </On>
    <On at={[[8.6, 11.2]]}>
      <circle cx="34" cy="70.5" r="2.5" fill={C.stop} />
    </On>
    <g transform="translate(24 98)">
      <path d="M0 0V48" stroke={C.bg} strokeWidth="4" />
      <Move keys={[[0, { sx: 0.15 }], [0.35, { sx: 1 }], [1.6, { sx: 1 }], [2.2, { sx: 0.15 }], [8.2, { sx: 0.15 }], [8.6, { sx: 1 }], [9.2, { sx: 1 }], [9.8, { sx: 0.15 }]]}>
        <path d="M0 0H-16V48H0Z" fill={C.board} stroke={C.teal} />
      </Move>
    </g>
    <g transform="translate(0 145)">
      <Move linear keys={[[0, { x: -20 }], [IN[0], { x: -20 }], [IN[1], { x: 130 }], [OUT[0], { x: 130 }], [OUT[0], { x: 130 }], [OUT[1], { x: -20 }]]}>
        <On at={[[0, OUT[0]]]}>
          <Person walks={[IN]} />
        </On>
        <On at={[[OUT[0], seconds]]}>
          <Person walks={[OUT]} flip />
        </On>
      </Move>
    </g>

    <Lcd
      x={24}
      y={153}
      cols={20}
      hot={[[4.2, 6]]}
      rows={[
        [[0, "Press enter to open"], [2.6, "Lamp1 Option :"], [3.2, "Lamp2 Option :"], [3.9, "Lamp3 Option :"], [6.8, "Room Options : "], [11.1, "Session Time Out"], [13, "Press enter to open"]],
        [[0, "system"], [2.6, "1 : ON       2 : OFF"], [3, "LED Status : ON"], [3.2, "1 : ON       2 : OFF"], [3.6, "LED Status : ON"], [3.9, "1 : ON       2 : OFF"], [4.2, "  Lamp has Error"], [6, "LED Status : ON"], [6.8, "1- Led1 ON/OFF"], [11.1, ""], [13, "system"]],
      ]}
    />
    {/* empty-room counter, one bar per timer count */}
    <T x={196} y={169} size={10.5} c={C.dim}>empty room</T>
    {counts.map((from, i) => (
      <g key={from}>
        <rect x={196 + i * 38} y="176" width="34" height="9" rx="3" fill={C.board} stroke={C.line} />
        <On at={[[from, 13]]}>
          <rect x={196 + i * 38} y="176" width="34" height="9" rx="3" fill={C.warn} />
        </On>
      </g>
    ))}
  </Stage>
);

export default Scene;
