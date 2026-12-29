import { Chip, Head, Keypad, Lcd } from "../parts";
import { C, Move, On, Packet, Read, Say, Stage, T, lerp, type Span } from "../stage";

/* Four HAL drivers of the suite, each on top of the MCAL driver it calls:
   KPD_prog.c scans the columns low one by one, Servo_Motor_prog.c turns an angle
   into OCR1A, US_prog.c times the echo in ICR1 and LM35_prog.c scales the ADC.
   Keys, pins and formulas are the library's own; the readings are examples. */
export const seconds = 16;

const acts = [
  { from: 0, to: 4, hal: "KPD + CLCD", mcal: "DIO", reg: "PORTD", pin: "PD0–PD7" },
  { from: 4, to: 8, hal: "SERVO", mcal: "TIMER", reg: "OCR1A", pin: "PD5" },
  { from: 8, to: 12, hal: "ULTRA_SONIC", mcal: "TIMER ICU", reg: "ICR1", pin: "PD7, PD6" },
  { from: 12, to: 16, hal: "LM35", mcal: "ADC", reg: "ADC", pin: "ADC0" },
];
const during = (i: number): Span[] => [[acts[i].from, acts[i].to]];
const layers = [
  { name: "HAL", y: 32, c: C.teal },
  { name: "MCAL", y: 74, c: C.go },
  { name: "register", y: 116, c: C.warn },
] as const;

const keys = ["789/", "456*", "123-", "?0=+"];
const presses: [string, Span][] = [["4", [1, 1.4]], ["2", [2.1, 2.5]], ["+", [3, 3.3]]];
/* The column driven low, and since when. A held key holds the scan on its column. */
const scan: [number, number][] = [
  [0, 0], [0.25, 1], [0.5, 2], [0.75, 3], [0.95, 0], [1.5, 1], [1.7, 2], [1.9, 3], [2.05, 0], [2.08, 1],
  [2.6, 2], [2.8, 3], [3.4, 0], [3.6, 1], [3.8, 2],
];

/* deg × 0.00556 + 1.5, × 1000 */
const angle: [number, number][] = [[4.4, 0], [5, -90], [5.6, -90], [6.6, 90], [7.2, 90], [7.7, 0]];
const ocr = (t: number) => Math.round((lerp(angle, t) / 180 + 1.5) * 1000);
const echo: [number, number][] = [[8.9, 0], [10.3, 1157]];
const heat: [number, number][] = [[12.3, 49], [15, 64]];

