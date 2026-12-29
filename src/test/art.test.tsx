import { act, render } from "@testing-library/react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { projects } from "@/data/projects";
import { Frame, Move, On, Read, Say, Stage, Type, along, lerp } from "@/art/stage";

const scenes = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ default: ComponentType; seconds: number }>("../art/scenes/*.tsx", { eager: true }),
  ).map(([path, scene]) => [path.replace(/^.*\/|\.tsx$/g, ""), scene]),
);
/* On the home page rather than on a card. */
const HOME = "v2x-live";

const draw = (name: string, time: number) => {
  const { default: Scene } = scenes[name];
  return renderToStaticMarkup(
    <Frame time={time}>
      <Scene />
    </Frame>,
  );
};

describe("project drawings", () => {
  it("gives every project its own drawing, and leaves none over", () => {
    const used = projects.map((project) => project.art);
    expect(new Set(used).size).toBe(projects.length);
    expect([...used, HOME].sort()).toEqual(Object.keys(scenes).sort());
  });

  it.each(Object.keys(scenes))("%s draws at every moment of its loop", (name) => {
    const frames = Array.from({ length: 24 }, (_, i) => draw(name, (i / 24) * scenes[name].seconds));
    frames.forEach((frame) => expect(frame).not.toMatch(/NaN|undefined|Infinity/));
    expect(new Set(frames).size).toBeGreaterThan(8);
  });

  it("keeps clip and gradient ids apart, since many drawings share one page", () => {
    const ids = Object.keys(scenes).flatMap((name) => [...draw(name, 1).matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("the stage", () => {
  const visible = new Map<Element, (entries: { target: Element; isIntersecting: boolean }[]) => void>();
  const show = (isIntersecting: boolean) =>
    act(() => visible.forEach((notify, target) => notify([{ target, isIntersecting }])));
  const animations: { play: () => void; pause: () => void; cancel: () => void; currentTime: number }[] = [];
  const keyframes: Keyframe[][] = [];

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private notify: (entries: { target: Element; isIntersecting: boolean }[]) => void) {}
        observe(el: Element) {
          visible.set(el, this.notify);
        }
        unobserve(el: Element) {
          visible.delete(el);
        }
        disconnect() {}
      },
    );
    Element.prototype.animate = vi.fn((frames: Keyframe[]) => {
      keyframes.push(frames);
      const animation = { play: vi.fn(), pause: vi.fn(), cancel: vi.fn(), currentTime: 0 };
      animations.push(animation);
      return animation as unknown as Animation;
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    delete (Element.prototype as { animate?: unknown }).animate;
    visible.clear();
    animations.length = 0;
    keyframes.length = 0;
  });

  const scene = (
    <Stage seconds={4} still={2}>
      <Say x={0} y={0} at={[[0, "one"], [1, "two"], [3, "three"]]} />
      <On at={[[1, 2]]} data-testid="light">
        <circle r="1" />
      </On>
      <Move keys={[[0, { x: 0 }], [2, { x: 10 }]]}>
        <circle r="1" />
      </Move>
    </Stage>
  );

  it("waits until it is on screen, stops when it leaves and picks up where it was", () => {
    const { container, getByTestId } = render(scene);
    const text = () => container.querySelector("text")?.textContent;
    act(() => void vi.advanceTimersByTime(3500));
    expect(text()).toBe("one");

    show(true);
    act(() => void vi.advanceTimersByTime(1500));
    expect(text()).toBe("two");
    expect(getByTestId("light").style.opacity).toBe("1");
    expect(animations[0].play).toHaveBeenCalledTimes(1);

    show(false);
    act(() => void vi.advanceTimersByTime(9000));
    expect(text()).toBe("two");
    expect(vi.getTimerCount()).toBe(0);

    show(true);
    expect(animations[0].currentTime).toBeCloseTo(1500, -2);
    act(() => void vi.advanceTimersByTime(1600));
    expect(text()).toBe("three");
    act(() => void vi.advanceTimersByTime(1000));
    expect(text()).toBe("one");
  });

  it("plays a move only while it goes somewhere", () => {
    render(scene);
    show(true);
    act(() => void vi.advanceTimersByTime(1900));
    const paused = vi.mocked(animations[0].pause).mock.calls.length;
    act(() => void vi.advanceTimersByTime(200));
    expect(animations[0].pause).toHaveBeenCalledTimes(paused + 1);
    act(() => void vi.advanceTimersByTime(1500));
    expect(animations[0].play).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(500));
    expect(animations[0].play).toHaveBeenCalledTimes(2);
  });

  /* Browsers refuse the whole animation when a keyframe goes back in time. */
  it.each(Object.keys(scenes))("%s keeps its keyframes in order", (name) => {
    const { default: Scene } = scenes[name];
    render(<Scene />);
    show(true);
    expect(keyframes.length).toBeGreaterThan(0);
    keyframes.forEach((frames) => {
      const offsets = frames.map(({ offset }) => offset as number);
      expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
      expect(Math.min(...offsets)).toBe(0);
      expect(Math.max(...offsets)).toBe(1);
    });
  });

  it("leaves nothing running when its card goes away", () => {
    const { unmount } = render(scene);
    show(true);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    expect(animations[0].cancel).toHaveBeenCalled();
  });

  it("stands still on its chosen second when motion is reduced", () => {
    vi.stubGlobal("matchMedia", (media: string) => ({
      matches: media.includes("reduce"),
      media,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const { container, getByTestId } = render(scene);
    show(true);
    act(() => void vi.advanceTimersByTime(3500));
    expect(container.querySelector("text")?.textContent).toBe("two");
    expect(getByTestId("light").getAttribute("opacity")).toBe("0");
    expect(animations).toHaveLength(0);
  });
});

describe("timeline helpers", () => {
  const at = (time: number, part: JSX.Element) =>
    renderToStaticMarkup(
      <Frame time={time}>
        <Stage seconds={10} still={0}>
          {part}
        </Stage>
      </Frame>,
    );

  it("reads a straight-line graph", () => {
    expect(lerp([[0, 0], [2, 10]], 1)).toBe(5);
    expect(lerp([[1, 3], [2, 10]], 0)).toBe(3);
    expect(lerp([[1, 3], [2, 10]], 9)).toBe(10);
  });

  it("travels a path at an even speed and is hidden before and after", () => {
    const keys = along([[0, 0], [30, 0], [30, 10]], 1, 5);
    expect(keys[2]).toEqual([4, { x: 30, y: 0, o: 1 }]);
    expect(keys[0][1].o).toBe(0);
    expect(keys[keys.length - 1][1].o).toBe(0);
  });

  it("types, counts and moves to the right place at a given second", () => {
    const type = <Type x={0} y={0} text="hello" from={1} to={8} cps={2} />;
    expect(at(0.5, type)).toMatch(/<text[^>]*><\/text>/);
    expect(at(2, type)).toContain(">hel<");
    expect(at(9, type)).toMatch(/<text[^>]*><\/text>/);
    expect(at(2, <Read x={0} y={0} from={1} to={3} every={0.5} of={(t) => `${t}`} />)).toContain(">2<");
    expect(at(1, <Move linear keys={[[0, { x: 0 }], [2, { x: 10, o: 0 }]]}>{null}</Move>)).toContain("translate(5 0)");
  });
});

it("puts a drawing on every card of the projects page, the graduation project's included", async () => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private notify: (entries: { target: Element; isIntersecting: boolean }[]) => void) {}
      observe(target: Element) {
        queueMicrotask(() => this.notify([{ target, isIntersecting: true }]));
      }
      unobserve() {}
      disconnect() {}
    },
  );
  const { default: Projects } = await import("@/pages/Projects");
  const { container, findAllByText } = render(
    <MemoryRouter>
      <Projects />
    </MemoryRouter>,
  );
  await findAllByText("no vendor HAL", undefined, { timeout: 8000 });
  await vi.waitFor(() => expect(container.querySelectorAll("svg.art-stage")).toHaveLength(projects.length + 1), { timeout: 8000 });
  vi.unstubAllGlobals();
}, 20000);
