import { Head, Window } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Tint, Type, type Span } from "../stage";

/* One folder per package, built once for three families. The names, version and
   steps are the repo's: packages/vidtime with its metadata.env goes through
   build.sh, make-repo.sh signs the metadata with GPG, GitHub Pages serves it, and
   dnf, apt or pacman install it. */
export const seconds = 15;

const formats = [
  { name: "rpm", y: 34, c: C.teal },
  { name: "deb", y: 66, c: C.stop },
  { name: "arch", y: 98, c: "#a78bfa" },
];
const BUILD = 1.6;
const SIGN = 4.4;
const SERVE = 6.4;
const TYPE = 8;
const installs = [
  { cmd: "sudo dnf install vidtime", from: TYPE, to: 10.2 },
  { cmd: "sudo apt install vidtime", from: 10.2, to: 12.3 },
  { cmd: "sudo pacman -S vidtime", from: 12.3, to: 14.6 },
];

const Scene = () => (
  <Stage seconds={seconds} still={6}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "one source"], [BUILD, "build.sh"], [SIGN, "make-repo.sh"], [SERVE, "GitHub Pages"], [TYPE, "installed"], [14.6, "one source"]]} />}>
      shinux-repo
    </Head>

    {/* the package folder */}
    <rect x="12" y="36" width="104" height="82" rx="6" fill={C.panel} stroke={C.line} />
    <path d="M12 42V32a3 3 0 0 1 3-3h22l6 7" stroke={C.line} fill={C.panel} />
    <T x={20} y={54} size={10.5} c={C.dim}>packages/</T>
    <T x={20} y={70} size={11}>vidtime/</T>
    <T x={20} y={88} size={10.5} c={C.warn}>metadata.env</T>
    <Say x={20} y={106} size={10.5} c={C.dim} at={[[0, "VERSION=1.2.0"]]} />

    <path d="M116 77H136M136 47V111M136 47H156M136 79H156M136 111H156" stroke={C.line} strokeWidth="1.5" />
    {formats.map(({ name, y, c }, i) => {
      const at = BUILD + i * 0.7;
      return (
        <g key={name}>
          <Packet path={[[116, 77], [136, 77], [136, y + 13], [156, y + 13]]} at={[[at, at + 0.7]]} c={c} />
          <Tint at={[[0, C.line], [at + 0.7, c], [14.7, C.line]]}>
            <path d={`M158 ${y + 6}l6 -6h34v26h-40z`} fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
          </Tint>
          <T x={179} y={y + 17.5} anchor="middle" size={11.5}>{name}</T>
          {/* signature */}
          <On at={[[SIGN + i * 0.35, 14.7]]}>
            <circle cx="203" cy={y + 24} r="7" fill={C.bg} stroke={C.go} strokeWidth="1.5" />
            <path d={`M200 ${y + 24}l2.2 2.2l4-4.5`} stroke={C.go} strokeWidth="1.5" />
          </On>
          <path d={`M212 ${y + 13}H226V79H238`} stroke={C.line} strokeWidth="1.5" />
          <Packet path={[[212, y + 13], [226, y + 13], [226, 79], [240, 79]]} at={[[SERVE + i * 0.3, SERVE + i * 0.3 + 0.7]]} c={c} />
        </g>
      );
    })}
    <On at={[[SIGN, SERVE]]}>
      <T x={180} y={139} anchor="middle" size={10.5} c={C.go}>GPG signed</T>
    </On>

    {/* where it is served from */}
    <rect x="240" y="38" width="68" height="78" rx="6" fill={C.panel} stroke={C.teal} strokeOpacity="0.6" />
    <T x={274} y={54} anchor="middle" label size={11}>Pages</T>
    <path d="M240 60H308" stroke={C.line} />
    {formats.map(({ name, c }, i) => (
      <On key={name} at={[[SERVE + i * 0.3 + 0.7, 14.7]]}>
        <rect x="249" y={66 + i * 16} width="50" height="11" rx="2.5" fill={c} fillOpacity="0.3" stroke={c} />
      </On>
    ))}

    {/* the other end */}
    <Window x={12} y={144} w={296} h={48} />
    <T x={20} y={171} c={C.go}>$</T>
    {installs.map(({ cmd, from, to }) => (
      <g key={cmd}>
        <Type x={32} y={171} text={cmd} from={from} to={to} cps={26} />
        <On at={[[from + 1.05, to] as Span]}>
          <g transform="translate(20 182)">
            <path d="M0 0H176" stroke={C.board} strokeWidth="5" />
            <Move linear keys={[[from + 1.05, { sx: 0 }], [from + 1.6, { sx: 1 }]]}>
              <path d="M0 0H176" stroke={C.go} strokeWidth="5" />
            </Move>
          </g>
        </On>
        <On at={[[from + 1.6, to] as Span]}>
          <T x={300} y={186} anchor="end" size={11} c={C.go}>vidtime 1.2.0</T>
        </On>
      </g>
    ))}
    <On at={[[0, TYPE]]}>
      <T x={32} y={171} c={C.dim}>curl … install.sh | sudo sh</T>
    </On>
  </Stage>
);

export default Scene;
