import { Head } from "../parts";
import { C, Move, On, Packet, Read, Say, Stage, T, Tint, lerp, type Key, type Span } from "../stage";

/* Inside the car's safety core. The five modules, their gates and their two flag
   bits are the ones in V2V-STM32/Src (FCW_DNPW, EEBL, BSW, IMA and SafetyEngine),
   the frame is DSRC.h, and what the car then does is vTask_Feedback and the
   guard in RPI/Control. One unit on the road is one centimetre. */
export const seconds = 16.8;

const HOST = { x: 140, y: 101, front: 163, back: 117 };
const LANES = { oncoming: 59, host: 101, side: 143 };

/* How far the road has gone by, so the lane marks, the crossing and the brakes agree. */
const road: [number, number][] = [
  [0, 0], [4.4, 660], [4.9, 705], [5.6, 780], [6.4, 890], [12.4, 1790], [13.2, 1910], [13.7, 1950],
  [15, 1950], [15.4, 1990], [16.8, 2250],
];

/* FCW: the gap to the car ahead. 1.5 m/s × 40 cm = 60 cm is safe, × 0.667 = 40 cm is critical. */
const ahead: [number, number][] = [[0, 92], [0.9, 60], [1.7, 40], [2.1, 32], [2.6, 32], [2.75, 60], [3.2, 250]];
/* EEBL: the gap to the car behind while this one brakes. */
const behind: [number, number][] = [[3.2, 130], [4.2, 64], [4.8, 42], [5, 34], [5.8, 34], [6.4, 130]];
/* BSW: a car in the next lane, measured by the rear right sensor. */
const beside: [number, number][] = [[6.4, -30], [7.2, 37], [8, 59], [8.3, 66], [9, 66], [9.6, -30]];
const besideGap = (t: number) => Math.hypot(HOST.back - (lerp(beside, t) + 23), 20);
/* DNPW: something slow ahead, and a car coming the other way. */
const slow: [number, number][] = [[9.6, 250], [10.4, 36], [12.1, 36], [12.6, 250]];
const oncoming: [number, number][] = [[10, 420], [11.2, 221], [12.2, 105], [12.8, -40]];
/* IMA: a car crossing. */
const crossing: [number, number][] = [[13.4, -10], [15, 210]];

const acts: { name: string; bits: string; from: number; to: number }[] = [
  { name: "Forward Collision Warning", bits: "FCW", from: 0, to: 3.2 },
  { name: "Emergency Brake Light", bits: "EEBL", from: 3.2, to: 6.4 },
  { name: "Blind Spot Warning", bits: "BSW", from: 6.4, to: 9.6 },
  { name: "Do Not Pass Warning", bits: "DNPW", from: 9.6, to: 12.7 },
  { name: "Intersection Assist", bits: "IMA", from: 12.7, to: seconds },
];

/* Each module's risk level: 0 safe, 1 warning, 2 critical. */
const risk: Record<string, [number, 0 | 1 | 2][]> = {
  FCW: [[0, 0], [0.9, 1], [1.7, 2], [2.65, 1], [2.75, 0]],
  EEBL: [[0, 0], [4.4, 1], [4.8, 2], [5.9, 0]],
  BSW: [[0, 0], [7.2, 1], [8, 2], [9.05, 1], [9.2, 0]],
  DNPW: [[0, 0], [10.4, 1], [11.2, 2], [12.15, 0]],
  IMA: [[0, 0], [13, 2], [15, 0]],
};
const BIT_TEXT = ["00", "01", "10"];
const TONE = [C.dim, C.warn, C.stop];
const alert: Span[] = [[0.9, 2.75], [4.4, 5.9], [7.2, 9.2], [10.4, 12.15], [13, 15]];
const worst = Object.values(risk)
  .flatMap((steps) => steps.slice(1))
  .sort((a, b) => a[0] - b[0]);

/* The packed Neighbor struct: field, bytes. */
const fields: [string, number, Span[]][] = [
  ["id", 1, []],
  ["speed", 4, [[13, 15]]],
  ["heading", 4, [[0.5, 2.7], [3.6, 5.9], [10.2, 12.1], [12.75, 15]]],
  ["last_upd", 4, []],
  ["", 1, [[10.4, 12.1]]],
  ["", 1, [[6.8, 9.2]]],
  ["dist", 4, []],
  ["", 1, []],
];
const BYTE = 336 / 23;

