import { useEffect, useRef, type CSSProperties } from "react";
import TechIcon from "@/components/TechIcon";
import { techIcons, toolbox } from "@/data/tech";

/* One CAN bus with the hardware hanging above it and the software below. The bus
   comes in two halves of four: side by side they make one line, and on a small
   screen each half is a short bus of its own. The bits repeat with the width of a
   half, so they run straight on from one half into the other. */
const LOOP = 9;
const HALF = 4;
/** Middle of the burst on a half when the loop starts, in percent (see .bus-bits). */
const BURST = { hardware: 16, software: 66 };

type Side = keyof typeof toolbox;

/** Seconds into the loop at which the burst passes column `i`. */
const passes = (side: Side, i: number) => {
  const column = ((i + 0.5) / HALF) * 100;
  const way = side === "hardware" ? column - BURST.hardware : BURST.software - column;
  return (((way + 100) % 100) / 100) * LOOP;
};

const Logo = ({ name, side }: { name: string; side: Side }) => {
  const icon = techIcons[name];
  if (side === "hardware" || typeof icon !== "string") return <TechIcon icon={icon} className="w-7 h-7" />;
  const mask = `url(/logos/${icon}.svg) center / contain no-repeat`;
  return <span className="w-7 h-7 bg-accent" style={{ mask, WebkitMask: mask }} />;
};

const Row = ({ side, names }: { side: Side; names: readonly string[] }) => {
  const above = side === "hardware";
  return (
    <ul className={`grid grid-cols-4 ${above ? "items-end" : "items-start"}`}>
      {names.map((name, i) => (
        <li
          key={name}
          className={`flex items-center text-center ${above ? "flex-col text-primary" : "flex-col-reverse text-accent"}`}
          style={{ "--pass": `${(passes(side, i) - LOOP).toFixed(2)}s` } as CSSProperties}
        >
          <span className="bus-label px-1 text-xs sm:text-sm text-foreground">{name}</span>
          <span
            className="relative grid place-items-center w-14 h-14 my-3 rounded-xl border bg-card transition-transform duration-200 hover:-translate-y-0.5"
            style={{ borderColor: `hsl(var(--${above ? "primary" : "accent"}) / 0.4)` }}
            aria-hidden="true"
          >
            <span className="bus-lit absolute -inset-px rounded-xl border border-current" />
            <Logo name={name} side={side} />
          </span>
          <span className={`w-0.5 h-6 bg-current opacity-40 ${above ? "-mt-3" : "-mb-3"}`} aria-hidden="true" />
          <span className="w-2.5 h-1.5 bg-current opacity-60" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
};

const Toolbox = () => {
  const section = useRef<HTMLElement>(null);

  /* The bus rests while it is off the screen. */
  useEffect(() => {
    const el = section.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => el.toggleAttribute("data-idle", !entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className="bus py-12 lg:py-14 border-b border-border" aria-label="Technologies I work with">
      <div className="page-container grid lg:grid-cols-2 gap-y-12">
        {[0, 1].map((half) => (
          <div key={half} className="relative">
            <Row side="hardware" names={toolbox.hardware.slice(half * HALF, (half + 1) * HALF)} />
            <div className="relative h-5 border-y-2 border-border" aria-hidden="true">
              <span className="absolute inset-0 overflow-hidden">
                <i className="bus-bits text-primary" />
                <i className="bus-bits bus-bits-back text-accent" />
              </span>
              <b
                className={`absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 px-3 bg-background whitespace-nowrap font-code font-normal text-xs text-muted-foreground ${half ? "lg:hidden" : "lg:left-full"}`}
              >
                CAN bus
              </b>
            </div>
            <Row side="software" names={toolbox.software.slice(half * HALF, (half + 1) * HALF)} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default Toolbox;
