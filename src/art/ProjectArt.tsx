import { lazy, memo, Suspense, useEffect, useRef, useState, type ComponentType } from "react";

/* One file per drawing, each its own chunk. A card asks for its drawing only when
   it is about to scroll into view, so the page opens without any of them. */
const files = import.meta.glob<{ default: ComponentType }>("./scenes/*.tsx");

const Nothing = () => null;

const scenes: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(files).map(([path, load]) => [
    path.replace(/^.*\/|\.tsx$/g, ""),
    // The drawing is an extra: if it cannot be fetched, the card stands without it.
    lazy(() => load().catch(() => ({ default: Nothing }))),
  ]),
);

export const sceneNames = Object.keys(scenes);

interface ProjectArtProps {
  name: string;
  className?: string;
  /** What the drawing shows. Leave it out when the text beside it says it all. */
  label?: string;
}

const ProjectArt = ({ name, className = "", label }: ProjectArtProps) => {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(typeof IntersectionObserver === "undefined");

  useEffect(() => {
    if (near || !frame.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNear(true),
      { rootMargin: "400px 0px" },
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [near]);

  const Scene = scenes[name];
  return (
    <div
      ref={frame}
      className={`overflow-hidden bg-background ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {near && Scene && (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      )}
    </div>
  );
};

export default memo(ProjectArt);
