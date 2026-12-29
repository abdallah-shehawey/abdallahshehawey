import { Head } from "../parts";
import { C, Move, On, Say, Stage, T, Tint, type Span } from "../stage";

/* QT_Application.py: one customer's page. A purchase (شراء) adds to what they owe, a
   payment (دفع) takes from it, the total is red while they owe and green when they
   are in credit, and the page goes out as a printed statement or a CSV. Headings,
   buttons and colours are the app's; the entries are made up. */
export const seconds = 15;

const GREEN = "#27ae60";
const RED = "#e74c3c";
const entries = [
  { from: 0.8, date: "3/11", what: "سكر وزيت", amount: 250, buy: true },
  { from: 2.8, date: "9/11", what: "دفعة نقدي", amount: 100, buy: false },
  { from: 4.8, date: "15/11", what: "أرز ودقيق", amount: 180, buy: true },
  { from: 6.8, date: "20/11", what: "دفعة نقدي", amount: 380, buy: false },
];
const PRINT = 9.2;
const CSV = 11.8;
const END = 14.6;
const totals = entries.map((_, i) => entries.slice(0, i + 1).reduce((sum, { amount, buy }) => sum + (buy ? amount : -amount), 0));

const Button = ({ x, w, name, at }: { x: number; w: number; name: string; at: Span[] }) => (
  <g>
    <rect x={x} y="168" width={w} height="22" rx="5" fill="#16a085" fillOpacity="0.35" stroke="#16a085" />
    <On at={at}>
      <rect x={x} y="168" width={w} height="22" rx="5" fill="#16a085" />
    </On>
    <T x={x + w / 2} y={183} size={11} label rtl anchor="middle">{name}</T>
  </g>
);

const Scene = () => (
  <Stage seconds={seconds} still={7.6}>
    <Head side={<T x={308} y={14.5} size={12} label rtl c={C.teal}>حسابات الزبائن</T>}>QT_Application.py</Head>

    {/* the table, right to left */}
    <rect x="12" y="30" width="296" height="104" rx="6" fill={C.panel} stroke={C.line} />
    <path d="M18 30H302a6 6 0 0 1 6 6V50H12V36a6 6 0 0 1 6 -6" fill="#16a085" fillOpacity="0.55" />
    <path d="M250 30V134M146 30V134M74 30V134" stroke={C.line} />
    <T x={279} y={44.5} size={11.5} label rtl anchor="middle">التاريخ</T>
    <T x={198} y={44.5} size={11.5} label rtl anchor="middle">البيان</T>
    <T x={110} y={44.5} size={11.5} label rtl anchor="middle">المبلغ</T>
    <T x={43} y={44.5} size={11.5} label rtl anchor="middle">النوع</T>
    {entries.map(({ from, date, what, amount, buy }, i) => {
      const y = 50 + i * 21;
      const c = buy ? RED : GREEN;
      return (
        <Move key={date} keys={[[from, { x: 26, o: 0 }], [from + 0.45, { x: 0, o: 1 }], [END, { o: 1 }], [END + 0.3, { o: 0 }]]}>
          <path d={`M12 ${y + 21}H308`} stroke={C.line} />
          <On at={[[from, from + 1]]}>
            <rect x="13" y={y + 0.5} width="294" height="20" fill={c} fillOpacity="0.18" />
          </On>
          <T x={279} y={y + 14.5} anchor="middle" size={11}>{date}</T>
          <T x={242} y={y + 14.5} size={11.5} label rtl>{what}</T>
          <T x={110} y={y + 14.5} anchor="middle" size={11.5} c={c}>{`${amount}.00`}</T>
          <T x={43} y={y + 14.5} size={11.5} label rtl anchor="middle" c={c}>{buy ? "شراء" : "دفع"}</T>
        </Move>
      );
    })}

    {/* the balance after every entry */}
    <T x={308} y={155} size={12.5} label rtl>الإجمالي الحالي:</T>
    <Tint at={[[0, "#95a5a6"], ...entries.map(({ from }, i): [number, string] => [from + 0.45, totals[i] > 0 ? RED : totals[i] < 0 ? GREEN : "#95a5a6"]), [END, "#95a5a6"]]}>
      <Say x={204} y={155.5} anchor="end" size={14} c="currentColor" at={[[0, "0.00"], ...entries.map(({ from }, i): [number, string] => [from + 0.45, `${totals[i]}.00`]), [END, "0.00"]]} />
    </Tint>
    <T x={150} y={155} size={12} label rtl c={C.dim}>جنيه</T>

    <Button x={222} w={86} name="إضافة عملية" at={entries.map(({ from }): Span => [from - 0.4, from])} />
    <Button x={110} w={106} name="طباعة كشف الحساب" at={[[PRINT - 0.3, PRINT + 0.4]]} />
    <Button x={12} w={92} name="تصدير CSV" at={[[CSV - 0.3, CSV + 0.4]]} />

    {/* what comes out of it */}
    <Move keys={[[PRINT, { x: 134, y: 168, s: 0.3, o: 0 }], [PRINT + 0.6, { x: 118, y: 40, s: 1, o: 1 }], [CSV - 0.5, { o: 1 }], [CSV - 0.2, { o: 0 }]]}>
      <path d="M0 0H60l16 14V104H0Z" fill="#f4f6f8" />
      <path d="M60 0v14h16" fill="#c9d3dc" />
      <path d="M36 12H54M10 24H66M10 38H66M10 49H66M10 60H66M10 71H66M10 88H36" stroke="#8896a3" strokeWidth="2.5" />
      <rect x="40" y="82" width="28" height="13" rx="3" fill={RED} />
      <T x={54} y={92.3} anchor="middle" size={9.8} c="#ffffff">PDF</T>
    </Move>
    <Move keys={[[CSV, { x: 58, y: 168, s: 0.3, o: 0 }], [CSV + 0.6, { x: 60, y: 48, s: 1, o: 1 }], [END - 0.3, { o: 1 }], [END, { o: 0 }]]}>
      <rect width="170" height="78" rx="6" fill={C.bg} stroke={C.go} />
      {entries.map(({ date, amount, buy }, i) => (
        <T key={date} x={10} y={20 + i * 16} size={11} c={buy ? RED : GREEN}>{`${date},${buy ? "+" : "-"}${amount}.00`}</T>
      ))}
      <T x={160} y={20} size={11} anchor="end" c={C.dim}>.csv</T>
    </Move>
  </Stage>
);

export default Scene;
