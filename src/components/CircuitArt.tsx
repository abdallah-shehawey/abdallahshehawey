/* One drawing per section, each saying something true about it. They belong to
   their section and scroll with it; none of them is a page-wide background. All
   are decorative, so every one is hidden from assistive technology. */

/** PCB traces leaving the portrait like the pins of a chip: pad, straight, one 45°
    bend, straight under the pin's name, via. Drawn in a 720×500 box where the 4:5
    portrait covers x 160–560, so they always meet its edges at any size. */
const PINS = [
  // pin y, bend (+down / −up), length after the edge: beside text, with room, on the right
  { y: 70, bend: -30, short: 92, long: 130, out: 78, left: "SWDIO", right: "TX" },
  { y: 112, bend: -30, short: 100, long: 190, out: 86, left: "SWCLK", right: "RX" },
  { y: 154, bend: -30, short: 88, long: 128, out: 74, left: "NRST", right: "ADC" },
  { y: 250, bend: 0, short: 92, long: 190, out: 80, left: "CAN_TX", right: "PWM" },
  { y: 346, bend: 30, short: 88, long: 112, out: 74, left: "MOSI", right: "SCL" },
  { y: 388, bend: 30, short: 100, long: 130, out: 86, left: "MISO", right: "SDA" },
  { y: 430, bend: 30, short: 92, long: 116, out: 84, left: "SCK", right: "EXTI" },
] as const;

const PinTraces = ({ side, reach, className }: { side: 1 | -1; reach: "short" | "long" | "out"; className: string }) => (
  <g className={className}>
    {PINS.map((pin) => {
      const { y, bend } = pin;
      const edge = side > 0 ? 560 : 160;
      const end = edge + side * pin[reach];
      const endY = y + bend;
      const d = `M${edge} ${y}h${side * 14}l${side * Math.abs(bend)} ${bend}H${end - side * 5}`;
      return (
        <g key={y}>
          <g opacity="0.45">
            <path d={d} />
            <circle cx={end} cy={endY} r="5" />
          </g>
          <rect x={side > 0 ? edge : edge - 8} y={y - 4} width="8" height="8" rx="1.5" fill="currentColor" stroke="none" />
          <text
            x={end - side * 10}
            y={endY - 7}
            textAnchor={side > 0 ? "end" : "start"}
            fill="currentColor"
            stroke="none"
            className="font-code text-[11px] [@media(max-height:760px)]:text-[12.5px]"
          >
            {side > 0 ? pin.right : pin.left}
          </text>
          <path
            d={d}
            pathLength={100}
            className="animate-signal"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ animationDelay: `${-((y * 7 + (side > 0 ? 0 : 23)) % 50) / 10}s` }}
          />
        </g>
      );
    })}
  </g>
);

export const PortraitTraces = () => (
  <svg
    viewBox="0 0 720 500"
    className="hidden lg:block absolute top-0 left-1/2 -translate-x-1/2 h-full w-[180%] max-w-none overflow-visible pointer-events-none"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <PinTraces side={1} reach="out" className="text-accent" />
    <PinTraces side={-1} reach="short" className="text-primary min-[1850px]:hidden" />
    <PinTraces side={-1} reach="long" className="text-primary hidden min-[1850px]:block" />
  </svg>
);

/** A logic-analyser capture of `text` on a UART line, 8N1, least significant bit
    first. The bits are the real ones: decode it by hand and you get the text. */
