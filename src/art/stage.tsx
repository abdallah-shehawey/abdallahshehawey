import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type SVGProps,
} from "react";

/* The small engine behind the project drawings. A scene is one looping SVG
   timeline, written with the parts below:

     <On at={[[1, 3]]}>       there between those seconds
     <Say at={[[0, "a"]]}>    text that changes at given seconds
     <Type from={1}>          text typed one letter at a time
     <Read of={fn}>           text worked out from the time
     <Tint at={[[0, C.go]]}>  a colour that changes at given seconds
     <Move keys={…}>          the only thing that moves: place, turn, size, fade

   Moves are browser animations of transform and opacity, playing only during the
   seconds in which they go somewhere. Everything else switches on one timer per
   scene that sleeps until the next change, so a still moment costs nothing. A
   scene runs only while it is on screen and the tab is showing, and with reduced
   motion it stays on its `still` second.

   <Frame time={t}> draws any scene as it looks at second t, with no timer. */

export const C = {
  ink: "hsl(var(--foreground))",
  dim: "hsl(var(--muted-foreground))",
  line: "hsl(var(--border))",
  teal: "hsl(var(--primary))",
  go: "hsl(var(--accent))",
  warn: "#f5a524",
  stop: "#f4596b",
  bg: "hsl(var(--background))",
  panel: "hsl(var(--card))",
  board: "hsl(var(--secondary))",
} as const;

type Span = [from: number, to: number];
type Key = [at: number, to: { x?: number; y?: number; r?: number; s?: number; sx?: number; sy?: number; o?: number }];

interface Track {
  /** Seconds at which this part changes. */
  marks?: number[];
  apply?: (t: number) => void;
  /** Browser keyframes, the element they run on, and when they go somewhere. */
  frames?: Keyframe[];
  el?: () => Element | null;
  moving?: Span[];
}

interface StageValue {
  /** The second being drawn: the frozen one, or 0 before a live scene starts. */
  t: number;
  seconds: number;
  add: (track: Track) => () => void;
}

const StageContext = createContext<StageValue | null>(null);
const FrameContext = createContext<number | null>(null);

export const Frame = ({ time, children }: { time: number; children: ReactNode }) => (
  <FrameContext.Provider value={time}>{children}</FrameContext.Provider>
);

const useStage = () => {
  const stage = useContext(StageContext);
  if (!stage) throw new Error("This part belongs inside a <Stage>");
  return stage;
};

/** Registers a part with its stage for as long as it is mounted. */
const useTrack = (track: Track) => {
  const { add } = useStage();
  const latest = useRef(track);
  latest.current = track;
  useEffect(() => add(latest.current), [add]);
};

/* One observer watches every scene on the page. */
const watchers = new Map<Element, (visible: boolean) => void>();
let observer: IntersectionObserver | undefined;

const watch = (el: Element, onChange: (visible: boolean) => void) => {
  if (typeof IntersectionObserver === "undefined") return () => {};
  observer ??= new IntersectionObserver(
    (entries) => entries.forEach((entry) => watchers.get(entry.target)?.(entry.isIntersecting)),
    { threshold: 0.15 },
  );
  watchers.set(el, onChange);
  observer.observe(el);
  return () => {
    watchers.delete(el);
    observer?.unobserve(el);
  };
};

const within = (spans: Span[], t: number) => spans.some(([from, to]) => t >= from && t < to);

