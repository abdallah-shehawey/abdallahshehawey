import { memo, useState, type CSSProperties, type ReactNode } from "react";
import TechIcon from "@/components/TechIcon";
import TerminalFrame from "@/components/TerminalFrame";
import { pinGroups, systemPins, type PinGroup, type Side } from "@/data/pinout";

/* The figure is W×H units and one unit is one em: the labels are HTML placed in
   em over an SVG with the same coordinates, so text stays text and still meets
   its trace at any width. */
const W = 120;
const H = 47;
const CHIP = { x: 47, y: 10.5, size: 26 };
const LEAD = 1.5;
const PITCH = 1.22;
const SIDE_PINS = 18;
const FIRST_PIN = (CHIP.size - PITCH * (SIDE_PINS - 1)) / 2;

/* Labels are wider than the pin pitch, so they stand in two staggered rows
   (columns, on the left and right) and every other trace runs between two
   labels of the near one. Distances from the edge of the figure. */
const LABEL = 1.65;
const ROWS = { far: 2.45, near: 4.35 };
const COLUMNS = { far: 18.5, near: 41 };
const ROW_STEP = 6.44;
const COLUMN_STEP = 1.58;
/** Where the first trace of the fan above and below the chip runs, and the step to the next. */
const FAN = { start: 8.55, step: 0.37 };

/* The site's gradient from teal to green, in four steps. Neighbouring groups get
   different ones, and a group keeps its shade from the die to its labels. */
const SHADES = ["hsl(180 70% 50%)", "hsl(150 60% 52%)", "hsl(172 50% 72%)", "hsl(165 65% 42%)"];
const SYSTEM = "hsl(215 12% 45%)";
const shadeOf = (index: number) => SHADES[index % SHADES.length];

/** Pin number, counter-clockwise from the top of the left side. */
const pinNumber = (side: Side, i: number) =>
  ({ left: 1 + i, bottom: 19 + i, right: 54 - i, top: 72 - i })[side];

/** Outer end of a lead. */
const leadTip = (side: Side, i: number) => {
  const along = FIRST_PIN + i * PITCH;
  const far = CHIP.size + LEAD;
  return {
    left: { x: CHIP.x - LEAD, y: CHIP.y + along },
    right: { x: CHIP.x + far, y: CHIP.y + along },
    top: { x: CHIP.x + along, y: CHIP.y - LEAD },
    bottom: { x: CHIP.x + along, y: CHIP.y + far },
  }[side];
};

const isFlat = (side: Side) => side === "left" || side === "right";
/** Position of label `i` along its side. */
const labelAt = (side: Side, i: number) =>
  isFlat(side) ? H / 2 + (i - (SIDE_PINS - 1) / 2) * COLUMN_STEP : W / 2 + (i - (SIDE_PINS - 1) / 2) * ROW_STEP;
/** Distance of label `i` from the edge of the figure: its inner end, or its middle in a row. */
const labelDepth = (side: Side, i: number) => (isFlat(side) ? COLUMNS : ROWS)[i % 2 ? "near" : "far"];

/* Routed like a board: out of the lead, 45° bends, then straight to the label.
   In the fans the outer pins turn off first, so that no two traces cross. */
const route = (side: Side, i: number) => {
  const { x, y } = leadTip(side, i);
  const to = labelAt(side, i);
  if (isFlat(side)) {
    const out = side === "left" ? -1 : 1;
    const end = side === "left" ? labelDepth(side, i) : W - labelDepth(side, i);
    return `M${x} ${y}h${out * 0.6}l${out * Math.abs(to - y)} ${to - y}H${end}`;
  }
  const up = side === "top" ? -1 : 1;
  const out = to < x ? -1 : 1;
  const depth = FAN.start - Math.min(i, SIDE_PINS - 1 - i) * FAN.step;
  const level = side === "top" ? depth : H - depth;
  const end = labelDepth(side, i) + LABEL / 2;
  const bend = 0.35;
  return `M${x} ${y}V${level - up * bend}l${out * bend} ${up * bend}H${to - out * bend}l${out * bend} ${up * bend}V${side === "top" ? end : H - end}`;
};