export const UartTrace = ({ text, className = "" }: { text: string; className?: string }) => {
  const BIT = 16;
  const IDLE = 3;
  const chars = [...text];
  const levels: number[] = Array(IDLE).fill(1);
  chars.forEach((char) => {
    const code = char.charCodeAt(0);
    levels.push(0, ...Array.from({ length: 8 }, (_, i) => (code >> i) & 1), 1, 1);
  });
  levels.push(...Array(IDLE - 1).fill(1));
  const width = levels.length * BIT;
  const y = (level: number) => (level ? 6 : 34);
  const d = levels.reduce((path, level, i) => `${path}${i ? "V" : "M0 "}${y(level)}H${(i + 1) * BIT}`, "");
  return (
    <div className={`overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] ${className}`} aria-hidden="true">
      <svg viewBox={`0 0 ${width} 66`} className="block w-full min-w-[44rem] text-primary" fill="none" stroke="currentColor">
        <path d={d} strokeWidth="1.5" opacity="0.55" />
        <path d={d} strokeWidth="2.5" pathLength={100} className="animate-signal" style={{ animationDuration: "9s" }} />
        {chars.map((char, i) => {
          const x = (IDLE + i * 11) * BIT;
          const hex = char.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0");
          return (
            <g key={i}>
              <rect x={x} y="44" width={10 * BIT} height="20" rx="4" opacity="0.3" fill="currentColor" fillOpacity="0.25" />
              <text x={x + 5 * BIT} y="58" textAnchor="middle" fontSize="11" fill="currentColor" stroke="none" opacity="0.8" className="font-code">
                {`'${char === " " ? "␣" : char}'  0x${hex}`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/** V2V radio: waves spreading from an antenna, for the V2X project. */
export const RadioWaves = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 800 400" className={`pointer-events-none text-primary ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    {[60, 120, 180, 240, 300, 360].map((r, i) => (
      <path key={r} d={`M${400 - r} 400a${r} ${r} 0 0 1 ${2 * r} 0`} className="animate-pulse-glow" opacity={0.42 - i * 0.06} style={{ animationDelay: `${i * 0.3}s`, strokeOpacity: 0.42 - i * 0.06 }} />
    ))}
  </svg>
);

/* The two sides of a page title. Each half is drawn once and mirrored. */
const Sides = ({ children, viewBox }: { children: React.ReactNode; viewBox: string }) => (
  <>
    {["left-0", "right-0 -scale-x-100"].map((side) => (
      <svg
        key={side}
        viewBox={viewBox}
        className={`hidden xl:block absolute top-1/2 -translate-y-1/2 w-[calc(50%-22rem)] max-w-[27%] pointer-events-none text-primary ${side}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        {children}
      </svg>
    ))}
  </>
);

/** Projects: a bus routed in towards the title. */
const BusArt = () => (
  <Sides viewBox="0 0 400 130">
    {[0, 1, 2, 3, 4].map((i) => {
      const d = `M0 ${12 + i * 14}H${150 - i * 6}L${190 - i * 6} ${52 + i * 14}H${386 - Math.abs(2 - i) * 34}`;
      return (
        <g key={i}>
          <path d={d} opacity="0.35" />
          <circle cx={391 - Math.abs(2 - i) * 34} cy={52 + i * 14} r="4.5" opacity="0.5" />
          <path d={d} pathLength={100} className="animate-signal" strokeWidth="2.5" style={{ animationDelay: `${-i * 1.3}s` }} />
        </g>
      );
    })}
  </Sides>
);

/** Resume: a PWM signal whose duty cycle keeps growing. */
const PwmArt = () => {
  const d = [0.12, 0.25, 0.4, 0.55, 0.7, 0.85].reduce(
    (path, duty, i) => `${path}V20H${i * 64 + duty * 64}V84H${(i + 1) * 64}`,
    "M0 84",
  );
  return (
    <Sides viewBox="0 0 400 104">
      <path d="M0 20H400M0 52H400M0 84H400M64 8V96M128 8V96M192 8V96M256 8V96M320 8V96M384 8V96" opacity="0.12" strokeWidth="1" />
      <path d={d} opacity="0.45" />
      <path d={d} pathLength={100} className="animate-signal" strokeWidth="2.5" />
    </Sides>
  );
};

/** Skills: the pins of a chip, with the title as its body. */
const ChipArt = () => (
  <Sides viewBox="0 0 400 150">
    <path d="M400 8H330a10 10 0 0 0-10 10V132a10 10 0 0 0 10 10H400" opacity="0.45" />
    <path d="M400 8H330a10 10 0 0 0-10 10V132a10 10 0 0 0 10 10H400" pathLength={100} className="animate-signal" strokeWidth="2.5" />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const y = 26 + i * 20;
      return (
        <g key={i}>
          <rect x="298" y={y - 5} width="22" height="10" rx="1.5" fill="currentColor" stroke="none" opacity="0.4" />
          <path d={`M298 ${y}H${90 + ((i * 47) % 120)}`} opacity="0.3" />
          <path
            d={`M298 ${y}H${90 + ((i * 47) % 120)}`}
            pathLength={100}
            className="animate-signal"
            strokeWidth="2.5"
            style={{ animationDuration: "3.5s", animationDelay: `${-((i * 1.7) % 3.5)}s`, animationDirection: i % 2 ? "reverse" : "normal" }}
          />
          <circle cx={85 + ((i * 47) % 120)} cy={y} r="4.5" opacity="0.45" />
        </g>
      );
    })}
  </Sides>
);

export type HeaderArtName = "bus" | "pwm" | "chip";

export const HeaderArt = ({ name }: { name: HeaderArtName }) => {
  const Art = { bus: BusArt, pwm: PwmArt, chip: ChipArt }[name];
  return <Art />;
};

/** The contacts of a card edge, closing the board above the footer. */
export const EdgeConnector = () => (
  <div
    className="h-3 bg-[repeating-linear-gradient(90deg,hsl(var(--primary)/0.4)_0_0.7rem,transparent_0.7rem_1.2rem)] [mask-image:linear-gradient(90deg,transparent,#000_20%,#000_80%,transparent)]"
    aria-hidden="true"
  />
);
