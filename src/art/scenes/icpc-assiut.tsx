import { Head } from "../parts";
import { C, Move, On, Say, Stage, T, Tint, type Key } from "../stage";

/* Sheet_3/H.cpp run for real on six numbers: for every i and j, swap when
   arr[i] < arr[j]. Every comparison and swap below comes out of that loop. Under
   it, one square per solution in the repo: 26 + 26 + 26 + 9. */
export const seconds = 16;

const input = [5, 2, 6, 1, 4, 3];
const START = 0.8;
const STEP = 0.32;

const trace = (() => {
  const arr = input.map((value, id) => ({ value, id }));
  const steps: { i: number; j: number; swap: boolean; order: number[] }[] = [];
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length; j++) {
      const swap = arr[i].value < arr[j].value;
      if (swap) [arr[i], arr[j]] = [arr[j], arr[i]];
      steps.push({ i, j, swap, order: arr.map(({ id }) => id) });
    }
  }
  return steps;
})();
const at = (n: number) => START + n * STEP;
const DONE = at(trace.length);
const barX = (slot: number) => 24 + slot * 27;

const moves = (id: number): Key[] => {
  let slot = id;
  return [
    ...trace.flatMap(({ order }, n): Key[] => {
      const next = order.indexOf(id);
      if (next === slot) return [];
      const keys: Key[] = [[at(n) + 0.06, { x: barX(slot) }], [at(n) + 0.28, { x: barX(next) }]];
      slot = next;
      return keys;
    }),
    [seconds - 0.5, { x: barX(slot) }],
    [seconds, { x: barX(id) }],
  ];
};

const sheets = [
  { name: "Sheet 1", count: 26 },
  { name: "Sheet 2", count: 26 },
  { name: "Sheet 3", count: 26 },
  { name: "Contest", count: 9 },
];

const Scene = () => (
  <Stage seconds={seconds} still={7.5}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.go} at={[[0, "running"], [DONE, "Accepted"], [seconds - 0.5, "running"]]} />}>
      Sheet_3/H.cpp
    </Head>

    <g transform="translate(0 112)">
      <path d="M16 0H186" stroke={C.dim} />
      {input.map((value, id) => (
        <Move key={id} keys={[[0, { x: barX(id) }], ...moves(id)]}>
          <Tint at={[[0, C.teal], [DONE + id * 0.05, C.go], [seconds - 0.5, C.teal]]}>
            <rect x="0" y={-value * 11 - 4} width="20" height={value * 11 + 4} rx="3" fill="currentColor" fillOpacity="0.45" stroke="currentColor" />
          </Tint>
          <T x={10} y={-value * 11 + 8} anchor="middle" size={11.5}>{value}</T>
        </Move>
      ))}
      <Move keys={[0, 1, 2, 3, 4, 5].flatMap((i): Key[] => [[at(i * 6), { x: barX(i) }], [at(i * 6 + 6) - 0.1, { x: barX(i) }]])}>
        <T x={10} y={14} anchor="middle" size={11.5} c={C.warn}>i</T>
      </Move>
      <Move linear keys={trace.flatMap(({ j }, n): Key[] => [[at(n), { x: barX(j) }], [at(n) + STEP - 0.05, { x: barX(j) }]])}>
        <T x={10} y={26} anchor="middle" size={11.5} c="#a78bfa">j</T>
      </Move>
    </g>

    {/* the loop */}
    <T x={200} y={42} size={10.5} c={C.dim}>for i in 0..5</T>
    <T x={200} y={57} size={10.5} c={C.dim}>  for j in 0..5</T>
    <T x={200} y={76} size={11}>arr[i] &lt; arr[j]</T>
    <Say
      x={200}
      y={93}
      size={12}
      c={C.warn}
      at={[[0, ""], ...trace.map(({ i, j, swap }, n): [number, string] => {
        const before = n ? trace[n - 1].order : input.map((_, id) => id);
        return [at(n), `${input[before[i]]} < ${input[before[j]]}${swap ? "  swap" : ""}`];
      }), [DONE, "1 2 3 4 5 6"], [seconds - 0.4, ""]]}
    />
    {trace.map(({ swap }, n) =>
      swap ? (
        <On key={n} at={[[at(n), at(n) + 0.26]]}>
          <rect x="196" y="81" width="112" height="17" rx="4" stroke={C.warn} opacity="0.8" />
        </On>
      ) : null,
    )}

    {/* the whole sheet */}
    {sheets.map(({ name, count }, row) => {
      const first = sheets.slice(0, row).reduce((sum, sheet) => sum + sheet.count, 0);
      return (
        <g key={name}>
          <T x={12} y={154 + row * 12} size={9.8} c={C.dim}>{name}</T>
          {Array.from({ length: count }, (_, i) => (
            <Tint key={i} at={[[0, C.line], [START + ((first + i) / 87) * (DONE - START), C.go], [seconds - 0.4, C.line]]}>
              <rect x={62 + i * 9.5} y={146.5 + row * 12} width="7.5" height="8.5" rx="1.5" fill="currentColor" />
            </Tint>
          ))}
        </g>
      );
    })}
    <T x={308} y={191} anchor="end" size={11.5} c={C.go}>87 solutions</T>
  </Stage>
);

export default Scene;
