import { Head } from "../parts";
import { Espressif, RaspberryPi, St } from "../logos";
import { C, Move, On, Read, Say, Stage, T, Tint, along, lerp, type Key, type Span } from "../stage";

/* A message's whole trip, as the project's code runs it:

     other car -ESP-NOW-> ESP32 -UART1-> STM32 -UART2-> Raspberry Pi -> dashboard

   vTask_ESP_Comm broadcasts every 100 ms and vTask_RPi_Comm writes its line as
   often; that is one BEAT here, so the boards run eight times slower than they do
   on the car. Nothing changes before the message that causes it has arrived:
   SafetyEngine_voidUpdate() sets the two flag bits, vTask_Feedback turns on the
   buzzer and the LEDs, and the Pi blocks a move only once three of its last five
   lines agree (_vote_flags in server.py, blocked_reason in control_server.py).
   The gates are the ones in FCW_DNPW, EEBL, BSW and IMA, the frame is DSRC.h.
   One unit on the road is one centimetre. */
export const seconds = 28;

const BEAT = 0.8;
const BEATS = 35;
const beat = (n: number) => +(n * BEAT).toFixed(2);

/* Within a beat, counted from the moment the safety engine decides. */
const HOP = {
  leaves: -0.58,
  bridge: -0.24,
  uart1: -0.2,
  decide: 0,
  uart2: 0.06,
  pi: 0.24,
  sse: 0.28,
  screen: 0.4,
  out: 0.06,
  outBridge: 0.2,
  air: 0.36,
};

const HOST = { x: 140, y: 101, front: 163, back: 117 };
const LANES = { oncoming: 59, host: 101, side: 143 };

/* This car's speed in m/s. It stops when the Pi blocks F, brakes for EEBL, follows
   the slow car, and yields at the crossing. */
const speed: [number, number][] = [
  [0, 1.5], [4.24, 1.5], [4.7, 0], [6.66, 0], [7.6, 1.5], [8.4, 1.5], [10.4, 0.5], [10.7, 0.5], [11.7, 1.5],
  [18.4, 1.5], [19.2, 0.9], [21.4, 0.9], [22.2, 1.5], [22.8, 1.5], [23.5, 1.2], [24.1, 1.2], [25, 0], [26.6, 0],
  [27.4, 1.5], [28, 1.5],
];
const gone = (t: number) =>
  speed.slice(1).reduce((sum, [to, end], i) => {
    const [from, start] = speed[i];
    if (t <= from) return sum;
    const until = Math.min(t, to);
    return sum + ((start + (until < to ? lerp(speed, until) : end)) / 2) * (until - from) * 100;
  }, 0);
/* The road slides back as the car goes, in short straight steps while it changes speed. */
const road: Key[] = speed.flatMap(([from, start], i): Key[] => {
  const [to, end] = speed[i + 1] ?? [from, start];
  const steps = start === end ? 1 : Math.ceil((to - from) / 0.15);
  return Array.from({ length: steps }, (_, n) => from + ((to - from) * n) / steps).map((t) => [t, { x: -gone(t) }]);
});
const LENGTH = gone(seconds);
const DASH = LENGTH / Math.round(LENGTH / 30);
const CROSSING = gone(25.5) + 236;

/* SafetyEngine: 40 cm of safe gap per m/s, never under 30, and critical at 0.667 of it. */
const safe = (t: number) => Math.max(30, lerp(speed, t) * 40);
const gates = (t: number) => `safe ${safe(t).toFixed(0)} · critical ${(safe(t) * 0.667).toFixed(0)}`;

