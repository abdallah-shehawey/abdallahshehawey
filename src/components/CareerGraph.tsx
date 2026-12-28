import TerminalFrame from "@/components/TerminalFrame";
import { career, type Lane } from "@/data/career";

/* Teal to green, the two ends of the site's gradient. */
const LANE_COLORS = ["hsl(180 70% 50%)", "hsl(172 45% 72%)", "hsl(165 60% 42%)", "hsl(150 60% 52%)"];
/** Row a lane leaves main at (null: it starts at its own newest commit). */
const LANE_START: Record<Lane, number | null> = { 0: 0, 1: 1, 2: 0, 3: null };

/* The branches, drawn in units of one row. The svg is as tall as the rows are
   (--row each), so nodes and rows stay lined up whatever --row is. */
const Lanes = ({ gap, className }: { gap: number; className: string }) => {
  const last = career.length - 1;
  const width = gap * 4;
  const height = career.length;
  const x = (lane: number) => gap * (lane + 0.5);
  const y = (index: number) => index + 0.5;
  const bend = Math.min(gap * 1.6, 0.9);
  const line = gap * 0.09;

  const paths = ([3, 2, 1, 0] as Lane[]).map((lane) => {
    if (lane === 0) return { lane, d: `M${x(0)} ${y(0)}V${y(last)}` };
    const from = LANE_START[lane];
    const start =
      from === null
        ? `M${x(lane)} ${y(career.findIndex((commit) => commit.lane === lane))}`
        : `M${x(0)} ${y(from)}Q${x(lane)} ${y(from)} ${x(lane)} ${y(from) + bend}`;
    return { lane, d: `${start}V${y(last) - bend}Q${x(lane)} ${y(last)} ${x(0)} ${y(last)}` };
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ height: `calc(var(--row) * ${height})` }}
      className={`absolute left-0 top-0 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      {paths.map(({ lane, d }) => (
        <g key={lane} stroke={LANE_COLORS[lane]}>
          <path d={d} strokeWidth={line} opacity="0.6" />
          <path
            d={d}
            pathLength={100}
            className="animate-signal"
            strokeWidth={line * 1.6}
            strokeLinecap="round"
            style={{ animationDuration: "9s", animationDirection: "reverse", animationDelay: `${-lane * 2.1}s` }}
          />
        </g>
      ))}
      {career.map((commit, i) => (
        <circle
          key={commit.hash}
          cx={x(commit.lane)}
          cy={y(i)}
          r={gap * 0.3}
          strokeWidth={line * 1.4}
          stroke={LANE_COLORS[commit.lane]}
          fill={i === 0 ? LANE_COLORS[0] : "hsl(var(--card))"}
        />
      ))}
    </svg>
  );
};

/** The whole career as a git log, spread over the full page width. */
const CareerGraph = () => (
  <TerminalFrame command="git log --graph career">
    <div className="p-4 xl:px-8">
      {/* From xl up the rows share the height the screen has left under the navbar,
          title and CV button (27.5rem), so the whole log is visible at once. */}
      <ol className="relative [--row:6rem] xl:[--row:clamp(1.75rem,calc((100dvh-27.5rem)/15),3.25rem)]">
        <Lanes gap={0.18} className="xl:hidden" />
        <Lanes gap={0.6} className="hidden xl:block" />
        {career.map((commit) => (
          <li
            key={commit.hash}
            className="h-[var(--row)] pl-[5.2rem] xl:pl-[calc(var(--row)*2.4+1rem)] flex flex-col justify-center gap-1 xl:grid xl:grid-cols-[5rem_9.5rem_7rem_minmax(17rem,1fr)_minmax(0,1.3fr)] xl:items-center xl:gap-x-4 rounded-lg transition-colors hover:bg-primary/5"
          >
            <span className="hidden xl:block text-sm text-accent">{commit.hash}</span>
            <span className="order-3 xl:order-none flex items-center gap-2 text-xs xl:text-sm text-muted-foreground tabular-nums whitespace-nowrap">
              {commit.date}
              <span className="xl:hidden rounded-full bg-primary/10 px-2 py-0.5 text-primary">{commit.tag}</span>
            </span>
            <span className="hidden xl:block justify-self-start rounded-full border border-primary/30 bg-primary/10 px-3 py-0.5 text-xs text-primary whitespace-nowrap">
              {commit.tag}
            </span>
            <span className="text-foreground leading-tight xl:truncate">{commit.title}</span>
            <span className="text-sm leading-tight text-muted-foreground xl:truncate">{commit.detail}</span>
          </li>
        ))}
      </ol>
    </div>
  </TerminalFrame>
);

export default CareerGraph;