const pinShade = new Map(
  pinGroups.flatMap(({ side, first, pins }, g) => pins.map((_, k) => [`${side}${first + k}`, shadeOf(g)] as const)),
);

const leads = (["left", "right", "top", "bottom"] as const).flatMap((side) =>
  Array.from({ length: SIDE_PINS }, (_, i) => ({
    side,
    i,
    ...leadTip(side, i),
    route: route(side, i),
    shade: pinShade.get(`${side}${i}`) ?? SYSTEM,
  })),
);

const Lead = ({ side, x, y }: (typeof leads)[number]) => {
  const flat = isFlat(side);
  const towards = side === "left" || side === "top" ? 1 : -1;
  const width = 0.52;
  /* [start, length] along the lead, from its tip towards the body */
  const rect = (start: number, length: number, thick: number) => {
    const a = towards > 0 ? start : -start - length;
    return flat ? { x: x + a, y: y - thick / 2, width: length, height: thick } : { x: x - thick / 2, y: y + a, width: thick, height: length };
  };
  return (
    <>
      {/* Solder pad, foot, then the shoulder rising into the body */}
      <rect {...rect(-0.25, 1.15, 0.72)} rx="0.12" fill="hsl(var(--primary) / 0.35)" />
      <rect {...rect(0, LEAD, width)} rx="0.08" fill={`url(#lead-${flat ? "h" : "v"})`} />
      <rect {...rect(0.72, 0.2, width)} fill="#f4f6f7" opacity="0.85" />
      <rect {...rect(1.25, 0.25, width)} fill="#000" opacity="0.35" />
    </>
  );
};

/* The opened cavity and the die, as offsets into the body. */
const CAVITY = 2.4;
const DIE = 6.4;
const DIE_SIZE = CHIP.size - 2 * DIE;

/** A point `along` a side of the body and `deep` into it. */
const inBody = (side: Side, along: number, deep: number) => ({
  left: [CHIP.x + deep, CHIP.y + along],
  right: [CHIP.x + CHIP.size - deep, CHIP.y + along],
  top: [CHIP.x + along, CHIP.y + deep],
  bottom: [CHIP.x + along, CHIP.y + CHIP.size - deep],
})[side];

/* What the lid hides: a lead-frame finger per pin, narrowing towards the die,
   and a bond wire from its tip to a pad on the die. */
const frame = leads.map(({ side, i, shade }) => {
  const outer = FIRST_PIN + i * PITCH;
  const spread = (span: number) => (CHIP.size - span) / 2 + (i * span) / (SIDE_PINS - 1);
  /* The outermost pins start inside the cavity corners. */
  const start = Math.min(Math.max(outer, CAVITY + 0.45), CHIP.size - CAVITY - 0.45);
  const tip = spread(16.4);
  const pad = spread(DIE_SIZE - 1.7);
  const at = (along: number, deep: number) => inBody(side, along, deep).map((n) => +n.toFixed(2)).join(" ");
  return {
    key: `${side}${i}`,
    number: { value: pinNumber(side, i), at: inBody(side, outer, 1.3) },
    shade,
    finger: `M${at(start - 0.32, CAVITY)}L${at(tip - 0.16, 4.5)}L${at(tip + 0.16, 4.5)}L${at(start + 0.32, CAVITY)}Z`,
    wire: `M${at(tip, 4.4)}Q${at((tip + pad) / 2 + (pad - tip) * 0.2, 5.4)} ${at(pad, DIE + 0.45)}`,
    pad: inBody(side, pad, DIE + 0.45),
  };
});

/** Blocks of the die, as [label, x, y, width, height, texture] on an 11.8-unit square. */
const BLOCKS: [string, number, number, number, number, ("array" | "logic")?][] = [
  ["FLASH", 1, 1, 4.9, 2.7, "array"],
  ["DMA", 6.15, 1, 2.2, 1.25],
  ["NVIC", 8.6, 1, 2.2, 1.25],
  ["ADC", 6.15, 2.45, 2.2, 1.25],
  ["CAN", 8.6, 2.45, 2.2, 1.25],
  ["CORTEX-M", 1, 8.1, 3.9, 2.7, "logic"],
  ["SRAM", 5.15, 8.1, 3.3, 2.7, "array"],
  ["TIM", 8.7, 8.1, 2.1, 1.25],
  ["USART", 8.7, 9.55, 2.1, 1.25],
];

