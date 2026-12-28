import TechIcon from "@/components/TechIcon";
import TerminalFrame from "@/components/TerminalFrame";
import { pinGroups, powerPins, type PinGroup } from "@/data/pinout";

/* The figure is W×H units and one unit is one em: the panels are HTML placed in
   em over an SVG with the same coordinates, so text stays text and still meets
   its traces at any width. */
const W = 120;
const H = 44;
const PANEL = 37;
const CHIP = { x: 49, y: 11, size: 22 };
const LEAD = 1.5;
const PITCH = 1.1;
const SIDE_PINS = 18;
const FIRST_PIN = (CHIP.size - PITCH * (SIDE_PINS - 1)) / 2;
/** Spacing of the traces where they reach a panel. */
const BUS_PITCH = 0.6;

type Side = PinGroup["side"];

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

/* Routed like a board: out of the lead, one 45° bend, then straight to the
   panel. The order at the panel is chosen so that no two traces cross. */
const routes = pinGroups.map((group) => {
  const { side, column, first, pins } = group;
  const out = column === "left" ? -1 : 1;
  const edge = column === "left" ? PANEL : W - PANEL;
  const flipped = (side === "top" && out < 0) || (side === "bottom" && out > 0);
  return pins.map((_, k) => {
    const from = leadTip(side, first + k);
    const slot = (k - (pins.length - 1) / 2) * (flipped ? -1 : 1);
    const y = group.y + group.height / 2 + slot * BUS_PITCH;
    if (side === "left" || side === "right") {
      const dy = y - from.y;
      return `M${from.x} ${from.y}h${out * 0.8}l${out * Math.abs(dy)} ${dy}H${edge}`;
    }
    const down = side === "bottom" ? 1 : -1;
    return `M${from.x} ${from.y}V${y - down * 1.5}l${out * 1.5} ${down * 1.5}H${edge}`;
  });
});

const wired = new Set(pinGroups.flatMap(({ side, first, pins }) => pins.map((_, k) => `${side}${first + k}`)));

const leads = (["left", "right", "top", "bottom"] as const).flatMap((side) =>
  Array.from({ length: SIDE_PINS }, (_, i) => ({ side, i, ...leadTip(side, i), wired: wired.has(`${side}${i}`) })),
);

const Lead = ({ side, x, y, wired }: (typeof leads)[number]) => {
  const flat = side === "left" || side === "right";
  const towards = side === "left" || side === "top" ? 1 : -1;
  const width = 0.52;
  /* [start, length] along the lead, from its tip towards the body */
  const rect = (start: number, length: number, thick: number) => {
    const a = towards > 0 ? start : -start - length;
    return flat ? { x: x + a, y: y - thick / 2, width: length, height: thick } : { x: x - thick / 2, y: y + a, width: thick, height: length };
  };
  const via = flat ? { cx: x - towards * 0.95, cy: y } : { cx: x, cy: y - towards * 0.95 };
  return (
    <>
      {!wired && (
        <g stroke="hsl(var(--primary))" strokeWidth="0.12" opacity="0.55">
          <path d={`M${x} ${y}L${via.cx} ${via.cy}`} />
          <circle {...via} r="0.26" fill="hsl(var(--background))" />
        </g>
      )}
      {/* Solder pad, foot, then the shoulder rising into the body */}
      <rect {...rect(-0.25, 1.15, 0.72)} rx="0.12" fill="hsl(var(--primary) / 0.35)" />
      <rect {...rect(0, LEAD, width)} rx="0.08" fill={`url(#lead-${flat ? "h" : "v"})`} />
      <rect {...rect(0.72, 0.2, width)} fill="#f4f6f7" opacity="0.85" />
      <rect {...rect(1.25, 0.25, width)} fill="#000" opacity="0.35" />
    </>
  );
};

/* A plastic LQFP: matte black body with a moulded edge, tinned gull-wing leads,
   a pin-1 dimple and a laser-engraved marking. */
