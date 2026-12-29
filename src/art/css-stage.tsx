import { useId, type ReactNode, type SVGProps } from "react";
import { C, along, lerp, type Key, type Span, type TextProps } from "./stage";
import advance from "./poetsen-one.json";

/* The same parts as stage.tsx, written for a picture that has to move by itself: a
   README cannot run scripts, so here every part becomes CSS keyframes and a scene
   comes out as one plain SVG. Nothing on the site imports this file;
   scripts/readme-art.mjs puts it in the place of ./stage when it draws the scenes
   for the GitHub profile, whose pictures are all set in a monospaced font. */

interface Sheet {
  seconds: number;
  still: number;
  /** Keyframes already written, by what they say. */
  names: Map<string, string>;
  css: string[];
}

let sheet: Sheet = { seconds: 1, still: 0, names: new Map(), css: [] };

/** The style sheet of the scene drawn last. */
export const styles = () => ({
  seconds: sheet.seconds,
  css:
    `.s{animation:${sheet.seconds}s infinite step-end}.l{animation:${sheet.seconds}s infinite linear}` +
    `.e{animation:${sheet.seconds}s infinite cubic-bezier(.45,.05,.35,1)}` +
    sheet.css.join(""),
});

const short = (value: number, digits = 2) => +value.toFixed(digits);
const percent = (t: number) => `${short((100 * t) / sheet.seconds, 3)}%`;

/** A class that plays `frames`; `rest` is how it looks when nothing plays. */
const animate = (frames: string, rest: string) => {
  const known = sheet.names.get(frames);
  if (known) return known;
  const name = `k${sheet.names.size.toString(36)}`;
  sheet.names.set(frames, name);
  sheet.css.push(`.${name}{animation-name:${name};${rest}}@keyframes ${name}{${frames}}`);
  return name;
};

/** Values that switch at given seconds, each written once. */
const switching = (steps: [number, string][], write: (value: string) => string) => {
  const times = new Map<string, string[]>();
  let last: string | undefined;
  steps.forEach(([t, value]) => {
    if (value === last || t >= sheet.seconds) return;
    last = value;
    times.set(value, [...(times.get(value) ?? []), percent(t)]);
  });
  const rest = steps.reduce((now, [t, value]) => (t <= sheet.still ? value : now), steps[0][1]);
  if (times.size < 2) return { rest };
  return { rest, name: animate([...times].map(([value, at]) => `${at.join(",")}{${write(value)}}`).join(""), write(rest)) };
};

const tidy = (at: Span[]): Span[] =>
  at
    .map(([from, to]): Span => [Math.max(0, from), Math.min(to, sheet.seconds)])
    .filter(([from, to]) => to > from)
    .sort((a, b) => a[0] - b[0])
    .reduce<Span[]>((spans, [from, to]) => {
      const last = spans[spans.length - 1];
      if (last && from <= last[1] + 1e-6) last[1] = Math.max(last[1], to);
      else spans.push([from, to]);
      return spans;
    }, []);

/** The class of something that is there only during those spans, or null for never. */
const during = (at: Span[]) => {
  const spans = tidy(at);
  if (!spans.length) return null;
  const { name } = switching(
    [[0, "0"], ...spans.flatMap(([from, to]): [number, string][] => [[from, "1"], [to, "0"]])],
    (value) => `opacity:${value}`,
  );
  return name && !(spans.length === 1 && spans[0][0] === 0 && spans[0][1] === sheet.seconds) ? `s ${name}` : undefined;
};

export const Stage = ({ seconds, still, viewBox = "0 0 320 200", children }: { seconds: number; still: number; viewBox?: string; children: ReactNode }) => {
  sheet = { seconds, still, names: new Map(), css: [] };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={viewBox} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
};

type GroupProps = Omit<SVGProps<SVGGElement>, "ref" | "from" | "to" | "at">;

export const On = ({ at, children, ...rest }: { at: Span[]; children: ReactNode } & GroupProps) => {
  const name = during(at);
  return name === null ? null : <g {...rest} className={name}>{children}</g>;
};

export const Tint = ({ at, children, ...rest }: { at: [number, string][]; children: ReactNode } & GroupProps) => {
  const steps: [number, string][] = at[0]?.[0] === 0 ? at : [[0, C.line], ...at];
  const { rest: color, name } = switching(steps, (value) => `color:${value}`);
  return name ? <g {...rest} className={`s ${name}`}>{children}</g> : <g {...rest} color={color}>{children}</g>;
};

/** How wide a character of a monospaced font is, in em. */
const MONO = 0.6;

const Text = ({ children, className, x, y, c = C.ink, size = 11, anchor, label, rtl, mono }: TextProps & { children: string }) => {
  /* A label is in the site's own font there. Here it is monospaced and bold, a little
     smaller where it would need more room than the site gives it. */
  const room = [...children].reduce((sum, letter) => sum + ((advance as Record<string, number>)[letter] ?? 0.6), 0);
  const ratio = Math.min(1, Math.max(0.92, room / (MONO * [...children].length)));
  const fits = label && !rtl ? (mono ?? short(size * ratio)) : size;
  return (
    <text
      x={short(x)}
      y={short(y)}
      fill={c}
      fontSize={fits}
      textAnchor={anchor ?? (rtl ? "end" : undefined)}
      /* Holds the width, so that another font cannot push the text out of its place. */
      textLength={rtl ? undefined : short([...children].length * MONO * fits)}
      className={[rtl ? "a" : label && "n", className].filter(Boolean).join(" ") || undefined}
      xmlSpace={/^ | {2}| $/.test(children) ? "preserve" : undefined}
    >
      {rtl ? `\u2067${children}\u2069` : children}
    </text>
  );
};