/** Runs a scene's parts on one shared clock. Returns the way to stop it. */
const play = (svg: Element, tracks: Set<Track>, seconds: number) => {
  const length = seconds * 1000;
  const parts = [...tracks];
  const moves = parts.flatMap((part) => {
    const el = part.el?.();
    if (!part.frames || !el?.animate) return [];
    const animation = el.animate(part.frames, { duration: length, iterations: Infinity });
    animation.pause();
    return [{ animation, spans: part.moving ?? [], playing: false }];
  });
  const switches = parts.filter((part) => part.apply);
  const marks = [...new Set(parts.flatMap((part) => part.marks ?? part.moving?.flat() ?? []))]
    .filter((mark) => mark > 0 && mark < seconds)
    .sort((a, b) => a - b);

  let played = 0;
  let startedAt = 0;
  let timer = 0;
  let running = false;
  let onScreen = false;

  const halt = (move: (typeof moves)[number], at: number) => {
    move.animation.pause();
    move.animation.currentTime = at;
    move.playing = false;
  };

  const step = () => {
    const elapsed = played + performance.now() - startedAt;
    const t = (elapsed % length) / 1000;
    switches.forEach((part) => part.apply?.(t));
    moves.forEach((move) => {
      const shouldPlay = within(move.spans, t);
      if (shouldPlay === move.playing) return;
      if (!shouldPlay) return halt(move, elapsed);
      move.animation.currentTime = elapsed;
      move.animation.play();
      move.playing = true;
    });
    const next = marks.find((mark) => mark > t + 0.001) ?? seconds;
    timer = window.setTimeout(step, (next - t) * 1000 + 1);
  };

  const update = () => {
    const shouldRun = onScreen && !document.hidden;
    if (shouldRun === running) return;
    running = shouldRun;
    if (running) {
      startedAt = performance.now();
      step();
    } else {
      played += performance.now() - startedAt;
      window.clearTimeout(timer);
      moves.forEach((move) => move.playing && halt(move, played));
    }
  };

  const unwatch = watch(svg, (visible) => {
    onScreen = visible;
    update();
  });
  document.addEventListener("visibilitychange", update);

  return () => {
    unwatch();
    document.removeEventListener("visibilitychange", update);
    window.clearTimeout(timer);
    moves.forEach((move) => move.animation.cancel());
  };
};

const reducedMotion = "(prefers-reduced-motion: reduce)";

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && !!window.matchMedia?.(reducedMotion).matches,
  );
  useEffect(() => {
    const query = window.matchMedia?.(reducedMotion);
    const update = () => setReduced(!!query?.matches);
    query?.addEventListener("change", update);
    return () => query?.removeEventListener("change", update);
  }, []);
  return reduced;
};

interface StageProps {
  /** Length of one loop. */
  seconds: number;
  /** The second that says the most when nothing moves. */
  still: number;
  viewBox?: string;
  children: ReactNode;
}

export const Stage = ({ seconds, still, viewBox = "0 0 320 200", children }: StageProps) => {
  const svg = useRef<SVGSVGElement>(null);
  const tracks = useRef(new Set<Track>()).current;
  const frame = useContext(FrameContext);
  const reduced = useReducedMotion();
  const frozen = frame !== null ? frame % seconds : reduced ? still : null;

  const value = useMemo<StageValue>(
    () => ({
      t: frozen ?? 0,
      seconds,
      add: (track) => {
        tracks.add(track);
        return () => tracks.delete(track);
      },
    }),
    [frozen, seconds, tracks],
  );

  /* Runs after every part has registered: children's effects come first. */
  useEffect(() => {
    if (frozen === null && svg.current) return play(svg.current, tracks, seconds);
    tracks.forEach((track) => track.apply?.(frozen ?? 0));
  }, [frozen, seconds, tracks]);

  return (
    <svg
      ref={svg}
      viewBox={viewBox}
      className="art-stage"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <StageContext.Provider value={value}>{children}</StageContext.Provider>
    </svg>
  );
};

/** The last value set at or before t. */
const valueAt = <T,>(steps: readonly (readonly [number, T])[], t: number, fallback: T) =>
  steps.reduce((value, [from, next]) => (from <= t ? next : value), fallback);

type GroupProps = Omit<SVGProps<SVGGElement>, "ref" | "from" | "to" | "at">;

export const On = ({ at, children, ...rest }: { at: Span[]; children: ReactNode } & GroupProps) => {
  const { t } = useStage();
  const ref = useRef<SVGGElement>(null);
  useTrack({
    marks: at.flat(),
    apply: (now) => {
      const opacity = within(at, now) ? "1" : "0";
      if (ref.current && ref.current.style.opacity !== opacity) ref.current.style.opacity = opacity;
    },
  });
  return (
    <g ref={ref} className="art-on" opacity={within(at, t) ? 1 : 0} {...rest}>
      {children}
    </g>
  );
};

