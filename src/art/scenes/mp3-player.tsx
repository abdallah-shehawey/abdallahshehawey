import { Bits, Head, side } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, type Key, type Span } from "../stage";

/* MP3_Player_Master/Src/main.c: 8-bit samples written to PC0-PC7 every 232 µs, an
   NEC remote whose codes 64, 67 and 68 mean next, pause and previous, and one
   letter over USART3 that tells the slave which screen to draw. The samples are
   190 real ones from son1_raw and son2_raw (Inc/song.h, song2.h). */
export const seconds = 13;

const read = (hex: string) => hex.match(/../g)!.map((byte) => parseInt(byte, 16));
const songs = [
  read("695865555d4b482a3b233929342d2c1e280f20141913130c0d090e0b140f130e12110f11101714191619181f1c242035212f233a203020263039394d3d674063344f39564b655876618864796a7e6e796f6b6e7c717a8a869090937e92838f939a9aa3a1aebab0b3b4abb2bfb2bfb1c3b0b7bcbec5cec7ddc5e5c0d1bdd8c7d5d4ded6e7daebe2eddde4dad9dad4dfd9e7dceadce4d4e3c2e0b1e1c0e7cfe7d6e5d3e3c7e0c2dbcbd9ccd1c0d5c1d3b4d1bdbfbbadb2aebda2ada9a59fb0"),
  read("a3aca68bcfb6aba9cdafefd66f8da18b369ee7f07d2e6b25827c59a2bb6b093a548a5136316b833e2a3f374a61215f837a4e31272c2e4b709ec785342851546f8fa6a9996c423915205ab494805e1f7098bd8b917654413a7a9ae7a95656b0896fbee8ffb26b688fc1c2829fadae61255973a78f5c3b272a5075b5e3ac8d829cb1c1ece3e9d2cfad97b297d1edd5d1b9a9c8d0a1b1d2af9b7e7e735a6b7a8bb4b15e4259717c6c54928355754619184c663527373f210c374d3543371c47"),
];
const PLAY: Span[] = [[1.9, 5.8], [6.6, 11]];
const STEP = 3;
const HEAD = 250;
const RATE = 26;
const sampleAt = (t: number) => {
  const song = t < 6.2 ? 0 : 1;
  const [from, to] = PLAY[song];
  return songs[song][Math.min(189, 40 + Math.floor(Math.min(Math.max(t - from, 0), to - from) * RATE))];
};
const waveY = (value: number) => 134 - (value / 255) * 54;
const wave = (song: number[]) => song.map((value, i) => `${i ? "V" : "M0 "}${waveY(value).toFixed(1)}h${STEP}`).join("");

/* The byte on the pins, read out about eight times a second. */
const ticks = PLAY.flatMap(([from, to]) => Array.from({ length: Math.floor((to - from) / 0.13) }, (_, i) => from + i * 0.13));
const bits = Array.from({ length: 8 }, (_, i): [number, 0 | 1][] => {
  let last = -1;
  return [0, ...ticks].flatMap((t): [number, 0 | 1][] => {
    const bit = ((sampleAt(t) >> (7 - i)) & 1) as 0 | 1;
    if (bit === last) return [];
    last = bit;
    return [[t, bit]];
  });
});

/** One NEC command byte: a 0 is a short gap after the burst, a 1 a long one. */
const nec = (code: number) => {
  let x = 0;
  return Array.from({ length: 8 }, (_, i) => {
    const wide = (code >> i) & 1;
    const d = `M${x} 0v-11h4v11h${wide ? 11 : 4}`;
    x += wide ? 15 : 8;
    return d;
  }).join("");
};
const presses = [
  { from: 0.8, to: 3.4, code: 67, name: "PAUSE / PLAY", letter: "'2'" },
  { from: 5.4, to: 8, code: 64, name: "NEXT", letter: "'1'" },
  { from: 10.4, to: 12.9, code: 67, name: "PAUSE / PLAY", letter: "'2'" },
];

const Icon = ({ at, playing }: { at: Span[]; playing: boolean }) => (
  <On at={at}>
    {playing ? <path d="M54 128v10M62 128v10" stroke={C.ink} strokeWidth="4" /> : <path d="M54 127v12l10-6z" fill={C.ink} />}
  </On>
);

