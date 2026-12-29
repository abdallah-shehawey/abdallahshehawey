import { Chip, Head, Lcd } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, type Span } from "../stage";

/* The ATmega32's own EEPROM as SECURITY_prog.c lays it out: the user count at
   0x13, then one 0x2A-byte block per user from 0x20 with a name and a password,
   and room for 23. Deleting a user moves every later block down one place.
   Screens and password rules are the project's; the users are made up. */
export const seconds = 14.5;

const WRITE = 6.4;
const DELETE = 10.2;
const slotY = (i: number) => 52 + i * 34;
const addresses = ["0x20", "0x4A", "0x74", "0x9E"];
const users = ["admin", "salma", "omar", "mona"];
const stars = (count: number, from: number, step: number): [number, string][] =>
  Array.from({ length: count }, (_, i) => [from + i * step, "*".repeat(i + 1)]);
const letters = (text: string, from: number, step: number): [number, string][] =>
  Array.from(text, (_, i) => [from + i * step, text.slice(0, i + 1)]);

const rules: { name: string; at: Span[] }[] = [
  { name: "A", at: [[5.2, 6.4]] },
  { name: "a", at: [[3.1, 4.9], [5.3, 6.4]] },
  { name: "1", at: [[3.5, 4.9], [5.7, 6.4]] },
  { name: "@", at: [[5.6, 6.4]] },
];

const Scene = () => (
  <Stage seconds={seconds} still={7.4}>
    <Head side={<T x={308} y={14.5} size={10.5} anchor="end" c={C.dim}>EEPROM 0x000–0x3FF</T>}>SECURITY_prog.c</Head>

    <Lcd
      x={12}
      y={30}
      cols={17}
      rows={[
        [[0, "1:Sign In"], [1.2, "Set UserName"], [2.8, "Set Password"], [4, "Weak Password!"], [5, "Re Set Password"], [WRITE, "User Created"], [8.2, "1:List Users"], [9.2, "User Number:"], [DELETE, "User Deleted"], [12.4, "1:Sign In"]],
        [[0, "2:New User"], [1.2, ""], ...letters("mona", 1.6, 0.18), [2.8, ""], ...stars(5, 3, 0.15), [4, "Need: A,a,1,@"], [5, ""], ...stars(8, 5.15, 0.14), [WRITE, "Space Left: 19"], [8.2, "2:Delete User"], [9.2, ""], [9.6, "1"], [DELETE, ""], [12.4, "2:New User"]],
        [[0, "Users:3/23"], [1.2, ""], [8.2, "3:User Menu"], [9.2, ""], [12.4, "Users:3/23"]],
        [[0, "System Ready"], [1.2, ""], [8.2, "4:Factory Reset"], [9.2, ""], [12.4, "System Ready"]],
      ]}
    />

    {/* what a password must hold */}
    {rules.map(({ name, at }, i) => (
      <g key={name}>
        <rect x={12 + i * 32} y="102" width="28" height="20" rx="4" fill={C.board} stroke={C.line} />
        <On at={at}>
          <rect x={12 + i * 32} y="102" width="28" height="20" rx="4" fill={C.go} fillOpacity="0.35" stroke={C.go} />
        </On>
        <T x={26 + i * 32} y={116} anchor="middle" size={11.5}>{name}</T>
      </g>
    ))}

    <Chip x={32} y={136} w={86} h={44} pins={4} name="ATmega32" />
    <path d="M123 158H152V66H164M152 100H164M152 134H164M152 158V168H164" stroke={C.line} strokeWidth="1.5" />
    <Packet path={[[123, 158], [152, 158], [152, 168], [166, 168]]} at={[[WRITE, WRITE + 0.55], [WRITE + 0.55, WRITE + 1.1]]} c={C.go} />
    <Packet path={[[123, 158], [152, 158], [152, 100], [166, 100]]} at={[[DELETE - 0.5, DELETE]]} c={C.stop} />

    {/* the memory */}
    <T x={164} y={42} size={10.5} c={C.dim}>0x13</T>
    <Say x={200} y={42} size={10.5} c={C.dim} at={[[0, "users = 3"], [WRITE + 1.1, "users = 4"], [DELETE + 0.9, "users = 3"]]} />
    {addresses.map((address, i) => (
      <g key={address}>
        <rect x="164" y={slotY(i)} width="144" height="29" rx="4" fill={C.panel} stroke={C.line} />
        <T x={170} y={slotY(i) + 18.5} size={10.5} c={C.dim}>{address}</T>
      </g>
    ))}
    {users.map((name, i) => {
      const from = i === 3 ? WRITE + 0.6 : 0;
      const block = (
        <>
          <rect x="200" y="5" width="44" height="19" rx="3" fill={C.teal} fillOpacity="0.2" stroke={C.teal} strokeOpacity="0.6" />
          <T x={222} y={18.5} anchor="middle" size={11}>{name}</T>
          <On at={[[i === 3 ? WRITE + 1.1 : 0, seconds]]}>
            <rect x="248" y="5" width="55" height="19" rx="3" fill={C.go} fillOpacity="0.16" stroke={C.go} strokeOpacity="0.55" />
            <T x={275.5} y={20.5} anchor="middle" size={11} c="hsl(150 60% 65%)">********</T>
          </On>
        </>
      );
      return (
        <On key={name} at={[[from, i === 1 ? DELETE : i === 3 ? seconds - 0.4 : seconds]]}>
          <Move
            keys={
              i > 1
                ? [[0, { y: slotY(i) }], [DELETE + 0.2, { y: slotY(i) }], [DELETE + 0.9, { y: slotY(i - 1) }], [seconds - 0.35, { y: slotY(i - 1), o: 1 }], [seconds - 0.15, { o: 0 }], [seconds - 0.15, { y: slotY(i) }], [seconds, { o: i === 3 ? 0 : 1 }]]
                : [[0, { y: slotY(i) }]]
            }
          >
            {block}
          </Move>
        </On>
      );
    })}
    <On at={[[DELETE - 0.4, DELETE + 0.2]]}>
      <rect x="164" y={slotY(1)} width="144" height="29" rx="4" fill={C.stop} fillOpacity="0.2" stroke={C.stop} />
    </On>
  </Stage>
);

export default Scene;