/* FCW: the gap to the car ahead. */
const ahead: [number, number][] = [[0, 112], [1.6, 59], [2.4, 39], [4, 30], [4.4, 23], [4.6, 22], [4.8, 33], [5.4, 72], [6.2, 260]];
/* EEBL: the gap to the car behind while this one brakes. */
const behind: [number, number][] = [[6.9, 130], [8.4, 60], [8.8, 45], [9.6, 22], [10.2, 17], [10.6, 22], [11.3, 130]];
/* BSW: a car in the next lane, measured by the rear right sensor. */
const beside: [number, number][] = [[11.6, -30], [12.8, 39], [13.6, 61], [14, 67], [15.6, 67], [16, 33], [16.9, -30]];
const besideGap = (t: number) => Math.hypot(HOST.back - (lerp(beside, t) + 23), 20);
/* DNPW: something slow ahead, and a car coming the other way. */
const slow: [number, number][] = [[17.6, 260], [19.1, 37], [21.1, 37], [21.6, 62], [22.2, 260]];
const oncoming: [number, number][] = [[18, 460], [19.2, 312], [20, 212], [20.9, 140], [21.6, 20], [21.9, -40]];
/* IMA: a car crossing. */
const crossing: [number, number][] = [[24.9, -10], [26.1, 210]];
const crossingX = (t: number) => Math.min(CROSSING - gone(t), 420);

const acts: { name: string; from: number; to: number }[] = [
  { name: "Forward Collision Warning", from: 0, to: 6.4 },
  { name: "Emergency Brake Light", from: 6.4, to: 11.2 },
  { name: "Blind Spot Warning", from: 11.2, to: 17.6 },
  { name: "Do Not Pass Warning", from: 17.6, to: 22.4 },
  { name: "Intersection Assist", from: 22.4, to: seconds },
];

/* Each module's risk level, 0 safe, 1 warning, 2 critical, by the beat that sets it. */
const risk: Record<string, [number, 0 | 1 | 2][]> = {
  FCW: [[0, 0], [beat(2), 1], [beat(3), 2], [beat(6), 0]],
  EEBL: [[0, 0], [beat(11), 1], [beat(12), 2], [beat(13), 0]],
  BSW: [[0, 0], [beat(16), 1], [beat(17), 2], [beat(20), 0]],
  DNPW: [[0, 0], [beat(24), 1], [beat(25), 2], [beat(27), 0]],
  IMA: [[0, 0], [beat(30), 2], [beat(33), 0]],
};
const BIT_TEXT = ["00", "01", "10"];
const TONE = [C.dim, C.warn, C.stop];
const worst = Object.values(risk)
  .flatMap((steps) => steps.slice(1))
  .sort((a, b) => a[0] - b[0]);
const during = (module: string, level: 1 | 2, late = 0): Span => {
  const steps = risk[module];
  const first = steps.findIndex(([, now]) => now >= level);
  return [steps[first][0] + late, steps[steps.length - 1][0] + late];
};
/* vTask_Feedback runs every 25 ms, so the car answers at once. */
const FEEDBACK = 0.04;
const alert = Object.keys(risk).map((module) => during(module, 1, FEEDBACK));

/* What the Pi has voted: three lines to believe a level, three to drop it. */
const vote = (move: string, from: number, to: number): [number, string][] => [
  ...[1, 2].map((n): [number, string] => [beat(from + n - 1) + HOP.pi, `${move} vote ${n}/3`]),
  [beat(from + 2) + HOP.pi, `${move} blocked`],
  [beat(to + 2) + HOP.pi, "guard: ok"],
];
const guard: [number, string][] = [[0, "guard: ok"], ...vote("F", 3, 6), ...vote("R", 17, 20)];
const shown = HOP.screen - HOP.pi;
const screen: [number, string][] = [
  [0, C.go],
  ...guard.filter(([, text]) => /blocked|ok/.test(text)).slice(1).map(([from, text]): [number, string] => [from + shown, text === "guard: ok" ? C.go : C.stop]),
  [beat(32) + HOP.screen, C.stop],
];

/* The packed Neighbor struct: field, bytes, and when it is what decides. */
const fields: [string, number, Span[]][] = [
  ["id", 1, []],
  ["speed", 4, [during("IMA", 1)]],
  ["heading", 4, Object.keys(risk).map((module) => during(module, 1))],
  ["last_upd", 4, []],
  ["", 1, [during("DNPW", 1)]],
  ["", 1, [during("BSW", 1)]],
  ["dist", 4, []],
  ["", 1, []],
];
const BYTE = 336 / 23;

