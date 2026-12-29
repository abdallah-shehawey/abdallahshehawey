import { Chip, Head } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, type Key, type Span } from "../stage";

/* No public code for this one: a drawing of the job the card describes, an ADC
   that keeps reading lithium-ion cells and a limit that switches the charger off.
   The curve is the usual constant-current, constant-voltage shape, and no value is
   given because none is published. */
export const seconds = 13;

const CHARGE: Span = [0.4, 6.8];
const LOAD: Span = [8, 12.4];
const cells = [
  { x: 18, low: 0.34, high: 0.9 },
  { x: 58, low: 0.3, high: 0.86 },
  { x: 98, low: 0.38, high: 0.96 },
];
const H = 74;
const scan = Array.from({ length: 36 }, (_, i) => 0.3 + i * 0.35).filter((from) => from < 12.6);

const Scene = () => (
  <Stage seconds={seconds} still={5.6}>
    <clipPath id="bms-graph">
      <rect x="182" y="106" width="126" height="66" />
    </clipPath>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "charging"], [CHARGE[1], "limit: charger off"], [LOAD[0], "powering the load"], [LOAD[1], "charging"]]} />}>
      Li-ion monitor
    </Head>

    {/* the pack */}
    {cells.map(({ x, low, high }, i) => {
      const at = scan.filter((_, n) => n % 3 === i).map((from): Span => [from, from + 0.33]);
      return (
        <g key={x}>
          <rect x={x + 9} y="36" width="12" height="6" rx="1.5" fill={C.dim} />
          <rect x={x} y="42" width="30" height={H + 8} rx="5" fill={C.panel} stroke={C.dim} strokeWidth="1.5" />
          <g transform={`translate(${x + 4} ${42 + H + 4})`}>
            <Move
              keys={[
                [CHARGE[0], { sy: low }],
                [CHARGE[1], { sy: high }],
                [LOAD[0], { sy: high }],
                [LOAD[1], { sy: low }],
              ]}
            >
              <rect y={-H} width="22" height={H} rx="2" fill={C.go} fillOpacity="0.75" />
            </Move>
          </g>
          <On at={at}>
            <rect x={x} y="42" width="30" height={H + 8} rx="5" stroke={C.warn} strokeWidth="2" />
            <path d={`M${x + 15} 124V138H134`} stroke={C.warn} strokeWidth="1.5" />
          </On>
          <T x={x + 15} y={155} anchor="middle" size={10.5} c={C.dim}>{i + 1}</T>
        </g>
      );
    })}
    <path d="M12 50H134" stroke={C.stop} strokeDasharray="4 3" />
    <T x={136} y={54} size={10} c={C.stop}>limit</T>
    <path d="M33 124V138H134M73 124V138M113 124V138" stroke={C.line} strokeWidth="1.5" />
    <T x={12} y={173} size={10.5} c={C.dim}>the ADC reads</T>
    <T x={12} y={187} size={10.5} c={C.dim}>cell after cell</T>

    <Chip x={134} y={116} w={34} h={44} pins={4} name="ADC" />

    {/* charger and load */}
    <rect x="182" y="30" width="54" height="26" rx="5" fill={C.board} stroke={C.line} />
    <On at={[CHARGE]}>
      <rect x="182" y="30" width="54" height="26" rx="5" fill={C.go} fillOpacity="0.2" stroke={C.go} />
    </On>
    <T x={209} y={47} anchor="middle" label size={11}>Charger</T>
    <rect x="254" y="30" width="54" height="26" rx="5" fill={C.board} stroke={C.line} />
    <On at={[LOAD]}>
      <rect x="254" y="30" width="54" height="26" rx="5" fill={C.warn} fillOpacity="0.2" stroke={C.warn} />
    </On>
    <T x={281} y={47} anchor="middle" label size={11}>Load</T>
    <path d="M209 56V74H168V92H128M281 56V74H209" stroke={C.line} strokeWidth="1.5" />
    <Packet path={[[209, 56], [209, 74], [168, 74], [168, 92], [130, 92]]} at={Array.from({ length: 8 }, (_, i): Span => [0.5 + i * 0.78, 1.25 + i * 0.78])} c={C.go} />
    <Packet path={[[130, 92], [168, 92], [168, 74], [281, 74], [281, 56]]} at={Array.from({ length: 5 }, (_, i): Span => [8 + i * 0.85, 8.85 + i * 0.85])} c={C.warn} />

    {/* what charging looks like over time */}
    <path d="M182 100V172H308" stroke={C.dim} />
    <g clipPath="url(#bms-graph)">
      <path d="M182 160C196 142 214 132 236 122C246 117 252 115 262 114H308" stroke={C.teal} strokeWidth="2" />
      <path d="M182 118H258C266 118 270 158 308 166" stroke={C.warn} strokeWidth="2" />
      <Move keys={((): Key[] => [[CHARGE[0], { x: 0 }], [CHARGE[1], { x: 128 }], [12.4, { x: 128 }], [12.9, { x: 0 }]])()} linear>
        <rect x="182" y="100" width="130" height="72" fill={C.bg} />
        <path d="M182 100V172" stroke={C.ink} />
      </Move>
    </g>
    <T x={186} y={98} size={10} c={C.teal}>voltage</T>
    <T x={308} y={98} size={10} c={C.warn} anchor="end">current</T>
    <T x={308} y={187} size={10.5} c={C.dim} anchor="end">time</T>
  </Stage>
);

export default Scene;
