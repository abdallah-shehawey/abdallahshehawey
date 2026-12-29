import { Bits, Digit, Head, Lcd } from "../parts";
import { C, Move, On, Say, Stage, T, type Span } from "../stage";

/* Six digits on one 4-bit bus. PORTC carries one BCD figure at a time and PB0-PB5
   turn on one digit for 5 ms, so a whole pass takes 30 ms. The first passes here
   are slowed down until the eye can follow them. Screens and pins are from the
   project; the alarm rings until a key is pressed. */
export const seconds = 14;

const SLOW = 4.2;
const SLOT = 0.35;
const clock: [number, string][] = [[0, "072956"], [5.4, "072957"], [6.4, "072958"], [7.4, "072959"], [8.4, "073000"], [9.4, "073001"], [10.4, "073002"], [11.4, "073003"], [12.4, "073004"]];
const ALARM: Span = [8.4, 11.6];
const xs = [30, 70, 125, 165, 220, 260];
const slow: Span[][] = xs.map((_, i) => [0, 1].map((pass): Span => [pass * 6 * SLOT + i * SLOT, pass * 6 * SLOT + (i + 1) * SLOT]));
const figure = (i: number): [number, number][] =>
  clock.map(([from, text]): [number, number] => [from, +text[i]]).filter(([, value], n, all) => !n || all[n - 1][1] !== value);
const passes = Array.from({ length: 12 }, (_, n) => ({ from: n * SLOT, value: +"072956"[n % 6] }));
/* Full speed would be a blur; the bits keep changing fast enough to say so. */
const fast = Array.from({ length: 80 }, (_, n) => {
  const from = SLOW + n * 0.12;
  const text = clock.reduce((last, [time, now]) => (time <= from ? now : last), "");
  return { from, value: +text[n % 6] };
});

const Scene = () => (
  <Stage seconds={seconds} still={9.2}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.dim} at={[[0, "5 ms per digit, slowed"], [SLOW, "30 ms per pass"]]} />}>
      6 digits, 1 bus
    </Head>
    <rect x="12" y="30" width="296" height="70" rx="7" fill="hsl(220 20% 4%)" stroke={C.line} />
    {xs.map((x, i) => (
      <Digit key={x} x={x} y={38} scale={1.7} value={figure(i)} on={[...slow[i], [SLOW, seconds]]} />
    ))}
    <On at={[[0, 0.5], ...Array.from({ length: 13 }, (_, i): Span => [i + 1, i + 1.5])]}>
      {[112.5, 207.5].map((x) => (
        <path key={x} d={`M${x} 55v.1M${x} 76v.1`} stroke={C.stop} strokeWidth="5" />
      ))}
    </On>

    {/* digit enables */}
    {xs.map((x, i) => (
      <g key={x} className="art-snap">
        <rect x={x - 2} y="106" width="34" height="16" rx="3" fill={C.board} stroke={C.line} />
        <On at={[...slow[i], [SLOW, seconds]]}>
          <rect x={x - 2} y="106" width="34" height="16" rx="3" fill={C.warn} fillOpacity="0.35" stroke={C.warn} />
        </On>
        <T x={x + 15} y={118} anchor="middle" size={10.5}>{`PB${i}`}</T>
      </g>
    ))}

    {/* the figure on the bus */}
    <T x={12} y={146} size={10.5} c={C.dim}>PORTC, BCD</T>
    <Bits
      x={12}
      y={153}
      w={17}
      h={16}
      bits={[3, 2, 1, 0].map((bit) => [
        ...[...passes, ...fast].map(({ from, value }): [number, 0 | 1] => [from, ((value >> bit) & 1) as 0 | 1]),
      ])}
    />
    <Say x={90} y={166} size={13} c={C.teal} at={[...passes.map(({ from, value }): [number, string] => [from, `${value}`]), [SLOW, ""]]} />
    <On at={[ALARM]}>
      <g transform="translate(24 185)">
        <path d="M-4 -4H2L8 -9V9L2 4H-4Z" fill={C.stop} />
        {[0, 1, 2].map((i) => (
          <Move key={i} keys={[0, 1, 2].flatMap((n) => [[ALARM[0] + n + i * 0.12, { o: 0 }], [ALARM[0] + n + 0.2 + i * 0.12, { o: 1 }], [ALARM[0] + n + 0.9, { o: 0 }]] as [number, { o: number }][])}>
            <path d={`M${13 + i * 6} ${-5 - i * 2}Q${17 + i * 7} 0 ${13 + i * 6} ${5 + i * 2}`} stroke={C.stop} strokeWidth="1.5" />
          </Move>
        ))}
      </g>
      <T x={62} y={189} size={10.5} c={C.stop}>buzzer</T>
    </On>
    <Lcd
      x={136}
      y={137}
      cols={22}
      hot={[ALARM]}
      rows={[
        [[0, "Press ON to"], [SLOW, "1 - Set time"], [ALARM[0], "Alarm 07 : 30 AM"], [ALARM[1], "Press ON to"]],
        [[0, "Show Option"], [SLOW, "2 - Select mode"], [ALARM[0], "Press any key to close"], [ALARM[1], "Show Option"]],
        [[0, ""], [SLOW, "3 - Set Alarm"], [ALARM[0], ""]],
      ]}
    />
  </Stage>
);

export default Scene;