/* The wires, drawn once and travelled by every message. */
type Line = [number, number][];
const AERIAL: Line = [[HOST.x, 112], [HOST.x, 169], [80, 169], [80, 184]];
const boards = [
  { x: 12, w: 82 },
  { x: 98, w: 116 },
  { x: 218, w: 96 },
  { x: 318, w: 30 },
];
const TOP = 184;
const LOW = TOP + 46;
const wire = (from: number, to: number): Line => [[from, LOW], [from, LOW + 7], [to, LOW + 7], [to, LOW]];
const UART1 = wire(53, 132);
const UART2 = wire(180, 254);
const SSE = wire(296, 333);
const back = (line: Line): Line => [...line].reverse();
const path = (line: Line) => `M${line.map((point) => point.join(" ")).join("L")}`;

/* Who is heard on which beat, and where that car is at a given second. */
const senders: { beats: [number, number]; at: (t: number) => [number, number] }[] = [
  { beats: [1, 7], at: (t) => [HOST.front + lerp(ahead, t) + 23, LANES.host] },
  { beats: [10, 13], at: (t) => [HOST.back - lerp(behind, t) - 23, LANES.host] },
  { beats: [15, 20], at: (t) => [lerp(beside, t), LANES.side] },
  { beats: [24, 26], at: (t) => [lerp(oncoming, t), LANES.oncoming] },
  { beats: [30, 32], at: (t) => [crossingX(t), lerp(crossing, t)] },
];
const heard = senders.flatMap(({ beats: [first, last], at }) =>
  Array.from({ length: last - first + 1 }, (_, i) => ({ decided: beat(first + i), from: at(beat(first + i) + HOP.leaves) })),
);
/* Through the air in a low arc, then down the aerial. */
const flight = ([x, y]: [number, number]): Line =>
  [0, 0.25, 0.5, 0.75, 1].map((p) => [+(x + (HOST.x - x) * p).toFixed(1), +(y + (HOST.y - y) * p - 88 * p * (1 - p)).toFixed(1)]);
const incoming = heard.flatMap(({ decided, from }) => along([...flight(from), ...AERIAL.slice(1)], decided + HOP.leaves, decided + HOP.bridge));
const arriving = heard.flatMap(({ decided }) => along(UART1, decided + HOP.uart1, decided + HOP.decide - 0.03));

const everyBeat = Array.from({ length: BEATS }, (_, n) => beat(n));
const each = (line: Line, from: number, to: number) => everyBeat.flatMap((t) => along(line, t + from, t + to));
const outgoing = [each(back(UART1), HOP.out, HOP.outBridge - 0.02), each(back(AERIAL), HOP.outBridge, HOP.air)];
const reports = each(UART2, HOP.uart2, HOP.pi - 0.02);
const pushes = each(SSE, HOP.sse, HOP.screen);
/* The frame fills byte by byte while it is on UART1, and stays until it has been used. */
const filling = heard.flatMap(({ decided }): Key[] => [
  [decided + HOP.uart1, { sx: 0, o: 1 }],
  [decided + HOP.decide - 0.03, { sx: 1 }],
  [decided + 0.2, { o: 1 }],
  [decided + 0.36, { o: 0 }],
]);
const busy = (times: number[], from: number, to: number): Span[] => times.map((t) => [t + from, t + to]);
const hears = heard.map(({ decided }) => decided);

const Car = ({ c, y = 0, flip = false }: { c: string; y?: number; flip?: boolean }) => (
  <g transform={`translate(0 ${y})${flip ? " rotate(180)" : ""}`}>
    <rect x="-23" y="-11" width="46" height="22" rx="6" fill={C.panel} stroke={c} strokeWidth="1.5" />
    <path d="M7 -8Q12 0 7 8M-13 -8Q-16 0 -13 8M-9 -8H3M-9 8H3" stroke={c} opacity="0.7" />
    <path d="M22 -7v3M22 4v3" stroke={c} strokeWidth="2" />
  </g>
);

