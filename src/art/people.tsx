import { C, Move, type Key, type Span } from "./stage";

/* Small figures shared by the room, garden and voting scenes. */

/** Legs that step while the figure walks, and stand still otherwise. */
const swing = (walks: Span[], sign: 1 | -1): Key[] =>
  walks.flatMap(([from, to]) => {
    const steps = Math.max(2, Math.round((to - from) / 0.24));
    return Array.from({ length: steps + 1 }, (_, i): Key => [
      from + ((to - from) * i) / steps,
      { r: i === 0 || i === steps ? 0 : (i % 2 ? 24 : -24) * sign },
    ]);
  });

/** A person 44 units tall, standing on y = 0. */
export const Person = ({ walks, c = C.ink, flip = false }: { walks: Span[]; c?: string; flip?: boolean }) => (
  <g transform={flip ? "scale(-1 1)" : undefined} stroke={c} strokeWidth="2.5">
    <circle cy="-39" r="5" fill={C.panel} strokeWidth="2" />
    <path d="M0 -33V-17" />
    <g transform="translate(0 -30)">
      <Move keys={swing(walks, -1)}>
        <path d="M0 0L4 12" />
      </Move>
      <Move keys={swing(walks, 1)}>
        <path d="M0 0L-2 12" />
      </Move>
    </g>
    <g transform="translate(0 -17)">
      <Move keys={swing(walks, 1)}>
        <path d="M0 0L3 17" />
      </Move>
      <Move keys={swing(walks, -1)}>
        <path d="M0 0L-3 17" />
      </Move>
    </g>
  </g>
);

/** Keys for something that spins at `speed` turns a second during each span. */
export const spin = (spans: [from: number, to: number, speed: number][]): Key[] => {
  let r = 0;
  return spans.flatMap(([from, to, speed]): Key[] => {
    const start: Key = [from, { r }];
    r += (to - from) * speed * 360;
    return [start, [to, { r }]];
  });
};

/** A three-blade fan drawn around 0,0. */
export const Fan = ({ keys, r = 11, c = C.teal }: { keys: Key[]; r?: number; c?: string }) => (
  <>
    <circle r={r + 2} stroke={C.line} />
    <Move keys={keys} linear>
      {[0, 120, 240].map((angle) => (
        <path key={angle} transform={`rotate(${angle})`} d={`M0 0C${r * 0.55} ${-r * 0.35} ${r * 0.55} ${-r} 0 ${-r}C${-r * 0.2} ${-r * 0.6} 0 -3 0 0`} fill={c} fillOpacity="0.55" stroke={c} strokeWidth="0.8" />
      ))}
    </Move>
    <circle r="2" fill={c} />
  </>
);
