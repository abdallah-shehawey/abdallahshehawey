/** The career as `git log --graph` would print it, newest first. `lane` is the
    branch a commit sits on: main, university, training or team. */
export type Lane = 0 | 1 | 2 | 3;

export interface CareerCommit {
  hash: string;
  date: string;
  tag: string;
  title: string;
  detail: string;
  lane: Lane;
}

export const career: CareerCommit[] = [
  { hash: "fa901dd", date: "2026-06 .. now", tag: "full-time", title: "NiroTronix", detail: "Embedded Software Engineer & PCB Designer", lane: 0 },
  { hash: "f76e1dc", date: "2026-05", tag: "degree", title: "Graduated from Al-Azhar", detail: "Very Good, V2X project: Excellent", lane: 0 },
  { hash: "17d3930", date: "2025 .. 2026", tag: "project", title: "V2X Collision Avoidance", detail: "Graduation project, team lead of eight", lane: 1 },
  { hash: "df34e08", date: "2025-07 .. 2026-02", tag: "training", title: "STMicroelectronics", detail: "8 months of Linux system programming", lane: 2 },
  { hash: "e3c6392", date: "2025-07 .. now", tag: "self-study", title: "Embedded Linux", detail: "Boot, toolchains, kernel basics", lane: 2 },
  { hash: "7851f2d", date: "2025-07 .. 2025-08", tag: "training", title: "ITI", detail: "Embedded Systems ARM track, 150 hours", lane: 2 },
  { hash: "009bc14", date: "2024-10 .. 2025-05", tag: "team", title: "AZEX", detail: "Vice Head of Embedded", lane: 3 },
  { hash: "96d45a4", date: "2024-08", tag: "open source", title: "Joined GitHub", detail: "First repos: ATmega32 drivers in C", lane: 0 },
  { hash: "300a1d0", date: "2024-07 .. now", tag: "diploma", title: "Advanced Embedded Diploma", detail: "STM32 and ARM Cortex-M, 268 hours", lane: 2 },
  { hash: "dcde8e5", date: "2024-04 .. 2024-09", tag: "team", title: "Google Developer Groups (GDSC)", detail: "Embedded Core Team, Al-Azhar", lane: 3 },
  { hash: "01377c5", date: "2024-03 .. 2024-09", tag: "team", title: "AZEX", detail: "Embedded Instructor", lane: 3 },
  { hash: "c1ed26d", date: "2024-03 .. 2024-07", tag: "course", title: "NTI", detail: "Embedded Software Programming, AVR", lane: 2 },
  { hash: "1007d97", date: "2023-07 .. 2024-01", tag: "diploma", title: "Embedded Systems Diploma", detail: "C, AVR and RTOS basics, 230 hours", lane: 2 },
  { hash: "020721f", date: "2022-10", tag: "major", title: "Electronics & Communication", detail: "My department after the prep year", lane: 1 },
  { hash: "60aeb7d", date: "2021-10", tag: "university", title: "Initial commit", detail: "Faculty of Engineering, Al-Azhar University", lane: 0 },
];