const Car = ({ c, y = 0, flip = false }: { c: string; y?: number; flip?: boolean }) => (
  <g transform={`translate(0 ${y})${flip ? " rotate(180)" : ""}`}>
    <rect x="-23" y="-11" width="46" height="22" rx="6" fill={C.panel} stroke={c} strokeWidth="1.5" />
    <path d="M7 -8Q12 0 7 8M-13 -8Q-16 0 -13 8M-9 -8H3M-9 8H3" stroke={c} opacity="0.7" />
    <path d="M22 -7v3M22 4v3" stroke={c} strokeWidth="2" />
  </g>
);

/** Rings that leave a car's radio, twice during each span. */
const Radio = ({ at, y = 0 }: { at: number[]; y?: number }) => (
  <>
    {[0, 1].map((n) => (
      <g key={n} transform={`translate(0 ${y})`}>
        <Move
          linear
          keys={at.flatMap((from): Key[] => {
            const start = from + n * 0.35;
            return [[start, { s: 0.2, o: 0 }], [start, { o: 0.9 }], [start + 0.9, { s: 1, o: 0 }]];
          })}
        >
          <circle r="52" stroke={C.teal} strokeWidth="1.5" />
        </Move>
      </g>
    ))}
  </>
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

const nodes = [
  { x: 12, w: 70, name: "ESP32-S3", sub: "ESP-NOW" },
  { x: 90, w: 92, name: "STM32F446RE", sub: "" },
  { x: 190, w: 82, name: "Raspberry Pi", sub: "" },
  { x: 280, w: 68, name: "Dashboard", sub: ":8000" },
];
const BUS = 322;
const hop = (from: number, to: number): [number, number][] => {
  const middle = (i: number) => nodes[i].x + nodes[i].w / 2;
  return [[middle(from), BUS + 12], [middle(from), BUS], [middle(to), BUS], [middle(to), BUS + 12]];
};
const every = (gap: number, offset: number, length: number): Span[] =>
  Array.from({ length: Math.floor((seconds - offset) / gap) }, (_, i) => [offset + i * gap, offset + i * gap + length]);

const Scene = () => (
  <Stage seconds={seconds} still={2.2} viewBox="0 0 360 392">
    <Head w={360}>V2V-STM32/Src/SafetyEngine_program.c</Head>
    <clipPath id="v2x-road">
      <rect y="22" width="360" height="152" />
    </clipPath>

    {/* The road, seen from above */}
    <g clipPath="url(#v2x-road)">
      <rect y="38" width="360" height="126" fill={C.board} opacity="0.7" />
      <Move linear keys={roadKeys(road, (gone) => ({ x: -gone }))}>
        <path d="M-15 38H2640M-15 164H2640" stroke={C.dim} opacity="0.5" />
        <path d="M0 80H2640" stroke={C.warn} opacity="0.45" />
        <path
          d={Array.from({ length: 88 }, (_, i) => `M${i * 30} 122h15`).join("")}
          stroke={C.ink}
          opacity="0.35"
          strokeWidth="1.5"
        />
        {/* The crossing, where the host stops */}
        <g transform="translate(2186 0)">
          <rect x="-32" y="22" width="64" height="152" fill="hsl(220 15% 13%)" />
          <path d="M-32 22v16M32 22v16M-32 164v12M32 164v12" stroke={C.dim} opacity="0.5" />
          <path d="M0 24v12M0 166v10" stroke={C.ink} opacity="0.35" strokeWidth="1.5" />
          <path d="M-38 84v77" stroke={C.ink} opacity="0.6" strokeWidth="2.5" />
        </g>
      </Move>

      {/* Ultrasonic beams: front, rear, rear right, front left */}
      <Tint at={[[0, C.teal], ...worst.map(([from, level]): [number, string] => [from, level ? TONE[level] : C.teal])]}>
        <On at={[[0, 2.8], [10, 12.4]]}>
          <path d="M163 101L214 84Q222 101 214 118Z" fill="currentColor" opacity="0.2" />
        </On>
        <On at={[[3.6, 6.1]]}>
          <path d="M117 101L66 84Q58 101 66 118Z" fill="currentColor" opacity="0.2" />
        </On>
        <On at={[[6.8, 9.3]]}>
          <path d="M118 111L66 128Q72 146 90 152Z" fill="currentColor" opacity="0.22" />
        </On>
        <On at={[[10.6, 12.3]]}>
          <path d="M162 91L210 72Q204 54 186 50Z" fill="currentColor" opacity="0.22" />
        </On>
        <Gap points={ahead} side={1} at={[[0, 2.8]]} />
        <Gap points={behind} side={-1} at={[[3.7, 6]]} />
        <Gap points={slow} side={1} at={[[10.1, 12.3]]} />
      </Tint>

      {/* The pass that must not happen */}
      <On at={[[10.4, 12.2]]}>
        <path d="M152 88C176 60 226 52 268 58" stroke={C.stop} strokeDasharray="4 4" strokeWidth="1.5" />
        <path d="M262 52l7 6l-7 6" stroke={C.stop} strokeWidth="1.5" />
      </On>

      <Move linear keys={roadKeys(ahead, (gap) => ({ x: HOST.front + gap + 23 }))}>
        <Car c={C.ink} y={LANES.host} />
        <Radio at={[0.2, 1.5]} y={LANES.host} />
      </Move>
      <Move linear keys={[[0, { x: -60 }], ...roadKeys(behind, (gap) => ({ x: HOST.back - gap - 23 }))]}>
        <Car c={C.ink} y={LANES.host} />
        <Radio at={[3.7, 5]} y={LANES.host} />
      </Move>
      <Move linear keys={[[0, { x: -60 }], ...roadKeys(beside, (x) => ({ x }))]}>
        <Car c={C.ink} y={LANES.side} />
        <Radio at={[7, 8.3]} y={LANES.side} />
      </Move>
      <Move linear keys={[[0, { x: 460 }], ...roadKeys(slow, (gap) => ({ x: HOST.front + gap + 23 }))]}>
        <Car c={C.dim} y={LANES.host} />
      </Move>
      <Move linear keys={[[0, { x: 460 }], ...roadKeys(oncoming, (x) => ({ x }))]}>
        <Car c={C.ink} y={LANES.oncoming} flip />
        <Radio at={[10.2, 11.3]} y={LANES.oncoming} />
      </Move>
      <Move linear keys={[[0, { y: -60 }], ...roadKeys(crossing, (y) => ({ y }))]}>
        <g transform="translate(236 0) rotate(90)">
          <Car c={C.ink} />
        </g>
        <g transform="translate(236 0)">
          <Radio at={[12.8, 13.9]} />
        </g>
      </Move>

      {/* The car with the safety core */}
      <g transform={`translate(${HOST.x} ${HOST.y})`}>
        <Car c={C.teal} />
        <On at={alert}>
          <circle r="4" fill={C.warn} />
          <circle r="8" fill={C.warn} opacity="0.3" />
        </On>
        <On at={[[1.7, 2.65]]}>
          <path d="M22 -8v4M22 4v4" stroke={C.stop} strokeWidth="5" />
        </On>
        <On at={[[4.8, 5.9]]}>
          <path d="M-22 -8v4M-22 4v4" stroke={C.stop} strokeWidth="5" />
        </On>
      </g>
    </g>
    <path d="M0 174H360" stroke={C.line} />

    {/* What the module sees, and what it makes of it */}
    <Say x={12} y={194} size={13} label at={acts.map(({ from, name }) => [from, name])} />
    <Tint at={[[0, C.go], ...worst.map(([from, level]): [number, string] => [from, level ? TONE[level] : C.go])]}>
      <rect x="276" y="181" width="72" height="18" rx="9" fill="currentColor" fillOpacity="0.16" stroke="currentColor" />
      <Say
        x={312}
        y={194}
        size={11}
        anchor="middle"
        c="currentColor"
        at={[[0, "SAFE"], ...worst.map(([from, level]): [number, string] => [from, ["SAFE", "WARNING", "CRITICAL"][level]])]}
      />
    </Tint>
    <g className="art-snap">
      <On at={[[0, 3.2]]}>
        <Read x={12} y={211} size={11} c={C.dim} from={0} to={3.2} every={0.1}
          of={(t) => (t > 2.8 ? "front clear" : `front ${lerp(ahead, t).toFixed(0)} cm · safe 60 · critical 40`)} />
      </On>
      <On at={[[3.2, 6.4]]}>
        <Read x={12} y={211} size={11} c={C.dim} from={3.2} to={6.4} every={0.1}
          of={(t) => (t > 4.4 && t < 6 ? `braking, rear ${lerp(behind, t).toFixed(0)} cm · critical 42` : `rear ${Math.min(130, lerp(behind, t)).toFixed(0)} cm`)} />
      </On>
      <On at={[[6.4, 9.6]]}>
        <Read x={12} y={211} size={11} c={C.dim} from={6.4} to={9.6} every={0.1}
          of={(t) => `rear right ${besideGap(t).toFixed(0)} cm · warn 60 · critical 40`} />
      </On>
    </g>
    <Say
      x={12}
      y={211}
      size={11}
      c={C.dim}
      at={[
        [0, ""],
        [9.6, "slow car ahead"],
        [10.4, "front under 40 cm, oncoming car"],
        [11.2, "front left under 40 cm: stay in lane"],
        [12.7, "listening for crossing cars"],
        [13, "1.2 m/s < 1.8 m/s: slower car yields"],
        [15, "crossing clear"],
      ]}
    />

    {/* Two bits per module */}
    <T x={12} y={236} size={10.5} c={C.dim}>
      G_u16SystemFlags
    </T>
    <T x={348} y={236} size={10.5} c={C.dim} anchor="end">
      every 50 ms
    </T>
    {["IMA", "DNPW", "BSW", "EEBL", "FCW"].map((name, i) => {
      const x = 12 + i * 68;
      return (
        <Tint key={name} at={risk[name].map(([from, level]) => [from, level ? TONE[level] : C.teal])}>
          <rect x={x} y="243" width="64" height="24" rx="5" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.55" />
          <T x={x + 7} y={259} size={11} c={C.ink}>
            {name}
          </T>
          <Say x={x + 58} y={259} size={12} anchor="end" c="currentColor" at={risk[name].map(([from, level]) => [from, BIT_TEXT[level]])} />
        </Tint>
      );
    })}

    {/* The frame every car sends */}
    <T x={12} y={285} size={10.5} c={C.dim}>
      struct Neighbor, 23-byte frame over ESP-NOW
    </T>
    <g transform="translate(12 291)">
      {(() => {
        let at = BYTE;
        return fields.map(([name, bytes, hot], i) => {
          const x = at;
          at += bytes * BYTE;
          return (
            <g key={i}>
              <rect x={x + 0.7} width={bytes * BYTE - 1.4} height="18" rx="2.5" fill={C.board} stroke={C.line} />
              <On at={hot}>
                <rect x={x + 0.7} width={bytes * BYTE - 1.4} height="18" rx="2.5" fill={C.teal} fillOpacity="0.3" stroke={C.teal} />
              </On>
              {name && (
                <T x={x + (bytes * BYTE) / 2} y={12.6} size={name === "id" ? 10 : 10.5} anchor="middle" c={C.ink}>
                  {name}
                </T>
              )}
            </g>
          );
        });
      })()}
      {[["AA", 0], ["^", 21], ["55", 22]].map(([name, byte]) => (
        <g key={name}>
          <rect x={+byte * BYTE + 0.7} width={BYTE - 1.4} height="18" rx="2.5" fill={C.teal} fillOpacity="0.14" stroke={C.teal} strokeOpacity="0.5" />
          <T x={(+byte + 0.5) * BYTE} y={12.6} size={10} anchor="middle" c={C.teal}>
            {name}
          </T>
        </g>
      ))}
    </g>

    {/* The boards it goes through */}
    <path d={`M${nodes[0].x + 35} ${BUS}H${nodes[3].x + 34}`} stroke={C.line} strokeWidth="1.5" />
    <Packet path={hop(0, 1)} at={every(0.8, 0.3, 0.45)} />
    <Packet path={hop(1, 2)} at={every(0.8, 0.7, 0.45)} c={C.go} />
    <Packet path={hop(2, 3)} at={every(0.8, 1.1, 0.45)} c={C.go} />
    {nodes.map(({ x, w, name, sub }, i) => (
      <g key={name}>
        <path d={`M${x + w / 2} ${BUS}v12`} stroke={C.line} strokeWidth="1.5" />
        <rect x={x} y={BUS + 12} width={w} height="42" rx="6" fill={C.panel} stroke={i === 1 ? C.teal : C.line} />
        <T x={x + w / 2} y={BUS + 30} anchor="middle" label size={11.5}>
          {name}
        </T>
        {sub && (
          <T x={x + w / 2} y={BUS + 45} anchor="middle" size={10.5} c={C.dim}>
            {sub}
          </T>
        )}
      </g>
    ))}
    <Say x={136} y={BUS + 45} anchor="middle" size={10.5} c={C.dim} at={[[0, "FreeRTOS"], ...alert.flatMap(([from, to]): [number, string][] => [[from, "buzzer + LED"], [to, "FreeRTOS"]])]} />
    <Say
      x={231}
      y={BUS + 45}
      anchor="middle"
      size={10.5}
      c={C.dim}
      at={[[0, "guard: ok"], [1.7, "F blocked"], [2.65, "guard: ok"], [8, "R blocked"], [9.05, "guard: ok"]]}
    />
  </Stage>
);

export default Scene;
