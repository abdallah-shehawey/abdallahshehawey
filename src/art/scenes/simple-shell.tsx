import { Head, Window } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Tint, Type, type Span } from "../stage";

/* micro_shell.c with the lid off: a line is cut into words, $x is swapped for its
   value, a redirection opens the file and dup2() puts it in place of stdout, then
   fork, execvp and waitpid. The last line asks for a program that isn't there. */
export const seconds = 16;

const lines = [
  { cmd: "x=out.txt", from: 0.3, to: 3 },
  { cmd: "ls > $x", from: 3, to: 9 },
  { cmd: "cat < $x", from: 9, to: 12.6 },
  { cmd: "blah", from: 12.6, to: 15.7 },
];
const RUN: Span = [6.2, 8.4];
const CAT: Span = [10.6, 12.2];
const LOST: Span = [13.7, 15];
const REDIRECT: Span = [5.4, 8.8];
const INPUT: Span = [10, 12.4];

const Scene = () => (
  <Stage seconds={seconds} still={7}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "variable"], [3, "strtok"], [4.6, "$x = out.txt"], [5.4, "dup2(fd, 1)"], [RUN[0], "fork + execvp"], [RUN[1], "waitpid"], [INPUT[0], "dup2(fd, 0)"], [CAT[0], "fork + execvp"], [CAT[1], "waitpid"], [LOST[0], "execvp failed"], [15.7, "variable"]]} />}>
      micro_shell.c
    </Head>

    <Window x={12} y={29} w={176} h={102} />
    {lines.map(({ cmd, from }, i) => {
      const y = [57, 72, 87, 113][i];
      return (
        <On key={cmd} at={[[from, 15.7]]}>
          <T x={19} y={y} size={10.5} c={C.go}>microshell&gt;</T>
          <Type x={94} y={y} size={10.5} text={cmd} from={from + 0.2} to={15.7} cps={9} />
        </On>
      );
    })}
    <On at={[[CAT[0] + 0.9, 15.7]]}>
      <T x={19} y={100} size={10.5} c={C.dim}>a.c  b.c  out.txt</T>
    </On>
    <On at={[[LOST[0] + 0.5, 15.7]]}>
      <T x={19} y={126} size={10.5} c={C.stop}>blah: command not found</T>
    </On>

    {/* the words of the line */}
    {[
      { words: ["ls", ">", "$x"], at: [4, 9] as Span },
      { words: ["cat", "<", "$x"], at: [9.7, 12.6] as Span },
    ].map(({ words, at }) => (
      <On key={words[0]} at={[at]}>
        {words.map((word, i) => (
          <g key={word}>
            <rect x={12 + i * 60} y="140" width="54" height="19" rx="4" fill={C.board} stroke={i === 0 ? C.teal : i === 1 ? C.warn : C.go} />
            {i < 2 ? (
              <T x={39 + i * 60} y={153.5} anchor="middle">{word}</T>
            ) : (
              <Say x={39 + i * 60} y={153.5} anchor="middle" size={10.5} at={[[0, word], [at[0] + 0.6, "out.txt"]]} />
            )}
          </g>
        ))}
      </On>
    ))}

    {/* file descriptors */}
    <rect x="198" y="29" width="110" height="66" rx="6" fill={C.panel} stroke={C.line} />
    <T x={253} y={43} size={10} anchor="middle" c={C.dim}>file descriptors</T>
    {["0", "1", "2"].map((fd, i) => (
      <g key={fd}>
        <Tint at={i === 1 ? [[0, C.teal], [REDIRECT[0], C.warn], [REDIRECT[1], C.teal]] : i === 0 ? [[0, C.teal], [INPUT[0], C.warn], [INPUT[1], C.teal]] : [[0, C.teal]]}>
          <T x={206} y={59 + i * 15} size={11} c="currentColor">{fd}</T>
          <path d={`M218 ${55 + i * 15}h16M230 ${52 + i * 15}l4 3l-4 3`} stroke="currentColor" />
          <Say
            x={242}
            y={59 + i * 15}
            size={11}
            c="currentColor"
            at={i === 1 ? [[0, "terminal"], [REDIRECT[0], "out.txt"], [REDIRECT[1], "terminal"]] : i === 0 ? [[0, "keyboard"], [INPUT[0], "out.txt"], [INPUT[1], "keyboard"]] : [[0, "terminal"]]}
          />
        </Tint>
      </g>
    ))}

    {/* parent and child */}
    {[{ at: RUN, name: "ls", c: C.go }, { at: CAT, name: "cat", c: C.go }, { at: LOST, name: "blah ?", c: C.stop }].map(({ at, name, c }) => (
      <g key={name}>
        <Move keys={[[at[0], { y: -38, o: 0 }], [at[0] + 0.1, { o: 1 }], [at[0] + 0.5, { y: 0, o: 1 }], [at[1] - 0.2, { o: 1 }], [at[1], { o: 0 }]]}>
          <path d="M253 132V146" stroke={c} strokeWidth="1.5" />
          <rect x="210" y="146" width="86" height="24" rx="5" fill={C.panel} stroke={c} strokeWidth="1.5" />
          <T x={253} y={162} anchor="middle" size={11.5} c={c}>{name}</T>
        </Move>
      </g>
    ))}
    <rect x="198" y="106" width="110" height="26" rx="5" fill={C.panel} stroke={C.teal} />
    <Say x={253} y={123} anchor="middle" size={11} at={[[0, "microshell"], [RUN[0] + 0.5, "waiting"], [RUN[1], "microshell"], [CAT[0] + 0.5, "waiting"], [CAT[1], "microshell"], [LOST[0] + 0.3, "waiting"], [LOST[1], "microshell"]]} />

    {/* the file */}
    <On at={[[5.4, 15.7]]}>
      <path d="M209 165H150V178H128" stroke={C.line} strokeWidth="1.5" />
      <path d="M96 168h20l8 7v20H96z" fill={C.panel} stroke={C.warn} strokeWidth="1.5" />
      <T x={90} y={186} anchor="end" size={10.5} c={C.warn}>out.txt</T>
    </On>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <Packet path={[[208, 165], [150, 165], [150, 178], [126, 178]]} at={[[RUN[0] + 0.7 + i * 0.35, RUN[0] + 1.3 + i * 0.35]]} c={C.go} />
        <On at={[[RUN[0] + 1.3 + i * 0.35, 15.7]]}>
          <path d={`M101 ${179 + i * 5}h${16 - i * 3}`} stroke={C.go} strokeWidth="1.5" />
        </On>
        <Packet path={[[126, 178], [150, 178], [150, 165], [208, 165]]} at={[[CAT[0] + 0.2 + i * 0.25, CAT[0] + 0.7 + i * 0.25]]} c={C.warn} />
      </g>
    ))}
  </Stage>
);

export default Scene;
