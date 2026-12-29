import { Head, Window } from "../parts";
import { C, Move, On, Say, Stage, T, Tint, Type } from "../stage";

/* The README's own commands: clone, link configs/nvim and .zshrc into place, then
   exec zsh. The two-line prompt is the one configs/zsh/.zshrc builds, git branch
   included, and the editor is the repo's Neovim set-up in Lua. */
export const seconds = 15;

const CLONE = 0.3;
const LINK1 = 3;
const LINK2 = 5.4;
const EXEC = 7.8;
const VIM = 11;
const END = 14.6;

const repo = [
  { name: "configs/nvim", y: 58, at: CLONE + 1.2 },
  { name: "configs/zsh/.zshrc", y: 76, at: CLONE + 1.4 },
  { name: "gnome  themes", y: 94, at: CLONE + 1.6 },
];

const Scene = () => (
  <Stage seconds={seconds} still={12.6}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "git clone"], [LINK1, "ln -sfn"], [EXEC, "exec zsh"], [VIM, "nvim"], [END, "git clone"]]} />}>
      dotfiles-linux
    </Head>

    {/* the repo, and where the system looks */}
    <rect x="12" y="30" width="140" height="74" rx="6" fill={C.panel} stroke={C.line} />
    <T x={20} y={43.5} size={10.5} c={C.dim}>~/dotfiles-linux</T>
    {repo.map(({ name, y, at }) => (
      <On key={name} at={[[at, END]]}>
        <T x={20} y={y} size={10.5} c={C.teal}>{name}</T>
      </On>
    ))}
    <rect x="200" y="30" width="108" height="74" rx="6" fill={C.panel} stroke={C.line} />
    <T x={208} y={43.5} size={10.5} c={C.dim}>~</T>
    <Tint at={[[0, C.dim], [LINK1 + 1.6, C.go], [END, C.dim]]}>
      <T x={208} y={58} size={10.5} c="currentColor">.config/nvim</T>
    </Tint>
    <Tint at={[[0, C.dim], [LINK2 + 1.6, C.go], [END, C.dim]]}>
      <T x={208} y={76} size={10.5} c="currentColor">.zshrc</T>
    </Tint>
    {[{ from: LINK1 + 1.1, y: 54.5, x: 102 }, { from: LINK2 + 1.1, y: 72.5, x: 138 }].map(({ from, y, x }) => (
      <On key={y} at={[[from, END]]}>
        <g transform={`translate(202 ${y})`}>
          <Move keys={[[from, { sx: 0 }], [from + 0.5, { sx: 1 }]]}>
            <path d={`M0 0H${x - 200}`} stroke={C.go} strokeWidth="1.5" strokeDasharray="4 3" />
          </Move>
        </g>
        <path d={`M${x + 7} ${y - 4}l-5 4l5 4`} stroke={C.go} strokeWidth="1.5" />
      </On>
    ))}

    {/* terminal */}
    <Window x={12} y={112} w={296} h={80} />
    <On at={[[0, EXEC + 1]]}>
      <T x={20} y={140} size={10.5} c={C.dim}>$</T>
      <Type x={32} y={140} size={10.5} text="git clone …/dotfiles-linux" from={CLONE} to={LINK1} cps={24} />
      <Type x={32} y={140} size={10.5} text="ln -sfn …/configs/nvim ~/.config/nvim" from={LINK1} to={LINK2} cps={36} />
      <Type x={32} y={140} size={10.5} text="ln -sf …/configs/zsh/.zshrc ~/.zshrc" from={LINK2} to={EXEC} cps={36} />
      <Type x={32} y={140} size={10.5} text="exec zsh" from={EXEC} to={EXEC + 1} cps={14} />
    </On>
    <On at={[[EXEC + 1, VIM]]}>
      <path d="M31 137H25V151H31" stroke={C.go} />
      <T x={33} y={141} c={C.go}>(</T>
      <T x={39.6} y={141} c="#7aa2f7">user@fedora</T>
      <T x={112.2} y={141} c={C.go}>)-[</T>
      <T x={132} y={141} c={C.ink}>~/dotfiles-linux</T>
      <T x={237.6} y={141} c={C.go}>]</T>
      <T x={250} y={141} c={C.teal}>(main)</T>
      <T x={33} y={155} c="#7aa2f7">$</T>
      <Type x={46} y={155} text="nvim init.lua" from={EXEC + 1.5} to={VIM} cps={12} />
    </On>
    <On at={[[VIM, END]]}>
      {[
        ["1", [["require", "#7aa2f7"], ["(", C.dim], ["'lazy'", C.go], [").setup {", C.dim]]],
        ["2", [["  'nvim-telescope'", C.go], [",", C.dim]]],
        ["3", [["  'nvim-treesitter'", C.go], [",", C.dim]]],
        ["4", [["}", C.dim]]],
      ].map(([number, parts], row) => {
        let x = 38;
        return (
          <On key={row} at={[[VIM + row * 0.4, END]]}>
            <T x={20} y={138 + row * 12.5} size={10.5} c={C.dim}>{number as string}</T>
            {(parts as [string, string][]).map(([text, c]) => {
              const from = x;
              x += text.length * 6.3;
              return <T key={text} x={from} y={138 + row * 12.5} size={10.5} c={c}>{text}</T>;
            })}
          </On>
        );
      })}
      <rect x="12.5" y="179" width="295" height="12.5" fill={C.teal} fillOpacity="0.22" />
      <T x={20} y={188.5} size={10} c={C.teal}>NORMAL</T>
      <T x={300} y={188.5} size={10} c={C.dim} anchor="end">init.lua</T>
    </On>
  </Stage>
);

export default Scene;