const Scene = () => (
  <Stage seconds={seconds} still={6.4}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.dim} at={acts.map(({ from, pin }) => [from, pin])} />}>
      APP / HAL / MCAL
    </Head>

    {/* The layers a call goes down through */}
    {layers.map(({ name, y, c }, i) => (
      <g key={name}>
        <rect x="12" y={y} width="98" height="32" rx="5" fill={C.panel} stroke={c} strokeOpacity="0.6" />
        <T x={20} y={y + 12} size={9.5} c={c}>{name}</T>
        <Say
          x={20}
          y={y + 25.5}
          size={11.5}
          at={acts.map((act) => [act.from, [act.hal, act.mcal, act.reg][i]])}
        />
        {i < 2 && <path d={`M61 ${y + 32}v10`} stroke={C.line} strokeWidth="1.5" />}
      </g>
    ))}
    <path d="M61 148V166H133" stroke={C.line} strokeWidth="1.5" />
    <Packet
      path={[[61, 64], [61, 76], [61, 106], [61, 118], [61, 148], [61, 166], [130, 166]]}
      at={Array.from({ length: 13 }, (_, i) => [0.3 + i * 1.2, 1.2 + i * 1.2])}
    />
    <Chip x={136} y={76} w={46} h={104} pins={10} />
    <g transform="translate(163 128) rotate(-90)">
      <T x={0} y={0} anchor="middle" label size={12}>ATmega32</T>
    </g>

    {/* KPD + CLCD */}
    <On at={during(0)}>
      <Lcd x={200} y={30} cols={14} rows={[[[0, "Key : "], [1, "Key : 4"], [2.1, "Key : 42"], [3, "Key : 42+"], [4, ""]]]} />
      <path d="M182 95H196V42H200M182 118H222" stroke={C.line} strokeWidth="1.5" />
      <Packet path={[[182, 95], [196, 95], [196, 42], [202, 42]]} at={[[0.75, 1.1], [1.85, 2.2], [2.75, 3.1]]} c={C.go} />
      <Keypad x={226} y={76} size={18} gap={2.5} layout={keys} press={presses} />
      {/* the column low right now */}
      <Move
        keys={scan.flatMap(([from, column], i) => [[from, { x: column * 20.5 }], [scan[i + 1]?.[0] ?? 4, { x: column * 20.5 }]] as [number, { x: number }][])}
      >
        <rect x="224.5" y="74.5" width="21" height="82.5" rx="3" stroke={C.warn} strokeOpacity="0.8" />
      </Move>
      <T x={265} y={178} anchor="middle" size={10.5} c={C.warn}>column low</T>
    </On>

    {/* SERVO */}
    <On at={during(1)}>
      <path d="M182 128H216" stroke={C.line} strokeWidth="1.5" />
      <rect x="216" y="100" width="82" height="42" rx="5" fill={C.panel} stroke={C.teal} />
      <circle cx="246" cy="121" r="14" fill={C.board} stroke={C.dim} />
      <g transform="translate(246 121)">
        <Move linear keys={angle.map(([time, r]) => [time, { r }])}>
          <path d="M-5 0V-40a5 5 0 0 1 10 0V0a5 5 0 0 1-10 0" fill={C.board} stroke={C.teal} strokeWidth="1.5" />
          <circle cy="-38" r="1.8" fill={C.teal} />
        </Move>
        <circle r="3.5" fill={C.teal} />
      </g>
      <Read x={204} y={44} size={11} from={4} to={8} every={0.1} of={(t) => `${lerp(angle, t).toFixed(0)}°`} />
      <Read x={308} y={44} size={11} anchor="end" c={C.warn} from={4} to={8} every={0.1} of={(t) => `OCR1A ${ocr(t)}`} />
      {/* the pulse, as wide as OCR1A */}
      <path d="M200 178H308" stroke={C.line} />
      <g transform="translate(204 178)">
        <Move linear keys={angle.map(([time, deg]) => [time, { sx: (deg / 180 + 1.5) / 2 }])}>
          <rect y="-18" width="84" height="18" fill={C.warn} fillOpacity="0.3" stroke={C.warn} vectorEffect="non-scaling-stroke" />
        </Move>
      </g>
      <T x={204} y={192} size={10.5} c={C.dim}>1 to 2 ms pulse</T>
    </On>

    {/* ULTRA_SONIC */}
    <On at={during(2)}>
      <path d="M182 118H204M182 132H204" stroke={C.line} strokeWidth="1.5" />
      <rect x="204" y="96" width="20" height="58" rx="4" fill={C.panel} stroke={C.teal} />
      <circle cx="218" cy="111" r="8" fill={C.board} stroke={C.teal} />
      <circle cx="218" cy="139" r="8" fill={C.board} stroke={C.teal} />
      <rect x="292" y="84" width="12" height="82" rx="2" fill={C.board} stroke={C.dim} />
      {[0, 0.12, 0.24].map((late) => (
        <g key={late}>
          <Packet path={[[230, 111], [288, 118]]} at={[[8.9 + late, 9.6 + late]]}>
            <path d="M-3 -11Q5 0 -3 11" stroke={C.teal} strokeWidth="1.5" />
          </Packet>
          <Packet path={[[288, 130], [230, 139]]} at={[[9.6 + late, 10.3 + late]]}>
            <path d="M3 -11Q-5 0 3 11" stroke={C.go} strokeWidth="1.5" />
          </Packet>
        </g>
      ))}
      <Read x={204} y={44} size={11} c={C.warn} from={8.9} to={10.3} every={0.1} of={(t) => `ICR1 ${lerp(echo, t).toFixed(0)}`} />
      <On at={[[10.4, 12]]}>
        <T x={308} y={44} size={12} anchor="end">20 cm</T>
        <path d="M228 74H290M228 70v8M290 70v8" stroke={C.ink} />
      </On>
      <T x={204} y={186} size={10.5} c={C.dim}>time × 34600 / 2</T>
    </On>

    {/* LM35 */}
    <On at={during(3)}>
      <path d="M182 95H232" stroke={C.line} strokeWidth="1.5" />
      <Packet path={[[230, 95], [182, 95]]} at={[[12.6, 13], [13.4, 13.8], [14.2, 14.6], [15, 15.4]]} c={C.warn} />
      <path d="M234 78h26a13 17 0 0 1 0 34h-26z" fill={C.panel} stroke={C.teal} strokeWidth="1.5" />
      <T x={250} y={99} anchor="middle" size={10.5}>LM35</T>
      <rect x="288" y="62" width="10" height="84" rx="5" fill={C.board} stroke={C.dim} />
      <circle cx="293" cy="150" r="9" fill={C.stop} />
      <g transform="translate(293 146)">
        <Move linear keys={heat.map(([time, adc]) => [time, { sy: (adc - 30) / 40 }])}>
          <rect x="-2.5" y="-74" width="5" height="74" fill={C.stop} />
        </Move>
      </g>
      <Read x={204} y={44} size={12} c={C.warn} from={12.3} to={15} every={0.2} of={(t) => `ADC ${lerp(heat, t).toFixed(0)}`} />
      <Read
        x={308}
        y={44}
        size={12}
        anchor="end"
        from={12.3}
        to={15}
        every={0.2}
        of={(t) => `${Math.floor(Math.floor((Math.round(lerp(heat, t)) * 5000) / 1024) / 10)} °C`}
      />
      <T x={204} y={186} size={10} c={C.dim}>ADC × 5000 / 1024</T>
    </On>
  </Stage>
);

export default Scene;
