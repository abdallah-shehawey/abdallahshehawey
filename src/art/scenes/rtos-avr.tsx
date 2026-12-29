import { Head, side } from "../parts";
import { C, Move, On, Say, Stage, T, Tint } from "../stage";

/* voidScheduler() from OS/OS_program.c on three tasks: every timer tick it walks
   SystemTasks from priority 0 up, runs a resumed task whose FirstDelay is 0 and
   loads Periodicity - 1. The three periods are an example; TASK_NUM is 3. */
export const seconds = 12;

const START = 0.6;
const TICK = 0.72;
const TICKS = 15;
const X0 = 122;
const W = 12.4;
const tasks = [
  { period: 2, delay: 0, c: C.teal },
  { period: 3, delay: 1, c: C.go },
  { period: 5, delay: 2, c: C.warn },
];
const SUSPEND = 6;
const RESUME = 11;
const at = (tick: number) => START + tick * TICK;

/* The schedule, worked out by running it. */
const plan = (() => {
  const delay = tasks.map((task) => task.delay);
  const runs: { task: number; tick: number; slot: number }[] = [];
  const shown: [number, string][][] = tasks.map((task) => [[0, `${task.delay}`]]);
  for (let tick = 0; tick < TICKS; tick++) {
    let slot = 0;
    tasks.forEach((task, i) => {
      if (i === 1 && tick >= SUSPEND && tick < RESUME) return;
      if (delay[i] === 0) {
        runs.push({ task: i, tick, slot });
        delay[i] = task.period - 1;
        slot += 1;
      } else delay[i] -= 1;
      shown[i].push([at(tick) + 0.12 * slot, `${delay[i]}`]);
    });
  }
  return { runs, shown };
})();

const rowY = (i: number) => 62 + i * 34;
const end = 11.85;

const Scene = () => (
  <Stage seconds={seconds} still={8.6}>
    <Head side={<Say {...side} c={C.teal} at={[[0, "tick 0"], ...Array.from({ length: TICKS }, (_, i): [number, string] => [at(i), `tick ${i}`])]} />}>
      OS/OS_program.c
    </Head>
    <T x={12} y={40} size={10.5} c={C.dim}>prio</T>
    <T x={62} y={40} size={10.5} c={C.dim} anchor="middle">period</T>
    <T x={103} y={40} size={10.5} c={C.dim} anchor="middle">delay</T>
    <T x={308} y={40} size={10.5} c={C.dim} anchor="end">TIMER0 ISR: voidScheduler()</T>

    {/* tick grid */}
    <path
      d={Array.from({ length: TICKS + 1 }, (_, i) => `M${X0 + i * W} 48V154`).join("")}
      stroke={C.line}
      opacity="0.7"
    />
    {tasks.map((task, i) => (
      <g key={i}>
        <path d={`M12 ${rowY(i) + 22}H308`} stroke={C.line} />
        <Tint at={i === 1 ? [[0, task.c], [at(SUSPEND), C.line], [at(RESUME), task.c]] : [[0, task.c]]}>
          <rect x="12" y={rowY(i) - 4} width="17" height="19" rx="4" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
          <T x={20.5} y={rowY(i) + 9.5} anchor="middle" size={12}>{i}</T>
        </Tint>
        <T x={62} y={rowY(i) + 9.5} anchor="middle" size={12}>{task.period}</T>
        <Say x={103} y={rowY(i) + 9.5} anchor="middle" size={12} c={task.c} at={plan.shown[i]} />
      </g>
    ))}

    {/* suspended: the row keeps its place and skips its turns */}
    <On at={[[at(SUSPEND), end]]}>
      <rect x={X0 + SUSPEND * W} y={rowY(1) - 6} width={(RESUME - SUSPEND) * W} height="23" fill={C.board} opacity="0.7" />
      <T x={X0 + ((SUSPEND + RESUME) / 2) * W} y={rowY(1) + 9} anchor="middle" size={10} c={C.dim}>suspended</T>
    </On>

    {plan.runs.map(({ task, tick, slot }) => (
      <On key={`${task}-${tick}`} at={[[at(tick) + slot * 0.12, end]]}>
        <rect
          x={X0 + tick * W + 0.8 + slot * 3.6}
          y={rowY(task) - 5}
          width="3.4"
          height="21"
          rx="1"
          fill={tasks[task].c}
        />
      </On>
    ))}

    <Move linear keys={[[START, { x: X0 }], [at(TICKS), { x: X0 + TICKS * W }]]}>
      <path d="M0 46V156" stroke={C.ink} strokeWidth="1.5" />
      <path d="M-4 44H4L0 50Z" fill={C.ink} />
    </Move>

    <rect x="12" y="166" width="296" height="24" rx="5" fill={C.panel} stroke={C.line} />
    <T x={20} y={182} c={C.teal}>&gt;</T>
    <Say
      x={32}
      y={182}
      at={[
        [0, "RTOS_voidStart()"],
        [at(1), "FirstDelay == 0: TaskFunc()"],
        [at(SUSPEND) - 0.2, "RTOS_voidSuspendTask(1)"],
        [at(RESUME) - 0.2, "RTOS_voidResumeTask(1)"],
        [at(RESUME) + 1.6, "FirstDelay == 0: TaskFunc()"],
      ]}
    />
  </Stage>
);

export default Scene;
