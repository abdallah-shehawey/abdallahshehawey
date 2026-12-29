import { Fragment } from "react";
import { Head, Window } from "../parts";
import { C, Move, On, Say, Stage, T, Tint, type Key, type Span } from "../stage";

/* The Electron client: several accounts, a native banner with the tray count, five
   of its themes in their real colours, Ctrl+Alt+P to blur and Ctrl+Alt+L to lock
   (the passcode is hashed with 100,000 rounds of PBKDF2). The chats are made up. */
export const seconds = 15;

const themes = [
  { name: "oled", bg: "#000000", accent: "#00a884", from: 0 },
  { name: "nord", bg: "#2e3440", accent: "#88c0d0", from: 5.2 },
  { name: "dracula", bg: "#282a36", accent: "#bd93f9", from: 6.4 },
  { name: "tokyonight", bg: "#1a1b26", accent: "#7aa2f7", from: 7.6 },
  { name: "catppuccin", bg: "#1e1e2e", accent: "#89b4fa", from: 8.8 },
];
const END = 14.6;
const paint = (key: "bg" | "accent"): [number, string][] => [...themes.map((t): [number, string] => [t.from, t[key]]), [END, themes[0][key]]];
const NOTE: Span = [1.2, 4];
const SWITCH = 3.2;
const LOCK: Span = [10.6, 14];
const BLUR: Span = [9.8, 10.6];

const chats = [
  { y: 0, w: 48 }, { y: 24, w: 38 }, { y: 48, w: 52 }, { y: 72, w: 42 }, { y: 96, w: 46 },
];