/** A ring that leaves a car's radio at each of `at`. */
const Radio = ({ at, y = 0, c = C.teal }: { at: number[]; y?: number; c?: string }) => (
  <g transform={`translate(0 ${y})`}>
    <Move linear keys={at.flatMap((from): Key[] => [[from, { s: 0.3, o: 0 }], [from, { o: 0.8 }], [from + 0.6, { s: 1, o: 0 }]])}>
      <circle r="46" stroke={c} strokeWidth="1.5" />
    </Move>
  </g>
);
const sends = (n: number) => {
  const [first, last] = senders[n].beats;
  return Array.from({ length: last - first + 1 }, (_, i) => beat(first + i) + HOP.leaves);
};

/** One message on its way. */
const Message = ({ keys, c }: { keys: Key[]; c: string }) => (
  <Move linear keys={keys}>
    <circle r="6" fill={c} opacity="0.28" />
    <rect x="-4.5" y="-3" width="9" height="6" rx="1.8" fill={c} />
  </Move>
);

const roadKeys = (points: [number, number][], to: (value: number) => Key[1]): Key[] =>
  points.map(([time, value]) => [time, to(value)]);

/** The gap between two bumpers, stretched as it changes. */
const Gap = ({ points, side, at }: { points: [number, number][]; side: 1 | -1; at: Span[] }) => (
  <On at={at}>
    <g transform={`translate(${side > 0 ? HOST.front : HOST.back} ${HOST.y})`}>
      <Move linear keys={roadKeys(points, (gap) => ({ sx: (side * gap) / 100 }))}>
        <path d="M0 0H100M0 -5V5M100 -5V5" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </Move>
    </g>
  </On>
);

/** A board, with a light that comes on while it handles a message. */
const Board = ({ n, at, on = C.teal }: { n: number; at: Span[]; on?: string }) => {
  const { x, w } = boards[n];
  return (
    <>
      <rect x={x} y={TOP} width={w} height="46" rx="6" fill={C.panel} stroke={C.line} />
      <On at={at}>
        <rect x={x} y={TOP} width={w} height="46" rx="6" fill={on} fillOpacity="0.12" stroke={on} strokeWidth="1.5" />
      </On>
    </>
  );
};

const [ESP, STM, PI, SCREEN] = boards;