const Scene = () => (
  <Stage seconds={seconds} still={7.6}>
    <clipPath id="mp3-wave">
      <rect x="122" y="74" width="186" height="66" />
    </clipPath>
    <Head side={<T {...side} c={C.dim}>232 µs / sample</T>}>Master/Src/main.c</Head>

    {/* The slave's TFT */}
    <rect x="12" y="32" width="92" height="120" rx="6" fill="#0f1433" stroke={C.dim} />
    <g>
      <On at={[[0, 6.2]]}>
        <rect x="22" y="40" width="72" height="50" rx="5" fill={C.teal} fillOpacity="0.22" />
        <path d="M46 72a5 4 0 1 1-.1 0M51 71V52l14-3v19M60 69a5 4 0 1 1-.1 0" stroke={C.teal} strokeWidth="1.5" />
      </On>
      <On at={[[6.2, seconds]]}>
        <rect x="22" y="40" width="72" height="50" rx="5" fill={C.go} fillOpacity="0.22" />
        <circle cx="58" cy="65" r="16" stroke={C.go} strokeWidth="1.5" />
        <circle cx="58" cy="65" r="4" fill={C.go} />
      </On>
    </g>
    <T x={22} y={103} size={9.5} label>Graduates 2025</T>
    <path d="M22 113H94" stroke={C.dim} opacity="0.5" strokeWidth="2" />
    <g transform="translate(22 113)">
      <Move linear keys={[[0, { x: 0 }], [1.9, { x: 0 }], [5.8, { x: 34 }], [6.2, { x: 34 }], [6.2, { x: 0 }], [6.6, { x: 0 }], [11, { x: 38 }], [12.95, { x: 38 }], [12.95, { x: 0 }]]}>
        <circle r="3" fill={C.ink} />
      </Move>
    </g>
    <path d="M36 128v10l-7-5zM80 128v10l7-5z" fill={C.dim} />
    <Icon playing={false} at={[[0, 1.7], [10.9, seconds]]} />
    <Icon playing at={[[1.7, 10.9]]} />
    <T x={58} y={168} anchor="middle" size={10.5} c={C.dim}>TFT · SPI1</T>
    <T x={58} y={184} anchor="middle" size={10.5} c={C.dim}>STM32F401</T>

    {/* Remote, decoded on EXTI9 */}
    <T x={122} y={40} size={10.5} c={C.dim}>IR · PC9</T>
    {presses.map(({ from, to, code, name }) => (
      <On key={from} at={[[from, to]]}>
        <g transform="translate(184 43)">
          <path d={nec(code)} stroke={C.warn} strokeWidth="1.5" />
        </g>
        <T x={308} y={41} anchor="end" size={12} c={C.warn}>{code}</T>
        <T x={122} y={60} size={11} c={C.ink}>{name}</T>
      </On>
    ))}

    {/* What the master puts on the DAC */}
    <rect x="122" y="70" width="186" height="72" rx="5" fill={C.panel} stroke={C.line} />
    <path d="M122 107H308" stroke={C.line} strokeDasharray="2 4" />
    <g clipPath="url(#mp3-wave)">
      {songs.map((song, i) => (
        <On key={i} at={i ? [[6.2, seconds]] : [[0, 6.2]]}>
          <Move
            linear
            keys={((): Key[] => {
              const [from, to] = PLAY[i];
              const x = HEAD - 40 * STEP;
              return [[from, { x }], [to, { x: x - (to - from) * RATE * STEP }]];
            })()}
          >
            <path d={wave(song)} stroke={i ? C.go : C.teal} strokeWidth="1.5" />
          </Move>
        </On>
      ))}
      <rect x={HEAD} y="71" width="60" height="70" fill={C.panel} opacity="0.72" />
    </g>
    <path d={`M${HEAD} 70V142`} stroke={C.ink} />
    <T x={122} y={161} size={10.5} c={C.dim}>PC7–PC0</T>
    <Bits x={172} y={151} w={13} h={13} bits={bits} />
    <Say x={308} y={161} anchor="end" size={11.5} at={[0, ...ticks].map((t) => [t, `0x${sampleAt(t).toString(16).padStart(2, "0")}`])} />

    {/* USART3 to the slave */}
    <path d="M308 178H112V160" stroke={C.line} strokeWidth="1.5" />
    <T x={122} y={193} size={10.5} c={C.dim}>USART3 9600</T>
    {presses.map(({ from, to, letter }) => (
      <g key={from}>
        <Packet path={[[300, 178], [112, 178], [112, 158]]} at={[[from + 0.25, from + 0.95]]} c={C.warn} />
        <On at={[[from + 0.2, to]]}>
          <T x={308} y={193} anchor="end" size={11.5} c={C.warn}>{letter}</T>
        </On>
      </g>
    ))}
  </Stage>
);

export default Scene;
