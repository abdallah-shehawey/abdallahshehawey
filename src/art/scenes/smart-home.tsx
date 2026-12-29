import { Chip, Head, Lcd, side } from "../parts";
import { Fan, spin } from "../people";
import { C, Move, On, Packet, Say, Stage, T, type Span } from "../stage";

/* Two ATmega32s. The master shows the room menu on a terminal, drives the lamps
   and sends one command byte over SPI; the slave turns the doors (servo) and the
   fans (OCR0) and watches the LM35: automatic fan steps by temperature, and the
   fire alarm from 46 °C. Menus, bytes and steps are from APP_Layer. */
export const seconds = 15;

const fire: Span = [11.6, 14.4];
const blinks: Span[] = Array.from({ length: 7 }, (_, i) => [fire[0] + i * 0.4, fire[0] + i * 0.4 + 0.2]);
const orders: { from: number; to: number; menu: string; pick: string; byte?: string }[] = [
  { from: 0.3, to: 3, menu: "2 - Reception", pick: "1- Led1 ON/OFF" },
  { from: 3, to: 6, menu: "Reception Door :", pick: "1- Open", byte: "0x01" },
  { from: 6, to: 8.4, menu: "8 - Kitchen", pick: "3- Kitchen Fan", byte: "0x0F" },
  { from: 8.4, to: 14.6, menu: "Auto Fan Control", pick: "1- Open", byte: "0x10" },
];
const sends = orders.filter((order) => order.byte);

const Lamp = ({ x, y, at }: { x: number; y: number; at: Span[] }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0v7" stroke={C.dim} />
    <On at={at}>
      <path d="M-5 12L-18 42H18L5 12Z" fill={C.warn} opacity="0.16" />
    </On>
    <path d="M-6 13a6 6 0 0 1 12 0z" fill={C.panel} stroke={C.dim} />
    <On at={at}>
      <path d="M-6 13a6 6 0 0 1 12 0z" fill={C.warn} />
    </On>
  </g>
);

const Scene = () => (
  <Stage seconds={seconds} still={7.6}>
    <Head side={<T {...side} c={C.dim}>Master / Slave</T>}>APP_Layer</Head>

    {/* the house */}
    <path d="M8 62L104 30L200 62" stroke={C.teal} strokeWidth="1.5" />
    <path d="M16 62H192V150H16Z" fill={C.panel} stroke={C.teal} />
    <path d="M16 106H192M104 62V106M76 106V150M140 106V150" stroke={C.line} strokeWidth="1.5" />
    <T x={22} y={74} size={9.5} c={C.dim} label>Salon</T>
    <T x={110} y={74} size={9.5} c={C.dim} label>Bed room</T>
    <T x={96} y={119} size={9.5} c={C.dim} label>Kitchen</T>
    <T x={146} y={119} size={9.5} c={C.dim} label>Bath</T>
    <Lamp x={36} y={107} at={[[1.6, 14.6]]} />
    <Lamp x={168} y={62} at={[[0, seconds]]} />
    <g transform="translate(80 86)">
      <Fan keys={spin([[0, 9.4, 0], [9.4, 10.2, 0.8], [10.2, 11, 1.2], [11, 14.6, 2]])} />
    </g>
    <g transform="translate(118 136)">
      <Fan r={9} keys={spin([[0, 7.2, 0], [7.2, 14.6, 1.5]])} />
    </g>
    {/* reception door, on its servo */}
    <path d="M52 150V122H70V150" stroke={C.dim} />
    <g transform="translate(52 122)">
      <Move keys={[[4.2, { sx: 1 }], [5, { sx: 0.18 }], [14.5, { sx: 0.18 }], [15, { sx: 1 }]]}>
        <rect width="18" height="28" fill={C.board} stroke={C.teal} />
        <circle cx="14" cy="15" r="1.4" fill={C.teal} />
      </Move>
    </g>
    <path d="M4 150H204" stroke={C.dim} strokeWidth="1.5" />
    <On at={blinks}>
      <path d="M16 62H192V150H16Z" fill={C.stop} fillOpacity="0.28" stroke={C.stop} strokeWidth="2" />
    </On>

    {/* the two chips */}
    <Chip x={226} y={32} w={78} h={34} pins={3} name="Master" />
    <Chip x={226} y={106} w={78} h={34} pins={3} name="Slave" c={C.go} />
    <path d="M246 72V100M265 72V100M284 72V100" stroke={C.line} strokeWidth="1.5" />
    <T x={222} y={90} size={10.5} c={C.dim} anchor="end">SPI</T>
    {sends.map(({ from, byte }) => (
      <g key={byte}>
        <Packet path={[[265, 74], [265, 98]]} at={[[from + 0.6, from + 1.5]]}>
          <rect x="-17" y="-8" width="34" height="16" rx="4" fill={C.warn} />
          <T x={0} y={4} anchor="middle" size={11} c={C.bg}>{byte!}</T>
        </Packet>
        <Packet path={[[221, 123], [208, 123], [194, 123]]} at={[[from + 1.5, from + 1.9]]} c={C.go} />
      </g>
    ))}
    <On at={blinks}>
      <rect x="226" y="106" width="78" height="34" rx="3" stroke={C.stop} strokeWidth="2.5" />
    </On>

    {/* terminal on the master, LCD on the slave */}
    <rect x="12" y="160" width="172" height="34" rx="5" fill={C.bg} stroke={C.line} />
    <Say x={20} y={174} size={11} c={C.dim} at={[[0, "Select Room :"], ...orders.map(({ from, menu }): [number, string] => [from, menu])]} />
    <T x={20} y={188} size={11} c={C.teal}>&gt;</T>
    <Say x={32} y={188} size={11} at={[[0, ""], ...orders.flatMap(({ from, pick }): [number, string][] => [[from, ""], [from + 0.5, pick]])]} />
    <Lcd
      x={194}
      y={160}
      cols={15}
      hot={[fire]}
      rows={[[[0, "Temp : 24"], [9.4, "Temp : 28"], [10.2, "Temp : 34"], [11, "Temp : 41"], [fire[0], "Fire Alarm"], [fire[1], "Temp : 24"]]]}
    />
  </Stage>
);

export default Scene;
