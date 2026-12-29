import { Chip, Head } from "../parts";
import { spin } from "../people";
import { C, Move, On, Packet, Say, Stage, T, type Key, type Span } from "../stage";

/* No public code for this one: sensors on an ESP32, a cloud service and a screen,
   which is what the card says. The lines on the screen have no numbers because
   there are no published readings. */
export const seconds = 14;

const RAIN: Span = [5, 9.6];
const uploads = Array.from({ length: 7 }, (_, i) => 0.6 + i * 1.9);

const cloud = "M-22 8a9 9 0 0 1 1-18a13 13 0 0 1 25-3a10 10 0 0 1 15 10a6 6 0 0 1 0 11z";

const Scene = () => (
  <Stage seconds={seconds} still={7}>
    <clipPath id="weather-sky">
      <rect x="12" y="30" width="136" height="158" rx="6" />
    </clipPath>
    <clipPath id="weather-screen">
      <rect x="214" y="118" width="88" height="60" />
    </clipPath>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "sun"], [3.2, "wind"], [RAIN[0], "rain"], [RAIN[1], "clearing"], [12, "sun"]]} />}>
      ESP32 weather station
    </Head>

    {/* outside */}
    <g clipPath="url(#weather-sky)">
      <rect x="12" y="30" width="136" height="158" fill="hsl(200 45% 14%)" />
      <Move keys={[[3, { o: 0 }], [5, { o: 0.6 }], [9.6, { o: 0.6 }], [12, { o: 0 }]]}>
        <rect x="12" y="30" width="136" height="158" fill="hsl(220 25% 7%)" />
      </Move>
      <g transform="translate(118 56)">
        <circle r="12" fill={C.warn} />
        <Move linear keys={spin([[0, seconds, 1 / seconds]])}>
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M0 -16V-21" transform={`rotate(${i * 45})`} stroke={C.warn} strokeWidth="2" />
          ))}
        </Move>
      </g>
      <Move keys={[[2.6, { x: -30, y: 62 }], [5, { x: 104, y: 62 }], [9.6, { x: 104, y: 62 }], [12, { x: 200, y: 62 }]]}>
        <path d={cloud} fill="hsl(215 15% 40%)" />
      </Move>
      <Move keys={[[3.2, { x: -40, y: 74 }], [5.4, { x: 62, y: 74 }], [9.8, { x: 62, y: 74 }], [12.4, { x: 200, y: 74 }]]}>
        <path d={cloud} fill="hsl(215 15% 52%)" />
      </Move>
      <On at={[RAIN]}>
        {[0, 1, 2].map((row) => (
          <Move
            key={row}
            linear
            keys={Array.from({ length: 8 }, (_, n) => RAIN[0] + n * 0.58 + row * 0.19).flatMap((from): Key[] => [
              [from, { y: 84, o: 0.9 }],
              [from + 0.56, { y: 176, o: 0.9 }],
              [from + 0.57, { o: 0 }],
            ])}
          >
            <path d={Array.from({ length: 7 }, (_, i) => `M${40 + i * 14 + row * 5} 0l-2 8`).join("")} stroke={C.teal} strokeWidth="1.5" />
          </Move>
        ))}
      </On>
      <path d="M12 176H148V190H12Z" fill="hsl(150 30% 16%)" />

      {/* mast: wind cups, rain cup, thermometer */}
      <path d="M62 176V104M46 112H78" stroke={C.ink} strokeWidth="2.5" />
      <g transform="translate(62 102) scale(1 0.42)">
        <Move linear keys={spin([[0, 3, 0.4], [3, 5, 1.2], [5, 9.6, 2], [9.6, 12, 1], [12, 14, 0.4]])}>
          {[0, 120, 240].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M0 0V-16" stroke={C.ink} strokeWidth="2" />
              <circle cy="-19" r="5" fill={C.panel} stroke={C.ink} strokeWidth="2" />
            </g>
          ))}
        </Move>
      </g>
      <path d="M41 112h10l-2 12h-6z" fill={C.panel} stroke={C.teal} />
      <rect x="75" y="110" width="6" height="22" rx="3" fill={C.panel} stroke={C.stop} />
      <g transform="translate(78 130)">
        <Move keys={[[3, { sy: 1 }], [6, { sy: 0.45 }], [9.6, { sy: 0.45 }], [13, { sy: 1 }]]}>
          <path d="M0 0V-16" stroke={C.stop} strokeWidth="2.5" />
        </Move>
      </g>
      <Chip x={88} y={142} w={50} h={28} pins={3} name="ESP32" />
      <path d="M62 156H83" stroke={C.dim} strokeWidth="1.5" />
    </g>
    <rect x="12" y="30" width="136" height="158" rx="6" stroke={C.line} />

    {/* up to the cloud, down to the screen */}
    <path d="M143 156H176V78H214" stroke={C.line} strokeWidth="1.5" strokeDasharray="3 4" />
    <path d="M258 90V108" stroke={C.line} strokeWidth="1.5" strokeDasharray="3 4" />
    {uploads.map((from) => (
      <g key={from}>
        <Packet path={[[143, 156], [176, 156], [176, 78], [222, 78]]} at={[[from, from + 1]]} />
        <Packet path={[[258, 88], [258, 110]]} at={[[from + 1.1, from + 1.4]]} c={C.go} />
      </g>
    ))}
    <g transform="translate(258 70) scale(1.35)">
      <path d={cloud} fill={C.panel} stroke={C.teal} />
      <T x={-2} y={4} anchor="middle" size={8.6} label>Cloud</T>
    </g>

    <rect x="208" y="112" width="100" height="72" rx="6" fill={C.panel} stroke={C.go} strokeOpacity="0.6" />
    <g clipPath="url(#weather-screen)">
      <Move linear keys={[[0, { x: 0 }], [seconds, { x: -88 }]]}>
        {[0, 88].map((x) => (
          <g key={x} transform={`translate(${x} 0)`} strokeWidth="1.8">
            <path d="M214 130C230 128 238 126 246 132C256 142 270 142 278 138C290 130 296 130 302 130" stroke={C.stop} />
            <path d="M214 164C232 164 238 160 246 150C256 144 268 146 280 156C290 164 296 164 302 164" stroke={C.teal} />
            <path d="M214 172L224 170L232 173L242 162L250 168L258 158L268 166L276 160L286 170L294 171L302 172" stroke={C.warn} />
          </g>
        ))}
      </Move>
    </g>
    {uploads.map((from) => (
      <On key={from} at={[[from + 1.4, from + 1.7]]}>
        <rect x="208" y="112" width="100" height="72" rx="6" stroke={C.go} strokeWidth="2" />
      </On>
    ))}
  </Stage>
);

export default Scene;