/* An LQFP72 with its lid ground off: moulded body with printed pin numbers and
   tinned gull-wing leads, then the cavity, lead frame, bond wires and die. */
const Chip = memo(() => {
  const { x, y, size } = CHIP;
  const dieX = x + DIE;
  const dieY = y + DIE;
  const cavity = size - 2 * CAVITY;
  return (
    <>
      <defs>
        <linearGradient id="chip-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2d3238" />
          <stop offset="0.5" stopColor="#1d2126" />
          <stop offset="1" stopColor="#14171b" />
        </linearGradient>
        <linearGradient id="chip-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6a727a" />
          <stop offset="0.5" stopColor="#2b3036" />
          <stop offset="1" stopColor="#07080a" />
        </linearGradient>
        <radialGradient id="chip-dimple" cx="0.62" cy="0.65" r="0.7">
          <stop offset="0" stopColor="#343a40" />
          <stop offset="1" stopColor="#07080a" />
        </radialGradient>
        <radialGradient id="chip-cavity">
          <stop offset="0.35" stopColor="#0c2a2b" />
          <stop offset="1" stopColor="#05090b" />
        </radialGradient>
        <linearGradient id="chip-die" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#17474a" />
          <stop offset="0.45" stopColor="#0e2e31" />
          <stop offset="0.7" stopColor="#12403a" />
          <stop offset="1" stopColor="#0b2624" />
        </linearGradient>
        <linearGradient id="chip-name" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#b9f3ee" />
        </linearGradient>
        <linearGradient id="chip-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.13" />
          <stop offset="0.38" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="0.39" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lead-h" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eceff1" />
          <stop offset="0.5" stopColor="#b3b9be" />
          <stop offset="1" stopColor="#6d7378" />
        </linearGradient>
        <linearGradient id="lead-v" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#eceff1" />
          <stop offset="0.5" stopColor="#b3b9be" />
          <stop offset="1" stopColor="#6d7378" />
        </linearGradient>
        <pattern id="die-array" width="0.3" height="0.3" patternUnits="userSpaceOnUse">
          <path d="M0 0H0.3M0 0V0.3" stroke="hsl(180 70% 60%)" strokeWidth="0.035" opacity="0.55" />
        </pattern>
        <pattern id="die-logic" width="0.9" height="0.5" patternUnits="userSpaceOnUse">
          <path d="M0 0.12H0.5M0.62 0.12H0.8M0.1 0.37H0.35M0.45 0.37H0.9" stroke="hsl(160 60% 60%)" strokeWidth="0.09" opacity="0.4" />
        </pattern>
        <filter id="chip-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="0.5" stdDeviation="0.9" floodColor="#000" floodOpacity="0.75" />
        </filter>
        <filter id="chip-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>

      {leads.map((lead) => (
        <Lead key={`${lead.side}${lead.i}`} {...lead} />
      ))}

      {/* Body */}
      <rect x={x} y={y} width={size} height={size} rx="0.8" fill="url(#chip-edge)" filter="url(#chip-shadow)" />
      <rect x={x + 0.3} y={y + 0.3} width={size - 0.6} height={size - 0.6} rx="0.6" fill="url(#chip-body)" />
      <circle cx={x + 1.2} cy={y + 1.2} r="0.48" fill="url(#chip-dimple)" stroke="#59626b" strokeWidth="0.06" />
      <g fontSize="0.64" fill="#8d98a3" textAnchor="middle">
        {frame.map(({ key, number }) => (
          <text key={key} x={number.at[0]} y={number.at[1] + 0.22}>
            {number.value}
          </text>
        ))}
      </g>

      {/* Cavity, lead frame and bond wires */}
      <rect x={x + CAVITY} y={y + CAVITY} width={cavity} height={cavity} rx="0.7" fill="url(#chip-cavity)" stroke="#000" strokeWidth="0.18" />
      {frame.map(({ key, shade, finger }) => (
        <path key={key} d={finger} fill={shade} opacity="0.5" />
      ))}
      <rect x={dieX - 0.3} y={dieY - 0.3} width={DIE_SIZE + 0.6} height={DIE_SIZE + 0.6} rx="0.4" fill={SHADES[0]} opacity="0.4" filter="url(#chip-glow)" className="animate-pulse-glow" />

      {/* Die */}
      <rect x={dieX} y={dieY} width={DIE_SIZE} height={DIE_SIZE} rx="0.25" fill="url(#chip-die)" stroke="hsl(180 60% 55%)" strokeWidth="0.09" />
      <g transform={`translate(${dieX} ${dieY}) scale(${DIE_SIZE / 11.8})`}>
        {BLOCKS.map(([label, bx, by, width, height, texture]) => (
          <g key={label}>
            <rect x={bx} y={by} width={width} height={height} rx="0.12" fill="#071a1c" fillOpacity="0.55" stroke="hsl(175 55% 50%)" strokeOpacity="0.65" strokeWidth="0.06" />
            {texture && <rect x={bx + 0.12} y={by + 0.12} width={width - 0.24} height={height - 0.24} fill={`url(#die-${texture})`} />}
            <text x={bx + width / 2} y={by + height / 2 + 0.22} fontSize="0.62" letterSpacing="0.03" fill="#d3f5f2" textAnchor="middle" stroke="#0a2023" strokeWidth="0.18" paintOrder="stroke">
              {label}
            </text>
          </g>
        ))}
        <text x="5.9" y="6.45" fontSize="1.75" letterSpacing="0.04" fill="url(#chip-name)" textAnchor="middle">SHEHAWEY</text>
        <text x="5.9" y="7.45" fontSize="0.64" letterSpacing="0.05" fill="hsl(172 50% 72%)" textAnchor="middle">Firmware + PCB, Egypt 2026</text>
      </g>

      {frame.map(({ key, shade, wire, pad }) => (
        <g key={key}>
          <path d={wire} stroke={shade} strokeWidth="0.07" opacity="0.9" />
          <rect x={pad[0] - 0.14} y={pad[1] - 0.14} width="0.28" height="0.28" fill="#d8f7f4" />
        </g>
      ))}
      {frame.map(
        ({ key, wire }, n) =>
          n % 6 === 2 && (
            <path key={key} d={wire} pathLength={100} className="animate-signal" stroke="#fff" strokeWidth="0.14" strokeLinecap="round" style={{ animationDuration: "2.4s", animationDelay: `${-((n * 0.7) % 2.4)}s`, animationDirection: n % 4 ? "normal" : "reverse" }} />
          ),
      )}
      <rect x={x + CAVITY} y={y + CAVITY} width={cavity} height={cavity} rx="0.7" fill="url(#chip-glass)" />
    </>
  );
});

