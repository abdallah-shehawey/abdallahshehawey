import { Head } from "../parts";
import { C, Move, On, Say, Stage, T, Tint, type Key, type Span } from "../stage";

/* MidTerm_Exam.c keeps its students in a linked list. add_student() puts each new
   node at the head; print_report() goes level by level, grade 20 down to 0 in
   fours, and walks the whole list every time. The students here are made up. */
export const seconds = 15;

const ADD = 1.5;
const students = [
  { name: "Omar", id: 1, level: 1, grade: 16 },
  { name: "Mona", id: 2, level: 2, grade: 20 },
  { name: "Aya", id: 3, level: 1, grade: 20 },
  { name: "Ali", id: 4, level: 2, grade: 12 },
];
const slotX = (i: number) => 48 + i * 67;
const REPORT = 6.6;
const report = [
  { from: REPORT + 0.9, node: 2, text: "Name: Aya   ID: 3  Grade: 20" },
  { from: REPORT + 2.3, node: 0, text: "Name: Omar  ID: 1  Grade: 16" },
  { from: REPORT + 4.1, node: 1, text: "Name: Mona  ID: 2  Grade: 20" },
  { from: REPORT + 5.6, node: 3, text: "Name: Ali   ID: 4  Grade: 12" },
];
/* newest first, so node i ends up in slot 3 - i */
const place = (node: number) => 3 - node;
const walk: Key[] = report.flatMap(({ from, node }, i): Key[] => {
  const start = i ? report[i - 1].from + 0.35 : REPORT + 0.1;
  return [[start, { x: slotX(0) + 29, o: 0 }], [start + 0.05, { o: 1 }], [from, { x: slotX(place(node)) + 29, o: 1 }], [from + 0.3, { o: 0 }]];
});

const Scene = () => (
  <Stage seconds={seconds} still={9.6}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "add_student()"], [6.4, "print_report()"]]} />}>
      MidTerm_Exam.c
    </Head>

    {/* the list */}
    <rect x="6" y="56" width="34" height="24" rx="4" fill={C.board} stroke={C.teal} />
    <T x={23} y={72} anchor="middle" size={10.5} c={C.teal}>head</T>
    <path d="M40 68H46" stroke={C.teal} strokeWidth="1.5" />

    {students.map((student, i) => {
      const born = 0.3 + i * ADD;
      const slots: Key[] = [];
      for (let later = i + 1; later < students.length; later++) {
        const from = 0.3 + later * ADD;
        slots.push([from, { x: slotX(later - i - 1) }], [from + 0.4, { x: slotX(later - i) }]);
      }
      const hit = report.find(({ node }) => node === i)!;
      return (
        <On key={student.name} at={[[born, seconds - 0.4]]}>
          <Move keys={[[born, { x: slotX(0), y: 84 }], [born + 0.35, { x: slotX(0), y: 84 }], [born + 0.85, { x: slotX(0), y: 0 }], ...slots]}>
            <g transform="translate(0 38)">
              <Tint at={[[0, C.line], [hit.from, C.go], [hit.from + 1, C.line]]}>
                <rect width="58" height="60" rx="5" fill={C.panel} stroke="currentColor" strokeWidth="1.5" />
              </Tint>
              <T x={29} y={15} anchor="middle" size={11.5}>{student.name}</T>
              <path d="M0 21H58M0 42H58" stroke={C.line} />
              <T x={6} y={35} size={10.5} c={C.dim}>{`L${student.level}`}</T>
              <T x={52} y={35} size={10.5} anchor="end" c={C.warn}>{student.grade}</T>
              <T x={8} y={54.5} size={10.5} c={C.dim}>next</T>
              {i > 0 ? (
                <path d="M42 51H64M60 47l5 4l-5 4" stroke={C.teal} strokeWidth="1.5" />
              ) : (
                <T x={42} y={54.5} size={10.5} c={C.stop}>0</T>
              )}
            </g>
          </Move>
        </On>
      );
    })}
    <Move linear keys={walk}>
      <path d="M-5 27H5L0 34Z" fill={C.go} />
    </Move>

    {/* the program's own output */}
    <rect x="12" y="120" width="296" height="72" rx="5" fill={C.bg} stroke={C.line} />
    <On at={[[0, 6.4]]}>
      <T x={20} y={136} c={C.dim}>1- Teacher Mode.</T>
      {students.map(({ name, id, level }, i) => (
        <On key={id} at={[[0.3 + i * ADD, 0.3 + (i + 1) * ADD]]}>
          <T x={20} y={154}>{`ID ${id}  ${name}  level ${level}`}</T>
          <T x={20} y={172} c={C.teal}>node-&gt;next = head;</T>
          <On at={[[0.3 + i * ADD + 0.6, 0.3 + (i + 1) * ADD] as Span]}>
            <T x={20} y={186} c={C.teal}>head = node;</T>
          </On>
        </On>
      ))}
    </On>
    <On at={[[REPORT, 10.35]]}>
      <T x={20} y={136} c={C.dim}>==========Level (1)==========</T>
    </On>
    <On at={[[10.35, seconds - 0.4]]}>
      <T x={20} y={136} c={C.dim}>==========Level (2)==========</T>
    </On>
    {report.map(({ from, text }, i) => (
      <On key={text} at={[[from, i < 2 ? 10.35 : seconds - 0.4]]}>
        <T x={20} y={154 + (i % 2) * 17}>{text}</T>
      </On>
    ))}
  </Stage>
);

export default Scene;
