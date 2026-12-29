import { Head } from "../parts";
import { C, Move, On, Say, Stage, T, Tint, type Key, type Span } from "../stage";

/* The yearbook as the current code has it (lib/copy.ts and lib/schema.ts): Boys and
   Girls campus tabs, a "Department · Class year · Track" filter that closes the
   grid up around what is left, and a new profile that shows only after an admin
   approves it. No real student is drawn. */
export const seconds = 15;

const GIRLS = 3;
const FILTER = 5.8;
const PENDING = 8.6;
const APPROVE = 10.8;
const END = 14.6;
const COLS = 5;
const cell = (i: number) => ({ x: 12 + (i % COLS) * 60, y: 82 + Math.floor(i / COLS) * 56 });
const tones = [C.teal, C.go, C.warn, "#a78bfa", "#7aa2f7"];
/* Which cards the filter keeps, in order. */
const kept = [1, 2, 5, 7];

const Card = ({ tone }: { tone: string }) => (
  <>
    <rect width="54" height="50" rx="6" fill={C.panel} stroke={C.line} />
    <path d="M6 0H48a6 6 0 0 1 6 6V14H0V6a6 6 0 0 1 6 -6" fill={tone} fillOpacity="0.22" />
    <circle cx="27" cy="16" r="9" fill={C.bg} stroke={tone} strokeWidth="1.5" />
    <circle cx="27" cy="13.5" r="3" fill={tone} />
    <path d="M21.5 21a6 5 0 0 1 11 0" fill={tone} />
    <path d="M13 34H41" stroke={C.ink} strokeWidth="3" opacity="0.75" />
    <path d="M18 42H36" stroke={C.dim} strokeWidth="2.5" />
  </>
);

const Scene = () => (
  <Stage seconds={seconds} still={12.4}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "yearbook"], [FILTER, "filter"], [PENDING, "new profile"], [APPROVE, "approved"], [END, "yearbook"]]} />}>
      EECE-Azhar
    </Head>

    {/* campus tabs and search */}
    <rect x="12" y="30" width="112" height="22" rx="11" fill={C.board} />
    <Move keys={[[GIRLS, { x: 0 }], [GIRLS + 0.35, { x: 56 }], [END, { x: 56 }], [END + 0.3, { x: 0 }]]}>
      <rect x="13" y="31" width="54" height="20" rx="10" fill={C.teal} />
    </Move>
    <Tint at={[[0, C.bg], [GIRLS + 0.15, C.dim], [END + 0.15, C.bg]]}>
      <T x={40} y={45.5} anchor="middle" size={11.5} label c="currentColor">Boys</T>
    </Tint>
    <Tint at={[[0, C.dim], [GIRLS + 0.15, C.bg], [END + 0.15, C.dim]]}>
      <T x={96} y={45.5} anchor="middle" size={11.5} label c="currentColor">Girls</T>
    </Tint>
    <rect x="134" y="30" width="174" height="22" rx="11" fill={C.panel} stroke={C.line} />
    <circle cx="147" cy="40" r="4" stroke={C.dim} strokeWidth="1.5" />
    <path d="M150 43l3.5 3.5" stroke={C.dim} strokeWidth="1.5" />
    <T x={160} y={45} size={10.5} c={C.dim}>Search by name…</T>
    {["Department", "Class year", "Track"].map((name, i) => {
      const x = [12, 98, 180][i];
      const w = [80, 76, 48][i];
      return (
        <g key={name}>
          <rect x={x} y="58" width={w} height="17" rx="8.5" stroke={C.line} />
          {i === 0 && (
            <On at={[[FILTER, END]]}>
              <rect x={x} y="58" width={w} height="17" rx="8.5" fill={C.teal} fillOpacity="0.25" stroke={C.teal} />
            </On>
          )}
          <T x={x + w / 2} y={70} anchor="middle" size={10.5} c={C.ink}>{name}</T>
        </g>
      );
    })}
    <Say x={308} y={70} anchor="end" size={10.5} c={C.dim} at={[[0, ""], [FILTER + 0.5, "EECE"], [END, ""]]} />

    {/* boys */}
    <On at={[[0, GIRLS], [END, seconds]]}>
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={`translate(${cell(i).x} ${cell(i).y})`}>
          <Card tone={tones[(i * 2) % 5]} />
        </g>
      ))}
    </On>
    {/* girls, then only the department asked for */}
    <On at={[[GIRLS + 0.15, END]]}>
      {Array.from({ length: 9 }, (_, i) => {
        const slot = kept.indexOf(i);
        const keys: Key[] =
          slot < 0
            ? [[FILTER, { ...cell(i), o: 1 }], [FILTER + 0.3, { o: 0 }]]
            : [[FILTER + 0.25, { ...cell(i), o: 1 }], [FILTER + 0.85, { ...cell(slot) }]];
        return (
          <Move key={i} keys={keys}>
            <Card tone={tones[(i * 3 + 1) % 5]} />
          </Move>
        );
      })}
    </On>

    {/* a new profile waits for the admin */}
    <On at={[[PENDING, END]]}>
      <Move keys={[[PENDING, { x: 12, y: 138, o: 0 }], [PENDING + 0.4, { o: 1 }], [APPROVE, { x: 12, y: 138 }], [APPROVE + 0.7, { ...cell(4) }]]}>
        <Card tone={C.go} />
        <On at={[[PENDING, APPROVE]]}>
          <rect width="54" height="50" rx="6" fill={C.bg} fillOpacity="0.55" stroke={C.warn} strokeDasharray="4 3" />
        </On>
        <On at={[[APPROVE + 0.7, APPROVE + 1.7]]}>
          <rect x="-2.5" y="-2.5" width="59" height="55" rx="8" stroke={C.go} strokeWidth="2" />
        </On>
      </Move>
      <On at={[[PENDING + 0.4, APPROVE + 0.6]]}>
        <T x={78} y={156} size={11} c={C.warn}>waiting for approval</T>
        <rect x="78" y="164" width="66" height="19" rx="5" fill={C.board} stroke={C.line} />
        <T x={111} y={177.5} anchor="middle" size={11}>Approve</T>
      </On>
      <On at={[[APPROVE - 0.3, APPROVE + 0.6] as Span]}>
        <rect x="78" y="164" width="66" height="19" rx="5" fill={C.go} fillOpacity="0.4" stroke={C.go} />
      </On>
      <Move keys={[[PENDING + 0.9, { x: 230, y: 186, o: 0 }], [PENDING + 1.2, { o: 1 }], [APPROVE - 0.4, { x: 122, y: 176 }], [APPROVE + 0.6, { x: 122, y: 176, o: 1 }], [APPROVE + 1, { o: 0 }]]}>
        <path d="M0 0l3 12l3 -4.5l5 -1z" fill={C.ink} stroke={C.bg} />
      </Move>
    </On>
  </Stage>
);

export default Scene;