const Scene = () => (
  <Stage seconds={seconds} still={4.3} viewBox="0 0 360 392">
    <Head
      w={360}
      side={<Read x={348} y={14.5} size={10.5} anchor="end" c={C.teal} from={0} to={beat(BEATS - 1)} every={BEAT} of={(t) => `${Math.floor(t / BEAT + 0.01) * 100} ms`} />}
    >
      V2V-STM32/Src/SafetyEngine_program.c
    </Head>
    <clipPath id="v2x-road">
      <rect y="22" width="360" height="152" />
    </clipPath>

    {/* The road, seen from above */}
    <g clipPath="url(#v2x-road)">
      <rect y="38" width="360" height="126" fill={C.board} opacity="0.7" />
      <Move linear keys={road}>
        <path d={`M-15 38H${LENGTH + 400}M-15 164H${LENGTH + 400}`} stroke={C.dim} opacity="0.5" />
        <path d={`M0 80H${LENGTH + 400}`} stroke={C.warn} opacity="0.45" />
        <path d={`M0 122H${LENGTH + 400}`} stroke={C.ink} opacity="0.35" strokeWidth="1.5" strokeLinecap="butt" strokeDasharray={`${DASH / 2}`} />
        {/* The crossing, where the host stops */}
        <g transform={`translate(${CROSSING} 0)`}>
          <rect x="-32" y="22" width="64" height="152" fill="hsl(220 15% 13%)" />
          <path d="M-32 22v16M32 22v16M-32 164v12M32 164v12" stroke={C.dim} opacity="0.5" />
          <path d="M0 24v12M0 166v10" stroke={C.ink} opacity="0.35" strokeWidth="1.5" />
          <path d="M-38 84v77" stroke={C.ink} opacity="0.6" strokeWidth="2.5" />
        </g>
      </Move>

      {/* Ultrasonic beams: front, rear, rear right, front left */}
      <Tint at={[[0, C.teal], ...worst.map(([from, level]): [number, string] => [from, level ? TONE[level] : C.teal])]}>
        <On at={[[0, 5.3], [18.4, 21.4]]}>
          <path d="M163 101L214 84Q222 101 214 118Z" fill="currentColor" opacity="0.2" />
        </On>
        <On at={[[7.8, 10.8]]}>
          <path d="M117 101L66 84Q58 101 66 118Z" fill="currentColor" opacity="0.2" />
        </On>
        <On at={[[12.2, 16.3]]}>
          <path d="M118 111L66 128Q72 146 90 152Z" fill="currentColor" opacity="0.22" />
        </On>
        <On at={[[19.4, 21.5]]}>
          <path d="M162 91L210 72Q204 54 186 50Z" fill="currentColor" opacity="0.22" />
        </On>
        <Gap points={ahead} side={1} at={[[0, 5.3]]} />
        <Gap points={behind} side={-1} at={[[7.8, 10.8]]} />
        <Gap points={slow} side={1} at={[[18.6, 21.4]]} />
      </Tint>

      {/* The pass that must not happen */}
      <On at={[during("DNPW", 1)]}>
        <path d="M152 88C176 60 226 52 268 58" stroke={C.stop} strokeDasharray="4 4" strokeWidth="1.5" />
        <path d="M262 52l7 6l-7 6" stroke={C.stop} strokeWidth="1.5" />
      </On>

      <Move linear keys={roadKeys(ahead, (gap) => ({ x: HOST.front + gap + 23 }))}>
        <Car c={C.ink} y={LANES.host} />
        <Radio at={sends(0)} y={LANES.host} />
      </Move>
      <Move linear keys={[[0, { x: -60 }], ...roadKeys(behind, (gap) => ({ x: HOST.back - gap - 23 }))]}>
        <Car c={C.ink} y={LANES.host} />
        <Radio at={sends(1)} y={LANES.host} />
      </Move>
      <Move linear keys={[[0, { x: -60 }], ...roadKeys(beside, (x) => ({ x }))]}>
        <Car c={C.ink} y={LANES.side} />
        <Radio at={sends(2)} y={LANES.side} />
      </Move>
      <Move linear keys={[[0, { x: 460 }], ...roadKeys(slow, (gap) => ({ x: HOST.front + gap + 23 }))]}>
        <Car c={C.dim} y={LANES.host} />
      </Move>
      <Move linear keys={[[0, { x: 460 }], ...roadKeys(oncoming, (x) => ({ x }))]}>
        <Car c={C.ink} y={LANES.oncoming} flip />
        <Radio at={sends(3)} y={LANES.oncoming} />
      </Move>
      <Move linear keys={[[0, { x: 236, y: -60 }], ...roadKeys(crossing, (y) => ({ y }))]}>
        <g transform="rotate(90)">
          <Car c={C.ink} />
        </g>
        <Radio at={sends(4)} />
      </Move>
      <g transform={`translate(${HOST.x} ${HOST.y})`}>
        <Radio at={everyBeat.map((t) => t + HOP.air)} c={C.go} />
      </g>
    </g>
    <path d="M0 174H360" stroke={C.line} />

    {/* From the radio on the car down to its boards */}
    <path d={path(AERIAL)} stroke={C.teal} strokeOpacity="0.45" strokeDasharray="2 4" />
    <g transform={`translate(${HOST.x} ${HOST.y})`}>
      <Car c={C.teal} />
      <On at={alert}>
        <circle r="4" fill={C.warn} />
        <circle r="8" fill={C.warn} opacity="0.3" />
      </On>
      <On at={[during("FCW", 2, FEEDBACK)]}>
        <path d="M22 -8v4M22 4v4" stroke={C.stop} strokeWidth="5" />
      </On>
      <On at={[during("EEBL", 2, FEEDBACK)]}>
        <path d="M-22 -8v4M-22 4v4" stroke={C.stop} strokeWidth="5" />
      </On>
    </g>

    {/* The boards inside it */}
    {[UART1, UART2, SSE].map((line, i) => (
      <path key={i} d={path(line)} stroke={C.dim} strokeOpacity="0.6" />
    ))}
    <T x={92.5} y={LOW + 18} size={9.6} anchor="middle" c={C.dim}>UART1</T>
    <T x={217} y={LOW + 18} size={9.6} anchor="middle" c={C.dim}>UART2</T>
    <T x={314.5} y={LOW + 18} size={9.6} anchor="middle" c={C.dim}>:8000</T>

    <Board n={0} at={[...busy(hears, HOP.bridge, HOP.uart1 + 0.06), ...busy(everyBeat, HOP.outBridge - 0.02, HOP.outBridge + 0.08)]} />
    <Espressif x={ESP.x + 8} y={TOP + 15.5} size={13} />
    <T x={ESP.x + 26} y={TOP + 19.5} label size={11} mono={9.2}>ESP32-S3</T>
    <T x={ESP.x + 41} y={TOP + 37} anchor="middle" size={10.5} c={C.dim}>ESP-NOW</T>

    <Board n={1} at={busy(everyBeat, HOP.decide - 0.03, 0.12)} />
    <St x={STM.x + 8} y={TOP + 15.5} size={11.5} />
    <T x={STM.x + 35} y={TOP + 19.5} label size={11} mono={9.2}>STM32F446RE</T>
    <Say
      x={STM.x + 58}
      y={TOP + 37}
      anchor="middle"
      size={10.5}
      c={C.dim}
      at={[[0, "FreeRTOS"], ...alert.flatMap(([from, to]): [number, string][] => [[from, "buzzer + LED"], [to, "FreeRTOS"]])]}
    />

    <Board n={2} at={busy(everyBeat, HOP.pi - 0.02, HOP.pi + 0.12)} on={C.go} />
    <RaspberryPi x={PI.x + 8} y={TOP + 15.5} size={14.5} />
    <T x={PI.x + 24} y={TOP + 19.5} label size={11} mono={9.2}>Raspberry Pi</T>
    <Tint at={guard.map(([from, text]) => [from, text.endsWith("blocked") ? C.stop : C.dim])}>
      <Say x={PI.x + 48} y={TOP + 37} anchor="middle" size={10.5} c="currentColor" at={guard} />
    </Tint>

    <Board n={3} at={busy(everyBeat, HOP.screen, HOP.screen + 0.1)} on={C.go} />
    <Tint at={screen}>
      <rect x={SCREEN.x + 6} y={TOP + 12} width="18" height="14" rx="2" fill="currentColor" fillOpacity="0.25" stroke="currentColor" />
      <path d={`M${SCREEN.x + 10} ${TOP + 32}h10M${SCREEN.x + 15} ${TOP + 26}v6`} stroke="currentColor" />
    </Tint>

    {/* Teal comes in, green goes out */}
    {outgoing.map((keys, i) => (
      <Message key={i} keys={keys} c={C.go} />
    ))}
    <Message keys={reports} c={C.go} />
    <Message keys={pushes} c={C.go} />
    <Message keys={incoming} c={C.teal} />
    <Message keys={arriving} c={C.teal} />

    {/* What the module sees, and what it makes of it */}
    <Say x={12} y={267} size={13} label at={acts.map(({ from, name }) => [from, name])} />
    <Tint at={[[0, C.go], ...worst.map(([from, level]): [number, string] => [from, level ? TONE[level] : C.go])]}>
      <rect x="276" y="254" width="72" height="18" rx="9" fill="currentColor" fillOpacity="0.16" stroke="currentColor" />
      <Say
        x={312}
        y={267}
        size={11}
        anchor="middle"
        c="currentColor"
        at={[[0, "SAFE"], ...worst.map(([from, level]): [number, string] => [from, ["SAFE", "WARNING", "CRITICAL"][level]])]}
      />
    </Tint>
    <g className="art-snap">
      <On at={[[0, 6.4]]}>
        <Read x={12} y={284} size={11} c={C.dim} from={0} to={6.4} every={0.1}
          of={(t) => (t > 5.3 ? "front clear" : `front ${lerp(ahead, t).toFixed(0)} cm · ${gates(t)}`)} />
      </On>
      <On at={[[6.4, 11.2]]}>
        <Read x={12} y={284} size={11} c={C.dim} from={6.4} to={11.2} every={0.1}
          of={(t) => (t > 8.4 && t < 10.4 ? `braking, rear ${lerp(behind, t).toFixed(0)} cm · ${gates(t)}` : `rear ${Math.min(130, lerp(behind, t)).toFixed(0)} cm`)} />
      </On>
      <On at={[[11.2, 17.6]]}>
        <Read x={12} y={284} size={11} c={C.dim} from={11.2} to={17.6} every={0.1}
          of={(t) => `rear right ${besideGap(t).toFixed(0)} cm · warn 60 · critical 40`} />
      </On>
    </g>
    <Say
      x={12}
      y={284}
      size={11}
      c={C.dim}
      at={[
        [0, ""],
        [17.6, "slow car ahead"],
        [beat(24), "front under 40 cm, oncoming car"],
        [beat(25), "front left under 40 cm: stay in lane"],
        [beat(27), "front clear"],
        [22.4, "listening for crossing cars"],
        [beat(30), "1.2 m/s < 1.8 m/s: slower car yields"],
        [beat(33), "crossing clear"],
      ]}
    />

    {/* Two bits per module */}
    <T x={12} y={306} size={10.5} c={C.dim}>
      G_u16SystemFlags
    </T>
    <T x={348} y={306} size={10.5} c={C.dim} anchor="end">
      set every 50 ms
    </T>
    {["IMA", "DNPW", "BSW", "EEBL", "FCW"].map((name, i) => {
      const x = 12 + i * 68;
      return (
        <Tint key={name} at={risk[name].map(([from, level]) => [from, level ? TONE[level] : C.teal])}>
          <rect x={x} y="312" width="64" height="24" rx="5" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.55" />
          <T x={x + 7} y={328} size={11} c={C.ink}>
            {name}
          </T>
          <Say x={x + 58} y={328} size={12} anchor="end" c="currentColor" at={risk[name].map(([from, level]) => [from, BIT_TEXT[level]])} />
        </Tint>
      );
    })}

    {/* The frame every car sends */}
    <T x={12} y={355} size={10.5} c={C.dim}>
      struct Neighbor
    </T>
    <T x={348} y={355} size={10} c={C.dim} anchor="end">
      23 bytes every 100 ms, 8× slower
    </T>
    <g transform="translate(12 361)">
      {(() => {
        let at = BYTE;
        return fields.map(([name, bytes, hot], i) => {
          const x = at;
          at += bytes * BYTE;
          return (
            <g key={i}>
              <rect x={x + 0.7} width={bytes * BYTE - 1.4} height="18" rx="2.5" fill={C.board} stroke={C.line} />
              {hot.length > 0 && (
                <On at={hot}>
                  <rect x={x + 0.7} width={bytes * BYTE - 1.4} height="18" rx="2.5" fill={C.teal} fillOpacity="0.2" stroke={C.teal} />
                </On>
              )}
            </g>
          );
        });
      })()}
      {[0, 21, 22].map((byte) => (
        <rect key={byte} x={byte * BYTE + 0.7} width={BYTE - 1.4} height="18" rx="2.5" fill={C.teal} fillOpacity="0.14" stroke={C.teal} strokeOpacity="0.5" />
      ))}
      <Move linear keys={[[0, { sx: 0, o: 0 }], ...filling]}>
        <rect width="336" height="18" rx="2.5" fill={C.teal} fillOpacity="0.45" />
      </Move>
      {(() => {
        let at = BYTE;
        return fields.map(([name, bytes], i) => {
          const x = at;
          at += bytes * BYTE;
          return name ? (
            <T key={i} x={x + (bytes * BYTE) / 2} y={12.6} size={name === "id" ? 10 : 10.5} anchor="middle" c={C.ink}>
              {name}
            </T>
          ) : null;
        });
      })()}
      {[["AA", 0], ["^", 21], ["55", 22]].map(([name, byte]) => (
        <T key={name} x={(+byte + 0.5) * BYTE} y={12.6} size={10} anchor="middle" c={C.teal}>
          {name}
        </T>
      ))}
    </g>
  </Stage>
);

export default Scene;
