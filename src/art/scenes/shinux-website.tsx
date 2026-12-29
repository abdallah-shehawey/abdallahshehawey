import { Head, Window } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Tint, Type, type Span } from "../stage";

/* First an article: Markdown on the left becomes a page with highlighted code and
   a table of contents. Then a question: it waits as pending, is published, then
   answered, and the questions_public view gives readers "Anonymous user" and no
   author_id. The Docker lines are from the site's own tutorial. */
export const seconds = 16;

const ASK = 7.4;
const END = 15.6;
const ARTICLE: Span[] = [[0, ASK], [END, seconds]];
const source = [
  { text: "# Docker", from: 0.3, c: C.teal },
  { text: "## Networking", from: 1.1, c: C.teal },
  { text: "```bash", from: 2.1, c: C.dim },
  { text: "docker network ls", from: 2.7, c: C.ink },
  { text: "```", from: 3.9, c: C.dim },
  { text: "## Compose", from: 4.4, c: C.teal },
];
const statuses = [
  { name: "pending", from: ASK + 1.6, c: C.warn },
  { name: "published", from: ASK + 3.6, c: C.teal },
  { name: "answered", from: ASK + 5.6, c: C.go },
];

const Scene = () => (
  <Stage seconds={seconds} still={6.2}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "article"], [ASK, "question"], [END, "article"]]} />}>
      shinux
    </Head>

    <On at={ARTICLE}>
      <Window x={12} y={30} w={138} h={160} title="docker.md" />
      {source.map(({ text, from, c }, i) => (
        <Type key={text + i} x={20} y={62 + i * 19} size={10.5} c={c} text={text} from={from} to={END} cps={18} />
      ))}
      <path d="M154 110H166M162 106l4 4l-4 4" stroke={C.dim} strokeWidth="1.5" />

      <Window x={170} y={30} w={138} h={160} />
      <On at={[[0.9, ASK]]}>
        <T x={180} y={65} size={15} label>Docker</T>
      </On>
      <On at={[[1.9, ASK]]}>
        <T x={180} y={85} size={12} label c={C.teal}>Networking</T>
        <path d="M180 94H252M180 101H240" stroke={C.board} strokeWidth="3.5" />
      </On>
      <On at={[[2.2, ASK]]}>
        <rect x="178" y="109" width="122" height="20" rx="3" fill={C.board} />
      </On>
      <On at={[[4, ASK]]}>
        <T x={184} y={122.5} size={10} c={C.go}>docker</T>
        <T x={226} y={122.5} size={10} c="#7aa2f7">network</T>
        <T x={274} y={122.5} size={10} c={C.ink}>ls</T>
      </On>
      <On at={[[5.1, ASK]]}>
        <T x={180} y={149} size={12} label c={C.teal}>Compose</T>
        <path d="M180 159H250M180 166H258M180 173H230" stroke={C.board} strokeWidth="3.5" />
      </On>
      {/* table of contents */}
      {[1.9, 5.1].map((from, i) => (
        <On key={from} at={[[from, ASK]]}>
          <path d={`M272 ${77 + i * 9}H300`} stroke={C.dim} strokeWidth="3" />
        </On>
      ))}
      <On at={[[1.9, ASK]]}>
        <Move keys={[[5.1, { y: 0 }], [5.6, { y: 9 }]]}>
          <path d="M267 74v6" stroke={C.teal} strokeWidth="2.5" />
          <path d="M272 77H300" stroke={C.teal} strokeWidth="3" />
        </Move>
      </On>
    </On>

    <On at={[[ASK, END]]}>
      <rect x="12" y="32" width="146" height="54" rx="6" fill={C.panel} stroke={C.line} />
      <Type x={20} y={49} size={11} text="How do I enable" from={ASK + 0.2} to={END} cps={26} />
      <Type x={20} y={64} size={11} text="hibernate?" from={ASK + 0.8} to={END} cps={26} />
      <On at={[[ASK + 1.2, END]]}>
        <rect x="20" y="71" width="9" height="9" rx="2" fill={C.teal} fillOpacity="0.3" stroke={C.teal} />
        <path d="M22 75.5l2 2l4-4.5" stroke={C.teal} strokeWidth="1.5" />
        <T x={34} y={79.5} size={10} c={C.dim}>ask anonymously</T>
      </On>

      {/* the table keeps the author, the public view does not */}
      <path d="M85 86V104M85 146V156H176V120H190" stroke={C.line} strokeWidth="1.5" />
      <Packet path={[[85, 86], [85, 104]]} at={[[ASK + 1.3, ASK + 1.7]]} />
      <rect x="12" y="104" width="146" height="42" rx="6" fill={C.panel} stroke={C.line} />
      <T x={20} y={120} size={10.5} c={C.dim}>questions</T>
      <T x={20} y={137} size={10.5}>author_id</T>
      <On at={[[ASK + 1.7, END]]}>
        <T x={150} y={137} size={10.5} anchor="end" c={C.warn}>7c1e-…</T>
      </On>
      <Packet path={[[85, 146], [85, 156], [176, 156], [176, 120], [190, 120]]} at={[[ASK + 3, ASK + 3.6], [ASK + 5, ASK + 5.6]]} c={C.go} />

      <rect x="190" y="32" width="118" height="158" rx="6" fill={C.panel} stroke={C.teal} strokeOpacity="0.6" />
      <T x={199} y={48} size={9.8} c={C.dim}>questions_public</T>
      <On at={[[ASK + 3.6, END]]}>
        <T x={199} y={68} size={11} label>Anonymous user</T>
        <path d="M200 78H290M200 86H262" stroke={C.dim} strokeWidth="3.5" opacity="0.6" />
        <T x={199} y={107} size={10} c={C.dim}>author_id: null</T>
      </On>
      <On at={[[ASK + 5.6, END]]}>
        <rect x="198" y="118" width="102" height="62" rx="5" fill={C.go} fillOpacity="0.12" stroke={C.go} strokeOpacity="0.6" />
        <path d="M206 131H288M206 140H276M206 149H284" stroke={C.go} strokeWidth="3.5" opacity="0.6" />
        <rect x="206" y="157" width="80" height="14" rx="3" fill={C.board} />
      </On>

      {statuses.map(({ name, from, c }, i) => (
        <Tint key={name} at={[[0, C.line], [from, c], [statuses[i + 1]?.from ?? END, C.line]]}>
          <circle cx={[15, 68, 134][i]} cy="177" r="3.5" fill="currentColor" />
          <T x={[22, 75, 141][i]} y={180.5} size={9.8} c="currentColor">{name}</T>
        </Tint>
      ))}
    </On>
  </Stage>
);

export default Scene;