/** Lights up pins, by `side + index`; none on an empty list. */
type Light = (pins: string[]) => void;

interface LabelProps {
  side: Side;
  i: number;
  shade: string;
  lit: string[];
  light: Light;
  children: ReactNode;
}

const Label = ({ side, i, shade, lit, light, children }: LabelProps) => {
  const key = `${side}${i}`;
  const on = lit.includes(key);
  const along = labelAt(side, i);
  const depth = labelDepth(side, i);
  const place: CSSProperties = isFlat(side)
    ? { top: `${along - LABEL / 2}em`, [side === "left" ? "right" : "left"]: `${W - depth}em` }
    : { left: `${along}em`, [side]: `${depth - LABEL / 2}em`, transform: "translateX(-50%)" };
  return (
    <li
      onPointerEnter={() => light([key])}
      onPointerLeave={() => light([])}
      className={`absolute flex items-center gap-[0.4em] rounded-[0.45em] border px-[0.5em] leading-none whitespace-nowrap text-foreground transition-[opacity,background-color,border-color,box-shadow] duration-200 ${lit.length > 0 && !on ? "opacity-45" : ""} ${side === "left" ? "flex-row-reverse" : ""}`}
      style={{
        ...place,
        height: `${LABEL}em`,
        borderColor: `color-mix(in srgb, ${shade} ${on ? 100 : 55}%, transparent)`,
        background: `color-mix(in srgb, ${shade} ${on ? 28 : 10}%, hsl(var(--card)))`,
        boxShadow: on ? `0 0 1em color-mix(in srgb, ${shade} 45%, transparent)` : undefined,
      }}
    >
      <span className="text-[0.7em] text-muted-foreground tabular-nums">{pinNumber(side, i)}</span>
      {children}
    </li>
  );
};

