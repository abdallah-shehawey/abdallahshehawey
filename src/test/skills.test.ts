import { expect, it } from "vitest";
import { pinGroups, systemPins } from "@/data/pinout";
import { skills } from "@/data/skills";
import { techIcons } from "@/data/tech";

const items = skills.flatMap((card) => card.items);

it("lists every skill of the chip in the cards", () => {
  const words = items.flatMap((item) => [item, ...item.split(" / "), item.split(" ")[0]]);
  const labels = pinGroups.flatMap((group) => group.pins.map(([label]) => label));
  expect(labels.filter((label) => !words.includes(label))).toEqual([]);
});

it("gives every skill an icon, and lists none twice", () => {
  expect(items.filter((item) => !techIcons[item])).toEqual([]);
  expect(new Set(items).size).toBe(items.length);
});

it("puts one label on each of the 72 pins", () => {
  const pins = [
    ...pinGroups.flatMap(({ side, first, pins }) => pins.map((_, k) => `${side}${first + k}`)),
    ...systemPins.map(({ side, index }) => `${side}${index}`),
  ];
  expect([pins.length, new Set(pins).size]).toEqual([72, 72]);
});
