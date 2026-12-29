import { Bits, Chip, Head, Led, side } from "../parts";
import { C, On, Packet, Say, Stage, T, Type, type Span } from "../stage";

/* What four driver calls do to the registers. The calls are the examples in
   RCC_interface.h and GPIO_interface.h; the bits are the ones RCC_program.c and
   GPIO_program.c set (HSE: bypass 18, on 16, then wait for ready 17). */
export const seconds = 14;

const calls = [
  { from: 0.3, to: 3.6, line: "RCC_enumSetClkSts(", rest: "  RCC_HSE_CLK, RCC_CLK_ON);", file: "RCC_program.c", reg: "RCC->CR", at: "0x40023800" },
  { from: 3.6, to: 6.8, line: "RCC_enumAHPPerSts(RCC_AHB1,", rest: "  RCC_GPIOAEN, RCC_PER_ON);", file: "RCC_program.c", reg: "RCC->AHB1ENR", at: "0x40023830" },
  { from: 6.8, to: 9.6, line: "GPIO_enumPinInit(&PinCfg);", rest: "  // PA5, output", file: "GPIO_program.c", reg: "GPIOA->MODER", at: "0x40020000" },
  { from: 9.6, to: 14, line: "GPIO_enumTogPinVal(GPIO_PORTA,", rest: "  GPIO_PIN5);", file: "GPIO_program.c", reg: "GPIOA->ODR", at: "0x40020014" },
];
const lit: Span[] = [[10.9, 11.6], [12.3, 13]];

/* Register bits by number: when each is set, and when the next register takes over. */
const set: Record<number, [number, 0 | 1][]> = {
  18: [[1.9, 1], [3.6, 0]],
  17: [[2.8, 1], [3.6, 0]],
  16: [[2.1, 1], [3.6, 0]],
  0: [[5.5, 1], [6.8, 0]],
  10: [[8.2, 1], [9.6, 0]],
  5: [[10.9, 1], [11.6, 0], [12.3, 1], [13, 0]],
};
const CELL_W = 9.25;
const bitX = (bit: number) => 12 + (31 - bit) * CELL_W + CELL_W / 2;

const Name = ({ bit, at, children, anchor = "middle", dx = 0 }: { bit: number; at: Span[]; children: string; anchor?: "start" | "middle" | "end"; dx?: number }) => (
  <On at={at}>
    <path d={`M${bitX(bit)} 97v5`} stroke={C.teal} />
    <T x={bitX(bit) + dx} y={112} size={10.5} anchor={anchor} c={C.teal}>
      {children}
    </T>
  </On>
);

const Scene = () => (
  <Stage seconds={seconds} still={11.2}>
    <Head side={<T {...side} c={C.dim}>no vendor HAL</T>}>MCAL/RCC · MCAL/GPIO</Head>
    {calls.map(({ from, to, line, rest }) => (
      <g key={line}>
        <Type x={12} y={39} text={line} from={from} to={to} cps={34} size={11.5} />
        <Type x={12} y={53} text={rest} from={from + line.length / 34} to={to} cps={34} size={11.5} c={C.dim} />
      </g>
    ))}

    <Say x={12} y={76} c={C.teal} at={calls.map(({ from, reg }) => [from, reg])} />
    <Say x={308} y={76} c={C.dim} anchor="end" at={calls.map(({ from, at }) => [from, at])} />
    <Bits x={12} y={82} w={CELL_W} bits={Array.from({ length: 32 }, (_, i) => [[0, 0], ...(set[31 - i] ?? [])])} />
    <Name bit={17} at={[[2.1, 2.8]]}>wait for HSERDY…</Name>
    <Name bit={17} at={[[2.8, 3.6]]}>HSERDY</Name>
    <Name bit={0} at={[[5.5, 6.8]]} anchor="end" dx={5}>GPIOAEN</Name>
    <Name bit={10} at={[[8.2, 9.6]]}>MODER5 = 01</Name>
    <Name bit={5} at={[[10.9, 14]]}>ODR5</Name>

    {/* The three families the drivers were written for */}
    <Chip x={18} y={134} w={62} h={44} pins={4} name="F103" sub="M3" c={C.dim} />
    <Chip x={102} y={134} w={62} h={44} pins={4} name="F401" sub="M4" c={C.dim} />
    <path d="M220 118V121" stroke={C.line} strokeWidth="1.5" />
    <Chip x={186} y={126} w={68} h={58} pins={5} across={4} name="F446" sub="M4" />
    <Packet path={[[220, 100], [220, 124]]} at={[[1.9, 2.4], [5.5, 6], [8.2, 8.7], [10.9, 11.3], [11.6, 12], [12.3, 12.7], [13, 13.4]]} />
    <path d="M259 155H288" stroke={C.line} strokeWidth="1.5" />
    <On at={lit}>
      <path d="M259 155H288" stroke={C.go} strokeWidth="1.5" />
    </On>
    <Led x={295} y={155} r={6} at={lit} />
    <T x={295} y={178} anchor="middle" size={10.5} c={C.dim}>PA5</T>
  </Stage>
);

export default Scene;