/** A group's labels, and its name on a line along the edge of the figure. */
const Group = ({ group: { name, side, first, pins }, shade, lit, light }: { group: PinGroup; shade: string; lit: string[]; light: Light }) => {
  const flat = isFlat(side);
  const reach = flat ? 0.7 : 2.7;
  const start = labelAt(side, first) - reach;
  const length = labelAt(side, first + pins.length - 1) + reach - start;
  return (
    <section>
      <h2
        onPointerEnter={() => light(pins.map((_, k) => `${side}${first + k}`))}
        onPointerLeave={() => light([])}
        className={`absolute flex items-center justify-center leading-none whitespace-nowrap ${flat ? "[writing-mode:vertical-rl]" : ""} ${side === "left" ? "rotate-180" : ""}`}
        style={{
          color: shade,
          [flat ? "top" : "left"]: `${start}em`,
          [flat ? "height" : "width"]: `${length}em`,
          [flat ? "width" : "height"]: flat ? "1.6em" : "1.3em",
          [side]: 0,
          /* The left names are turned round, and their line with them */
          [{ left: "borderLeft", right: "borderLeft", top: "borderBottom", bottom: "borderTop" }[side]]: `0.14em solid ${shade}`,
        }}
      >
        {name}
      </h2>
      <ul>
        {pins.map(([label, icon], k) => (
          <Label key={label} side={side} i={first + k} shade={shade} lit={lit} light={light}>
            <TechIcon icon={icon} className="w-[1.1em] h-[1.1em]" />
            {label}
          </Label>
        ))}
      </ul>
    </section>
  );
};

/** My skills on the pins of a microcontroller, as wide as the page. Pointing at
    a skill, or at a group's name, lights its way from the label to the die. */
const Pinout = () => {
  const [lit, setLit] = useState<string[]>([]);
  return (
    <TerminalFrame command="./pinout --package lqfp72">
      <div className="p-4">
        <div className="[container-type:inline-size]">
          <div className="relative w-[120em] h-[47em] text-[calc(100cqw/120)]">
            <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 w-full h-full" fill="none" aria-hidden="true">
              {leads.map(({ side, i, route, shade }) => (
                <path key={`${side}${i}`} d={route} stroke={shade} strokeWidth="0.11" opacity={lit.length > 0 ? 0.25 : 0.6} />
              ))}
              {leads.map(
                ({ side, i, route, shade }, n) =>
                  shade !== SYSTEM &&
                  n % 3 === 1 && (
                    <path
                      key={`${side}${i}`}
                      d={route}
                      pathLength={100}
                      className="animate-signal"
                      stroke={shade}
                      strokeWidth="0.22"
                      strokeLinecap="round"
                      style={{ animationDuration: "3.6s", animationDelay: `${-((n * 1.3) % 3.6)}s`, animationDirection: n % 2 ? "reverse" : "normal" }}
                    />
                  ),
              )}
              <Chip />
              {leads.map(
                ({ side, i, route, shade }, n) =>
                  lit.includes(`${side}${i}`) && (
                    <g key={`${side}${i}`} strokeLinecap="round" strokeLinejoin="round">
                      <path d={route} stroke={shade} strokeWidth="0.7" opacity="0.22" />
                      <path d={route} stroke={shade} strokeWidth="0.24" />
                      <path d={frame[n].finger} fill={shade} />
                      <path d={frame[n].wire} stroke="#fff" strokeWidth="0.16" />
                    </g>
                  ),
              )}
            </svg>
            {pinGroups.map((group, g) => (
              <Group key={group.name} group={group} shade={shadeOf(g)} lit={lit} light={setLit} />
            ))}
            <ul aria-label="System pins">
              {systemPins.map(({ side, index, label, role }) => (
                <Label key={label} side={side} i={index} shade={SYSTEM} lit={lit} light={setLit}>
                  <span className="text-muted-foreground">{label}</span>
                  {role && <span className="text-[0.85em] text-muted-foreground/80">{role}</span>}
                </Label>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </TerminalFrame>
  );
};

export default Pinout;