/** Sets currentColor for what it holds. */
export const Tint = ({ at, children, ...rest }: { at: [number, string][]; children: ReactNode } & GroupProps) => {
  const { t } = useStage();
  const ref = useRef<SVGGElement>(null);
  const colorAt = (now: number) => valueAt<string>(at, now, C.line);
  useTrack({
    marks: at.map(([from]) => from),
    apply: (now) => {
      const color = colorAt(now);
      if (ref.current && ref.current.dataset.tint !== color) {
        ref.current.dataset.tint = color;
        ref.current.style.color = color;
      }
    },
  });
  return (
    <g ref={ref} className="art-tint" color={colorAt(t)} {...rest}>
      {children}
    </g>
  );
};

export interface TextProps {
  x: number;
  y: number;
  /** Text colour. */
  c?: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
  /** The site's own typeface, for names. Code and values stay monospace. */
  label?: boolean;
  /** Arabic, reading right to left and ending at x unless anchored elsewhere. */
  rtl?: boolean;
  /** Size of a label where it is set in a monospaced font, as on GitHub (css-stage). */
  mono?: number;
  className?: string;
}

const textProps = ({ x, y, c = C.ink, size = 11, anchor, label, rtl }: TextProps) => ({
  x,
  y,
  fill: c,
  fontSize: size,
  textAnchor: anchor ?? (rtl ? "end" : undefined),
  className: label ? "art-label" : "art-code",
  xmlSpace: "preserve",
});

/* A right-to-left isolate keeps mixed Arabic and English in order without the
   direction attribute, which would also turn text-anchor around. */
const written = (text: string | number, rtl?: boolean) => (rtl && text !== "" ? `\u2067${text}\u2069` : `${text}`);

export const T = ({ children, ...text }: TextProps & { children: string | number }) => (
  <text {...textProps(text)}>{written(children, text.rtl)}</text>
);

/** Text that is a function of the time, re-read at `marks`. */
const Live = ({ read, marks, ...text }: TextProps & { read: (t: number) => string; marks: number[] }) => {
  const { t } = useStage();
  const ref = useRef<SVGTextElement>(null);
  const drawn = useRef<string>();
  useTrack({
    marks,
    apply: (now) => {
      const next = written(read(now), text.rtl);
      if (ref.current && drawn.current !== next) ref.current.textContent = drawn.current = next;
    },
  });
  return (
    <text ref={ref} {...textProps(text)}>
      {written(read(t), text.rtl)}
    </text>
  );
};

export const Say = ({ at, ...text }: TextProps & { at: [number, string][] }) => (
  <Live {...text} read={(t) => valueAt(at, t, "")} marks={at.map(([from]) => from)} />
);

/** Types `text` from second `from`, and clears it at `to`. */
export const Type = ({
  text,
  from,
  to = Infinity,
  cps = 18,
  ...rest
}: TextProps & { text: string; from: number; to?: number; cps?: number }) => (
  <Live
    {...rest}
    read={(t) => (t < from || t >= to ? "" : text.slice(0, Math.floor((t - from) * cps + 1.001)))}
    marks={[...Array.from(text, (_, i) => from + i / cps), to]}
  />
);

/** Shows `of(t)`, re-read every `every` seconds between `from` and `to`. */
export const Read = ({
  of,
  from,
  to,
  every,
  ...text
}: TextProps & { of: (t: number) => string; from: number; to: number; every: number }) => (
  <Live
    {...text}
    read={(t) => of(Math.min(Math.max(t, from), to))}
    marks={Array.from({ length: Math.round((to - from) / every) + 1 }, (_, i) => from + i * every).concat(0)}
  />
);

const EASE = "cubic-bezier(.45,.05,.35,1)";
const ease = (p: number) => p * p * (3 - 2 * p);

/** Moves what it holds. Each key names only what changes; the rest carries on.
    Two keys at the same second make a jump. */