export const T = ({ children, ...text }: TextProps & { children: string | number }) => <Text {...text}>{`${children}`}</Text>;

/** One text for each thing it says, there while it says it. */
const Live = ({ steps, ...text }: TextProps & { steps: [number, string][] }) => {
  const spans = new Map<string, Span[]>();
  steps.forEach(([from, value], i) => {
    if (value) spans.set(value, [...(spans.get(value) ?? []), [from, steps[i + 1]?.[0] ?? sheet.seconds]]);
  });
  return (
    <>
      {[...spans].map(([value, at]) => {
        const name = during(at);
        return name === null ? null : <Text key={value} {...text} className={name}>{value}</Text>;
      })}
    </>
  );
};

export const Say = ({ at, ...text }: TextProps & { at: [number, string][] }) => <Live {...text} steps={at} />;

export const Read = ({ of, from, to, every, ...text }: TextProps & { of: (t: number) => string; from: number; to: number; every: number }) => {
  /* Each reading is a text of its own here, so take fewer of them. */
  const step = Math.max(every, 0.2);
  const times = Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
  return <Live {...text} steps={[...(from > 0 ? [0] : []), ...times].map((t) => [t, of(Math.min(Math.max(t, from), to))])} />;
};

/** The whole line behind a window that opens one letter at a time. */
export const Type = ({ text, from, to = Infinity, cps = 18, ...rest }: TextProps & { text: string; from: number; to?: number; cps?: number }) => {
  const id = `t${useId().replace(/\W/g, "")}`;
  const size = rest.size ?? 11;
  const width = text.length * MONO * size;
  const letters = text.length;
  const typed = from + (letters - 1) / cps;
  const at = (n: number) => `transform:translate(${short(-width + (n * width) / letters)}px)`;
  const shown = Math.min(letters, Math.max(0, Math.floor((sheet.still - from) * cps + 1.001)));
  const name = animate(
    `0%{${at(0)}}${percent(from)}{${at(1)};animation-timing-function:steps(${Math.max(1, letters - 1)},end)}${percent(typed)}{${at(letters)}}`,
    at(shown),
  );
  return (
    <>
      <clipPath id={id}>
        <rect x={rest.x} y={short(rest.y - size)} width={short(width)} height={short(size * 1.5)} className={`s ${name}`} />
      </clipPath>
      <On at={[[from, to]]}>
        <g clipPath={`url(#${id})`}>
          <T {...rest}>{text}</T>
        </g>
      </On>
    </>
  );
};

export const Move = ({ keys, linear = false, children, ...rest }: { keys: Key[]; linear?: boolean; children: ReactNode } & GroupProps) => {
  type State = Required<Key[1]>;
  const uses = (...names: (keyof State)[]) => keys.some(([, to]) => names.some((name) => to[name] !== undefined));
  const [shifts, turns, sizes, fades] = [uses("x", "y"), uses("r"), uses("s", "sx", "sy"), uses("o")];
  const write = (k: State) =>
    [
      (shifts || turns || sizes) &&
        `transform:${[
          shifts && `translate(${short(k.x, 1)}px,${short(k.y, 1)}px)`,
          turns && `rotate(${short(k.r)}deg)`,
          sizes && `scale(${short(k.s * k.sx, 3)},${short(k.s * k.sy, 3)})`,
        ].filter(Boolean).join(" ")}`,
      fades && `opacity:${short(k.o)}`,
    ].filter(Boolean).join(";");

  let state: State = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1 };
  const steps = keys.map(([time, to]): [number, State] => [time, (state = { ...state, ...to })]);
  const full: [number, State][] = [[0, steps[0][1]], ...steps, [sheet.seconds, steps[steps.length - 1][1]]];

  const bend = (p: number) => (linear ? p : p * p * (3 - 2 * p));
  const next = Math.max(1, full.findIndex(([time]) => time > sheet.still));
  const [[t0, a], [t1, b]] = [full[next - 1], full[next]];
  const p = t1 > t0 ? bend((sheet.still - t0) / (t1 - t0)) : 0;
  const rest0 = Object.fromEntries((Object.keys(a) as (keyof State)[]).map((name) => [name, a[name] + (b[name] - a[name]) * p])) as State;

  /* Keyframes at the same instant would merge, so a jump gets a sliver of time. A
     stretch that stays put needs only its two ends. */
  let last = -1;
  const frames = new Map<string, string[]>();
  full
    .map(([time, k]): [number, string] => [time, write(k)])
    .filter(([time, css], i, all) => !(all[i - 1]?.[1] === css && all[i + 1]?.[1] === css) && time <= sheet.seconds)
    .forEach(([time, css]) => {
      last = Math.max((100 * time) / sheet.seconds, last < 0 ? 0 : last + 0.002);
      frames.set(css, [...(frames.get(css) ?? []), `${short(Math.min(last, 100), 3)}%`]);
    });
  if (frames.size === 1) return <g {...rest} style={Object.fromEntries(write(full[0][1]).split(";").map((rule) => rule.split(":")))}>{children}</g>;
  return <g {...rest} className={`${linear ? "l" : "e"} ${animate([...frames].map(([css, at]) => `${at.join(",")}{${css}}`).join(""), write(rest0))}`}>{children}</g>;
};

export const Packet = ({ path, at, c = C.teal, children }: { path: [number, number][]; at: Span[]; c?: string; children?: ReactNode }) => (
  <Move keys={at.flatMap(([from, to]) => along(path, from, to))} linear>
    {children ?? <circle r="3" fill={c} />}
  </Move>
);

export { C, along, lerp };
export type { Key, Span };
