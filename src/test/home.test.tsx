import { existsSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, expect, it, vi } from "vitest";
import Toolbox from "@/components/Toolbox";
import { techIcons, toolbox } from "@/data/tech";

beforeAll(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

const names = [...toolbox.hardware, ...toolbox.software];

it("hangs eight logos above the bus and eight below, none twice", () => {
  expect(toolbox.hardware).toHaveLength(8);
  expect(toolbox.software).toHaveLength(8);
  expect(new Set(names).size).toBe(16);
  names.forEach((name) => expect(existsSync(`public/logos/${techIcons[name]}.svg`), name).toBe(true));
});

it("lights every tile once per loop, as its burst goes past", () => {
  const { container } = render(<Toolbox />);
  names.forEach((name) => expect(screen.getByText(name)).toBeInTheDocument());
  const delays = [...container.querySelectorAll("li")].map((li) => parseFloat(li.style.getPropertyValue("--pass")));
  expect(delays).toHaveLength(16);
  delays.forEach((delay) => {
    expect(delay).toBeGreaterThanOrEqual(-9);
    expect(delay).toBeLessThan(0);
  });
});

it("tells the same graduation project on the home and the projects page", async () => {
  const [{ default: Home }, { default: Projects }] = await Promise.all([import("@/pages/Home"), import("@/pages/Projects")]);
  const cards = [Home, Projects].map((Page) => {
    const { container, unmount } = render(<MemoryRouter><Page /></MemoryRouter>);
    const text = within(container).getByRole("article").textContent;
    unmount();
    return text;
  });
  expect(cards[0]).toContain("V2X Collision Avoidance System");
  expect(cards[0]).toBe(cards[1]);
}, 20000);