const Scene = () => (
  <Stage seconds={seconds} still={7}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "account 1"], [SWITCH, "account 2"], ...themes.slice(1).map((t): [number, string] => [t.from, `theme: ${t.name}`]), [BLUR[0], "Ctrl+Alt+P"], [LOCK[0], "Ctrl+Alt+L"], [LOCK[1], "account 1"]]} />}>
      Electron · Linux
    </Head>
    <Window x={12} y={28} w={296} h={164} />
    <Tint at={paint("bg")}>
      <path d="M12.5 42.5H307.5V187a4.5 4.5 0 0 1-4.5 4.5H17a4.5 4.5 0 0 1-4.5-4.5Z" fill="currentColor" />
    </Tint>
    <path d="M44 42V192M140 42V192" stroke="#ffffff" strokeOpacity="0.12" />

    <Tint at={paint("accent")}>
      {/* accounts */}
      <Move keys={[[SWITCH, { y: 0 }], [SWITCH + 0.4, { y: 30 }], [LOCK[1], { y: 30 }], [LOCK[1] + 0.4, { y: 0 }]]}>
        <rect x="15" y="50" width="26" height="26" rx="8" fill="currentColor" fillOpacity="0.28" />
      </Move>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="28" cy={63 + i * 30} r="8" fill="currentColor" fillOpacity={i === 2 ? 0.2 : 0.65} />
      ))}
      <T x={28} y={67} anchor="middle" size={10.5}>1</T>
      <T x={28} y={97} anchor="middle" size={10.5}>2</T>
      <T x={28} y={127} anchor="middle" size={10.5}>+</T>
      <On at={[[NOTE[0], SWITCH]]}>
        <circle cx="36" cy="85" r="5.5" fill={C.stop} />
        <T x={36} y={88.5} anchor="middle" size={9.5}>1</T>
      </On>

      {/* chat list */}
      {chats.map(({ y, w }, i) => (
        <g key={y} transform={`translate(50 ${50 + y})`}>
          <circle cx="8" cy="9" r="7" fill="currentColor" fillOpacity={0.55 - i * 0.08} />
          <path d={`M20 6H${20 + w * 0.7}`} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="3" />
          <path d={`M20 13H${20 + w}`} stroke="#ffffff" strokeOpacity="0.22" strokeWidth="3" />
        </g>
      ))}
      <On at={[[1.2, SWITCH]]}>
        <circle cx="131" cy="59" r="4" fill="currentColor" />
      </On>

      {/* the open chat, right to left where the words are */}
      <On at={[[0, SWITCH], [LOCK[1], seconds]]}>
        <rect x="150" y="52" width="88" height="22" rx="7" fill="#ffffff" fillOpacity="0.12" />
        <T x={230} y={67} size={11.5} label rtl>جربت النسخة؟</T>
        <rect x="196" y="82" width="102" height="22" rx="7" fill="currentColor" fillOpacity="0.45" />
        <T x={290} y={97} size={11.5} label rtl>أيوه على Fedora</T>
      </On>
      <On at={[[SWITCH, LOCK[0]]]}>
        <rect x="150" y="52" width="112" height="22" rx="7" fill="#ffffff" fillOpacity="0.12" />
        <T x={254} y={67} size={11.5} label rtl>rpm ولا deb؟</T>
        <rect x="222" y="82" width="76" height="22" rx="7" fill="currentColor" fillOpacity="0.45" />
        <T x={290} y={97} size={11.5} label rtl>الاتنين</T>
        <On at={[[4.2, LOCK[0]]]}>
          <rect x="150" y="112" width="82" height="22" rx="7" fill="#ffffff" fillOpacity="0.12" />
          <T x={224} y={127} size={11.5} label rtl>تمام، شكراً</T>
        </On>
      </On>
      <rect x="150" y="166" width="124" height="18" rx="9" fill="#ffffff" fillOpacity="0.1" />
      <circle cx="288" cy="175" r="9" fill="currentColor" />
      <path d="M284.5 171l8 4l-8 4l1.5-4z" fill="#ffffff" />
      {/* theme swatches */}
      <On at={[[themes[1].from - 0.6, BLUR[0]]]}>
        <rect x="150" y="141" width="150" height="20" rx="6" fill="#000000" fillOpacity="0.4" />
        {themes.map(({ name, accent, bg, from }, i) => (
          <Fragment key={name}>
            <rect x={157 + i * 28} y="145" width="23" height="12" rx="4" fill={bg} stroke={accent} strokeWidth="1.5" />
            <On at={[[from, themes[i + 1]?.from ?? BLUR[0]]]}>
              <rect x={157 + i * 28} y="145" width="23" height="12" rx="4" fill={accent} />
            </On>
          </Fragment>
        ))}
      </On>
    </Tint>

    {/* native banner */}
    <Move keys={((): Key[] => [[NOTE[0], { x: 0, y: -34, o: 0 }], [NOTE[0] + 0.35, { y: 0, o: 1 }], [NOTE[1] - 0.3, { y: 0, o: 1 }], [NOTE[1], { o: 0 }]])()}>
      <rect x="170" y="32" width="134" height="34" rx="7" fill="hsl(220 15% 17%)" stroke={C.dim} />
      <circle cx="184" cy="49" r="7" fill={C.go} />
      <T x={196} y={46} size={10.5} label>Account 2</T>
      <T x={296} y={59.5} size={10.5} c={C.dim} label rtl>رسالة جديدة</T>
    </Move>

    {/* privacy blur, then the lock screen */}
    <On at={[BLUR]}>
      <rect x="140" y="43" width="167" height="118" fill="#1e1e2e" />
      {[52, 82, 112].map((y, i) => (
        <rect key={y} x={i === 1 ? 210 : 150} y={y} width={i === 1 ? 88 : 96} height="22" rx="7" fill="#89b4fa" opacity="0.12" />
      ))}
      <T x={223} y={152} anchor="middle" size={11} c="#89b4fa">blurred</T>
    </On>
    <On at={[LOCK]}>
      <path d="M12.5 42.5H307.5V187a4.5 4.5 0 0 1-4.5 4.5H17a4.5 4.5 0 0 1-4.5-4.5Z" fill="#1e1e2e" />
      <g transform="translate(160 84)" stroke="#89b4fa" strokeWidth="2.5">
        <rect x="-15" y="-2" width="30" height="23" rx="5" fill="#89b4fa" fillOpacity="0.25" />
        <path d="M-9 -2v-7a9 9 0 0 1 18 0v7" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={133 + i * 18} cy="126" r="5" stroke="#89b4fa" />
          <On at={[[11.4 + i * 0.3, LOCK[1]]]}>
            <circle cx={133 + i * 18} cy="126" r="5" fill="#89b4fa" />
          </On>
        </g>
      ))}
      <Say x={160} y={156} anchor="middle" size={11} c="#a6adc8" at={[[0, "passcode"], [12.7, "PBKDF2, 100,000 rounds"]]} />
    </On>
  </Stage>
);

export default Scene;
