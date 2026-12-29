import { Head, Window } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Type } from "../stage";

/* The image paste that WebKitGTK does not do by itself. The page's paste event
   comes in empty, so the page asks C (whatsappPaste), C takes the picture from the
   GTK clipboard, sends it back as base64 and __whatsappPasteImage puts it in the
   chat. The sizes are the README's: about 120 KB against 245 MB. */
export const seconds = 14;

const Photo = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect width="48" height="34" rx="3" fill="hsl(200 55% 30%)" stroke={C.ink} strokeOpacity="0.5" />
    <circle cx="37" cy="9" r="4" fill={C.warn} />
    <path d="M2 32L16 14L26 26L33 18L46 32Z" fill={C.go} />
  </g>
);

const Scene = () => (
  <Stage seconds={seconds} still={7.6}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "Ctrl+V"], [1.6, "event is empty"], [3.2, "ask C"], [5, "base64"], [8, "pasted"], [13.6, "Ctrl+V"]]} />}>
      GTK4 + WebKitGTK, in C
    </Head>

    {/* the page */}
    <Window x={12} y={29} w={132} h={118} title="WebKit page" />
    <rect x="20" y="126" width="116" height="15" rx="7" fill={C.board} />
    <rect x="20" y="50" width="54" height="13" rx="5" fill={C.board} />
    <On at={[[8, 13.6]]}>
      <rect x="74" y="68" width="62" height="50" rx="6" fill={C.go} fillOpacity="0.25" stroke={C.go} />
    </On>
    <Move keys={[[7.2, { x: 180, y: 84, s: 0.5, o: 0 }], [7.3, { o: 1 }], [8.1, { x: 81, y: 74, s: 1, o: 1 }], [13.4, { o: 1 }], [13.7, { o: 0 }]]}>
      <Photo x={0} y={0} />
    </Move>
    <On at={[[8.3, 13.6]]}>
      <path d="M122 113l2.5 2.5l5-5.5" stroke={C.teal} strokeWidth="1.5" />
    </On>
    {/* keys */}
    <On at={[[0.4, 1.4]]}>
      <rect x="44" y="82" width="30" height="20" rx="4" fill={C.teal} fillOpacity="0.3" stroke={C.teal} />
      <T x={59} y={96} anchor="middle" size={11}>Ctrl</T>
      <rect x="80" y="82" width="20" height="20" rx="4" fill={C.teal} fillOpacity="0.3" stroke={C.teal} />
      <T x={90} y={96} anchor="middle" size={11}>V</T>
    </On>
    <On at={[[1.6, 7.9]]}>
      <T x={22} y={82} size={10.5} c={C.stop}>types = []</T>
      <T x={22} y={97} size={10.5} c={C.stop}>files = []</T>
    </On>

    {/* the C side */}
    <rect x="196" y="29" width="112" height="118" rx="6" fill={C.panel} stroke={C.teal} strokeOpacity="0.7" />
    <T x={252} y={45} anchor="middle" label size={11.5}>C process</T>
    <T x={252} y={62} anchor="middle" size={10.5} c={C.dim}>GTK clipboard</T>
    <Photo x={228} y={70} />
    <On at={[[4.1, 5.4]]}>
      <rect x="224" y="66" width="56" height="42" rx="5" stroke={C.warn} strokeWidth="2" />
    </On>
    <On at={[[5, 7.4]]}>
      <Type x={204} y={122} size={10.5} c={C.warn} text="iVBORw0KGgoAAAA" from={5} to={7.4} cps={14} />
      <Type x={204} y={136} size={10.5} c={C.warn} text="NSUhEUgAAAGQAAA" from={6} to={7.4} cps={14} />
    </On>

    {/* messages between them */}
    <path d="M146 78H192M188 74l4 4l-4 4" stroke={C.line} strokeWidth="1.5" />
    <path d="M192 104H146M150 100l-4 4l4 4" stroke={C.line} strokeWidth="1.5" />
    {[0, 0.35, 0.7].map((late) => (
      <Packet key={late} path={[[146, 78], [192, 78]]} at={[[3.2 + late, 3.9 + late]]} />
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <Packet key={i} path={[[192, 104], [146, 104]]} at={[[5.2 + i * 0.26, 5.9 + i * 0.26]]} c={C.warn}>
        <rect x="-3.5" y="-3.5" width="7" height="7" rx="1.5" fill={C.warn} />
      </Packet>
    ))}
    <Say x={160} y={163} anchor="middle" size={11.5} at={[[0, "paste event"], [3.2, "whatsappPaste"], [4.1, "read the picture"], [5, "send it back as base64"], [7.2, "__whatsappPasteImage()"], [10.6, "binary size"], [13.6, "paste event"]]} />

    {/* size against the Electron build */}
    <T x={12} y={180} size={10.5} c={C.teal}>120 KB</T>
    <rect x="62" y="173" width="1.5" height="8" fill={C.teal} />
    <T x={12} y={194} size={10.5} c={C.dim}>245 MB</T>
    <rect x="62" y="187" width="246" height="8" rx="2" fill={C.board} />
    <g transform="translate(62 187)">
      <Move keys={[[10.4, { sx: 0 }], [12.6, { sx: 1 }], [13.6, { sx: 1 }], [13.9, { sx: 0 }]]}>
        <rect width="246" height="8" rx="2" fill={C.dim} />
      </Move>
    </g>
  </Stage>
);

export default Scene;