export const Move = ({
  keys,
  linear = false,
  children,
  ...rest
}: { keys: Key[]; linear?: boolean; children: ReactNode } & GroupProps) => {
  const { t, seconds } = useStage();
  const ref = useRef<SVGGElement>(null);

  const { frames, moving, at } = useMemo(() => {
    const uses = (...names: (keyof Key[1])[]) => keys.some(([, to]) => names.some((name) => to[name] !== undefined));
    const moves = uses("x", "y", "r", "s", "sx", "sy");
    const fades = uses("o");
    let state = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1 };
    const steps = keys.map(([time, to]) => [time, (state = { ...state, ...to })] as const);
    const first = steps[0];
    const last = steps[steps.length - 1];
    const full = [[0, first[1]] as const, ...steps, [seconds, last[1]] as const];
    /* The same list of steps in every key, so that browsers can blend them. */
    const css = (k: typeof state) => `translate(${k.x}px,${k.y}px) rotate(${k.r}deg) scale(${k.s * k.sx},${k.s * k.sy})`;
    const frames: Keyframe[] = full.map(([time, k]) => ({
      offset: Math.min(1, Math.max(0, time / seconds)),
      easing: linear ? "linear" : EASE,
      ...(moves ? { transform: css(k) } : {}),
      ...(fades ? { opacity: k.o } : {}),
    }));
    const same = (a: typeof state, b: typeof state) => (Object.keys(a) as (keyof typeof state)[]).every((name) => a[name] === b[name]);
    const moving = full.slice(1).flatMap(([to, k], i): Span[] => {
      const [from, before] = full[i];
      /* A jump lasts no time at all, so give it long enough to be seen to. */
      return same(before, k) ? [] : [[from, Math.max(to, from + 0.03)]];
    });
    const at = (now: number) => {
      const next = full.findIndex(([time]) => time > now);
      const [t1, b] = next < 0 ? full[full.length - 1] : full[next];
      const [t0, a] = next < 0 ? full[full.length - 1] : full[Math.max(0, next - 1)];
      const raw = t1 > t0 ? (now - t0) / (t1 - t0) : 0;
      const p = linear ? raw : ease(raw);
      const mix = (name: keyof typeof state) => +(a[name] + (b[name] - a[name]) * p).toFixed(3);
      return {
        transform: moves
          ? `translate(${mix("x")} ${mix("y")}) rotate(${mix("r")}) scale(${mix("s") * mix("sx")} ${mix("s") * mix("sy")})`
          : undefined,
        opacity: fades ? mix("o") : undefined,
      };
    };
    return { frames, moving, at };
  }, [keys, linear, seconds]);

  useTrack({ frames, moving, el: () => ref.current });
  return (
    <g ref={ref} {...at(t)} {...rest}>
      {children}
    </g>
  );
};

/** The value of a straight-line graph through `points` at second t. */
export const lerp = (points: [number, number][], t: number) => {
  const next = points.findIndex(([time]) => time > t);
  if (next < 0) return points[points.length - 1][1];
  if (next === 0) return points[0][1];
  const [t0, a] = points[next - 1];
  const [t1, b] = points[next];
  return a + ((b - a) * (t - t0)) / (t1 - t0);
};

/** Keys that carry something along a line of points between two seconds, at an
    even speed, there only while it travels. */
export const along = (points: [number, number][], from: number, to: number): Key[] => {
  const lengths = points.map((point, i) => (i ? Math.hypot(point[0] - points[i - 1][0], point[1] - points[i - 1][1]) : 0));
  const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
  let gone = 0;
  const [x0, y0] = points[0];
  const [x1, y1] = points[points.length - 1];
  return [
    [from, { x: x0, y: y0, o: 0 }],
    ...points.map(([x, y], i): Key => {
      gone += lengths[i];
      return [from + ((to - from) * gone) / total, { x, y, o: 1 }];
    }),
    [to, { x: x1, y: y1, o: 0 }],
  ];
};

/** A dot, or what it holds, that makes the same trip at each of `at`. */
export const Packet = ({
  path,
  at,
  c = C.teal,
  children,
}: {
  path: [number, number][];
  at: Span[];
  c?: string;
  children?: ReactNode;
}) => {
  const keys = useMemo(() => at.flatMap(([from, to]) => along(path, from, to)), [path, at]);
  return (
    <Move keys={keys} linear>
      {children ?? <circle r="3" fill={c} />}
    </Move>
  );
};

export type { Key, Span };
