import { Head, Window } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Tint, Type, type Span } from "../stage";

/* Two of the guides, one after the other: the Yocto one builds an image and starts
   it (oe-init-build-env, bitbake core-image-minimal, runqemu), and the boot-process
   one follows a machine from firmware to GRUB, kernel, systemd and login. */
export const seconds = 16;

const BAKE = 2.6;
const RUN = 6.2;
const BOOT = 7.6;
const END = 15.6;
const tasks = ["do_fetch", "do_compile", "do_rootfs"];
const stages = [
  { name: "Power on", sub: "reset", from: BOOT },
  { name: "BIOS / UEFI", sub: "POST", from: BOOT + 1 },
  { name: "GRUB", sub: "pick a kernel", from: BOOT + 2.2 },
  { name: "Kernel", sub: "vmlinuz + initramfs", from: BOOT + 3.4 },
  { name: "systemd", sub: "PID 1", from: BOOT + 4.8 },
];
const boot: { text: string; from: number; c?: string }[] = [
  { text: "GRUB loading.", from: BOOT + 2.2 },
  { text: "Loading vmlinuz ...", from: BOOT + 2.9 },
  { text: "Unpacking initramfs", from: BOOT + 3.6 },
  { text: "Run /sbin/init", from: BOOT + 4.4 },
  { text: "[  OK  ] Multi-User", from: BOOT + 5.2, c: C.go },
  { text: "login: _", from: BOOT + 6, c: C.teal },
];

const Scene = () => (
  <Stage seconds={seconds} still={12.4}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "Yocto: build"], [RUN, "QEMU"], [BOOT, "boot"], [END, "Yocto: build"]]} />}>
      Embedded-Linux-Notes
    </Head>

    {/* the chain */}
    <path d="M24 44V180" stroke={C.line} strokeWidth="2" />
    <Packet path={[[24, 44], [24, 78]]} at={[[BOOT + 0.4, BOOT + 1]]} />
    {stages.map(({ name, sub, from }, i) => {
      const y = 44 + i * 33.5;
      return (
        <g key={name}>
          {i < 4 && (
            <g transform={`translate(24 ${y})`}>
              <Move linear keys={[[0, { sy: 0 }], [from + 0.2, { sy: 0 }], [stages[i + 1].from, { sy: 1 }], [END, { sy: 1 }], [END, { sy: 0 }]]}>
                <path d="M0 0V33.5" stroke={C.teal} strokeWidth="2" />
              </Move>
            </g>
          )}
          <Tint at={[[0, C.dim], [from, C.teal], [END, C.dim]]}>
            <circle cx="24" cy={y} r="7" fill={C.bg} stroke="currentColor" strokeWidth="2" />
            <T x={38} y={y + 1} size={11.5} label c="currentColor">{name}</T>
          </Tint>
          <T x={38} y={y + 14} size={i === 3 ? 9.6 : 10} c={C.dim}>{sub}</T>
          <On at={[[from, END]]}>
            <circle cx="24" cy={y} r="3.5" fill={C.teal} />
          </On>
        </g>
      );
    })}

    <Window x={158} y={30} w={150} h={160} />
    <Say x={241} y={40.5} anchor="middle" size={9.5} c={C.dim} at={[[0, "Yocto"], [BOOT, "boot process"], [END, "Yocto"]]} />
    {/* build */}
    <On at={[[0, BOOT]]}>
      <Type x={165} y={60} size={10} text="source oe-init-build…" from={0.3} to={BOOT} cps={22} />
      <Type x={165} y={76} size={10} text="bitbake" from={BAKE - 1} to={BOOT} cps={22} />
      <Type x={165} y={89} size={10} c={C.warn} text="  core-image-minimal" from={BAKE - 0.6} to={BOOT} cps={30} />
      {tasks.map((task, i) => {
        const from = BAKE + 0.5 + i * 1;
        return (
          <On key={task} at={[[from, BOOT]]}>
            <T x={165} y={111 + i * 17} size={10} c={C.dim}>{task}</T>
            <path d={`M232 ${107.5 + i * 17}H300`} stroke={C.board} strokeWidth="6" />
            <g transform={`translate(232 ${107.5 + i * 17})`}>
              <Move linear keys={[[from, { sx: 0 }], [from + 0.95, { sx: 1 }]]}>
                <path d="M0 0H68" stroke={C.go} strokeWidth="6" />
              </Move>
            </g>
          </On>
        );
      })}
      <Type x={165} y={167} size={10} text="runqemu qemux86-64" from={RUN} to={BOOT} cps={24} />
      <Type x={165} y={180} size={10} text="  nographic" from={RUN + 0.75} to={BOOT} cps={24} />
    </On>
    {/* boot */}
    {boot.map(({ text, from, c }, i) => (
      <On key={text} at={[[from, END] as Span]}>
        <T x={165} y={62 + i * 19} size={10.5} c={c ?? C.ink}>{text}</T>
      </On>
    ))}
  </Stage>
);

export default Scene;