const Chip = () => {
  const { x, y, size } = CHIP;
  return (
    <>
      <defs>
        <linearGradient id="chip-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#33363a" />
          <stop offset="0.45" stopColor="#222427" />
          <stop offset="1" stopColor="#17181a" />
        </linearGradient>
        <linearGradient id="chip-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5a5e63" />
          <stop offset="0.5" stopColor="#2a2c2f" />
          <stop offset="1" stopColor="#0a0a0b" />
        </linearGradient>
        <radialGradient id="chip-dimple" cx="0.62" cy="0.65" r="0.7">
          <stop offset="0" stopColor="#34373b" />
          <stop offset="1" stopColor="#08090a" />
        </radialGradient>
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
        <filter id="chip-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.3" dy="0.6" stdDeviation="0.7" floodColor="#000" floodOpacity="0.7" />
        </filter>
        <filter id="chip-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 -0.16" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>

      {leads.map((lead) => (
        <Lead key={`${lead.side}${lead.i}`} {...lead} />
      ))}

      <rect x={x} y={y} width={size} height={size} rx="0.7" fill="url(#chip-edge)" filter="url(#chip-shadow)" />
      <rect x={x + 0.45} y={y + 0.45} width={size - 0.9} height={size - 0.9} rx="0.45" fill="url(#chip-body)" />
      <rect x={x + 0.45} y={y + 0.45} width={size - 0.9} height={size - 0.9} rx="0.45" fill="#fff" filter="url(#chip-grain)" opacity="0.16" />
      <circle cx={x + 2.6} cy={y + 2.6} r="0.85" fill="url(#chip-dimple)" stroke="#4a4e53" strokeWidth="0.06" />
      <circle cx={x + size - 4} cy={y + size - 4} r="1.7" fill="none" stroke="#000" strokeWidth="0.09" opacity="0.45" />

      <g fill="#c9ced2" opacity="0.88" textAnchor="middle">
        <text x={x + size / 2} y={y + 9.6} fontSize="3.3" letterSpacing="0.12">SHEHAWEY</text>
        <text x={x + size / 2} y={y + 12.2} fontSize="1.45" letterSpacing="0.1">EMBEDDED SOFTWARE</text>
        <text x={x + size / 2} y={y + 14.2} fontSize="1.45" letterSpacing="0.1">&amp; PCB DESIGN</text>
        <text x={x + 2} y={y + size - 2.2} fontSize="1.25" letterSpacing="0.1" textAnchor="start">EGY 2026</text>
      </g>
    </>
  );
};

const Panel = ({ group }: { group: PinGroup }) => (
  <section
    className="absolute flex flex-col justify-center gap-[0.6em] rounded-[0.7em] border border-primary/25 bg-card px-[1em]"
    style={{ [group.column]: 0, top: `${group.y}em`, width: `${PANEL}em`, height: `${group.height}em` }}
  >
    <h2 className="text-[0.95em] leading-none text-primary">{group.name}</h2>
    <ul className="flex flex-wrap gap-[0.45em]">
      {group.pins.map(([label, icon], k) => (
        <li key={label} className="flex items-center gap-[0.4em] rounded-[0.4em] bg-secondary px-[0.5em] py-[0.4em] leading-none whitespace-nowrap text-foreground">
          <span className="text-[0.72em] text-muted-foreground tabular-nums">{pinNumber(group.side, group.first + k)}</span>
          <TechIcon icon={icon} className="w-[1.1em] h-[1.1em]" />
          {label}
        </li>
      ))}
    </ul>
  </section>
);

/** My skills wired to the pins of a microcontroller, as wide as the page. */
const Pinout = () => (
  <TerminalFrame command="./pinout --package lqfp72">
    <div className="p-4 2xl:p-5">
      <div className="[container-type:inline-size]">
        <div className="relative w-[120em] h-[44em] text-[calc(100cqw/120)]">
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 w-full h-full" fill="none" aria-hidden="true">
            <g stroke="hsl(var(--primary))">
              <path d={routes.flat().join("")} strokeWidth="0.12" opacity="0.45" />
              {routes.map((group, g) =>
                [0, Math.ceil(group.length / 2)].map((k, n) => (
                  <path
                    key={`${g}-${k}`}
                    d={group[k]}
                    pathLength={100}
                    className="animate-signal"
                    strokeWidth="0.22"
                    strokeLinecap="round"
                    style={{ animationDuration: "3.6s", animationDelay: `${-((g * 1.3 + n * 1.9) % 3.6)}s`, animationDirection: n ? "reverse" : "normal" }}
                  />
                )),
              )}
            </g>
            <Chip />
          </svg>
          {pinGroups.map((group) => (
            <Panel key={group.name} group={group} />
          ))}
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm text-muted-foreground">
        {powerPins.map((pin) => (
          <li key={pin.label}>
            {pin.number} <span className="text-foreground">{pin.label}</span> {pin.role}
          </li>
        ))}
      </ul>
    </div>
  </TerminalFrame>
);

export default Pinout;
