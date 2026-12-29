import { Head, Window } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Tint, Type, type Span } from "../stage";

/* The four scripts in the order the README gives them, then what they add up to:
   the game's DirectX calls go through DXVK to Vulkan, and every controller has the
   same buttons and the same player number in every game. */
export const seconds = 15;

const scripts = [
  { cmd: "1-install-programs.sh", from: 0.2, to: 2.2, note: "Wine, Steam, GameMode" },
  { cmd: "2-performance-fix.sh", from: 2.2, to: 4.2, note: "split-lock slowdown off" },
  { cmd: "3-setup.sh", from: 4.2, to: 6.2, note: "~/.wine-games + DXVK" },
  { cmd: "4-add-game.sh", from: 6.2, to: 8, note: "in the Steam library" },
];
const PLAY = 8;
const END = 14.6;
const taps = [8.6, 9.4, 10.3, 11, 11.9, 12.7, 13.4];

/* A gamepad of no particular make. */
const Pad = ({ x, y, c, late, name }: { x: number; y: number; c: string; late: number; name: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-20 -9H20C28 -9 33 8 31 15C29 21 22 19 17 10H-17C-22 19 -29 21 -31 15C-33 8 -28 -9 -20 -9Z" fill={C.board} stroke={c} strokeWidth="1.5" />
    <path d="M-17 -5v8M-21 -1h8" stroke={C.dim} strokeWidth="2" />
    <circle cx="13" cy="3" r="2" fill={C.dim} />
    <circle cx="19" cy="-2" r="2" fill={C.dim} />
    <On at={taps.map((from): Span => [from + late, from + late + 0.22])}>
      <circle cx="13" cy="3" r="3.5" fill={c} />
    </On>
    <T x={0} y={3} anchor="middle" size={9.5} c={c}>{name}</T>
  </g>
);

const Racer = ({ c }: { c: string }) => (
  <g>
    <path d="M-13 3l3-7h11l7 4l7 1v5H-14Z" fill={c} />
    <path d="M-7 -1h8l3 2h-12z" fill={C.bg} opacity="0.6" />
    <circle cx="-7" cy="6" r="3" fill={C.bg} stroke={C.ink} />
    <circle cx="8" cy="6" r="3" fill={C.bg} stroke={C.ink} />
  </g>
);

const Scene = () => (
  <Stage seconds={seconds} still={11}>
    <clipPath id="gaming-screen">
      <rect x="164" y="33" width="140" height="76" rx="3" />
    </clipPath>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[...scripts.map(({ from }, i): [number, string] => [from, `step ${i + 1} of 4`]), [PLAY, "Play"], [END, "step 1 of 4"]]} />}>
      Gaming-on-Linux
    </Head>

    {/* scripts */}
    <Window x={12} y={29} w={140} h={98} />
    {scripts.map(({ cmd, from, to }, i) => (
      <g key={cmd}>
        <Tint at={[[0, C.ink], [to - 0.4, C.go], [END, C.ink]]}>
          <Type x={19} y={58 + i * 17} size={9.8} c="currentColor" text={cmd} from={from} to={END} cps={22} />
        </Tint>
      </g>
    ))}
    <Say x={12} y={143} size={10} c={C.dim} at={[...scripts.map(({ from, note }): [number, string] => [from + 0.9, note]), [PLAY, ""]]} />

    {/* the screen */}
    <rect x="160" y="29" width="148" height="84" rx="6" fill={C.panel} stroke={C.dim} strokeWidth="1.5" />
    <path d="M222 113l-4 9h32l-4-9" stroke={C.dim} strokeWidth="1.5" />
    <g clipPath="url(#gaming-screen)">
      <rect x="164" y="33" width="140" height="76" fill="hsl(220 25% 8%)" />
      {/* library */}
      <On at={[[0, PLAY]]}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={172 + i * 32} y="44" width="27" height="36" rx="3" fill={C.board} stroke={C.line} />
        ))}
        <T x={172} y={98} size={10} c={C.dim}>Library</T>
        <On at={[[scripts[3].to - 0.6, PLAY]]}>
          <rect x="172" y="44" width="27" height="36" rx="3" fill={C.teal} fillOpacity="0.4" stroke={C.teal} />
          <rect x="262" y="87" width="34" height="15" rx="4" fill={C.go} />
          <T x={279} y={98} anchor="middle" size={10} c={C.bg}>Play</T>
        </On>
      </On>
      {/* the race */}
      <On at={[[PLAY, seconds]]}>
        <rect x="164" y="33" width="140" height="36" fill="hsl(260 35% 22%)" />
        <Move linear keys={[[PLAY, { x: 0 }], [END, { x: -140 }]]}>
          <path d="M164 69l22-18l18 12l20-22l26 22l16-10l24 16l18-14l20 14l16-18l26 18l22-22l26 22l18-12l22 12z" fill="hsl(260 30% 14%)" />
        </Move>
        <rect x="164" y="69" width="140" height="40" fill="hsl(220 12% 18%)" />
        <Move linear keys={[[PLAY, { x: 0 }], [END, { x: -780 }]]}>
          <path d={Array.from({ length: 48 }, (_, i) => `M${164 + i * 20} 88h11`).join("")} stroke={C.ink} opacity="0.6" strokeWidth="1.5" />
        </Move>
        <g transform="translate(0 78)">
          <Move keys={[[PLAY, { x: 188 }], [9.6, { x: 226 }], [11.4, { x: 214 }], [13, { x: 262 }], [END, { x: 270 }]]}>
            <Racer c={C.teal} />
          </Move>
        </g>
        <g transform="translate(0 97)">
          <Move keys={[[PLAY, { x: 188 }], [9.8, { x: 206 }], [11.6, { x: 246 }], [13.2, { x: 236 }], [END, { x: 252 }]]}>
            <Racer c={C.warn} />
          </Move>
        </g>
      </On>
    </g>

    {/* DirectX to Vulkan */}
    <path d="M12 176H150" stroke={C.line} strokeWidth="1.5" />
    {["DirectX", "DXVK", "Vulkan"].map((name, i) => {
      const x = [12, 66, 104][i];
      const w = [50, 34, 46][i];
      return (
        <g key={name}>
          <rect x={x} y="163" width={w} height="26" rx="5" fill={C.panel} stroke={i === 1 ? C.teal : C.line} />
          <T x={x + w / 2} y={180} anchor="middle" label size={10.5}>{name}</T>
        </g>
      );
    })}
    {Array.from({ length: 11 }, (_, i) => (
      <Packet key={i} path={[[36, 158], [128, 158]]} at={[[PLAY + 0.2 + i * 0.55, PLAY + 1.1 + i * 0.55]]} c={i % 2 ? C.go : C.teal} />
    ))}

    <Pad x={198} y={152} c={C.teal} late={0} name="1" />
    <Pad x={272} y={152} c={C.warn} late={0.3} name="2" />
    <T x={235} y={189} anchor="middle" size={10.5} c={C.dim}>same buttons, same order</T>
  </Stage>
);

export default Scene;
