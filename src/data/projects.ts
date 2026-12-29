import type { TechIcon } from "@/data/tech";
import {
  Battery,
  Car,
  Clock,
  Gamepad2,
  Globe,
  GraduationCap,
  Home,
  Landmark,
  Lightbulb,
  Link,
  Music,
  Package,
  Shield,
  Sprout,
  Terminal,
  Vote,
  Wrench,
  Zap,
} from "lucide-react";

/** Section a project is listed under on the projects page; also the filter tabs. */
export type ProjectGroup = "Embedded" | "Linux" | "Notes" | "Web";

export interface ProjectVariant {
  label: string;
  url: string;
}

export interface Project {
  title: string;
  description: string;
  icon: TechIcon;
  tags: string[];
  group: ProjectGroup;
  /** The animated drawing on the card: a file name in src/art/scenes. */
  art: string;
  /** GitHub repo — projects with a link are listed first and open on click. */
  github?: string;
  /** Sibling repos of the same project family, shown as small link chips. */
  variants?: ProjectVariant[];
}

export const featuredProject = {
  title: "V2X Collision Avoidance System",
  role: "Graduation Project — Team Lead",
  institution: "Electronics & Communication Engineering, Al-Azhar University",
  period: "2025 – 2026",
  grade: "Graded Excellent",
  github: "https://github.com/abdallah-shehawey/V2X-Collision-Avoidance",
  description:
    "A Vehicle-to-Everything (V2X) collision-avoidance system built on a scaled car prototype: it talks to other vehicles (V2V), road infrastructure (V2I/V2N), and pedestrians (V2P) to detect and prevent collisions in real time.",
  highlights: [
    "STM32F446RE hard-real-time safety core on FreeRTOS — five cooperative ADAS modules (FCW, EEBL, BSW, DNPW, IMA) graded Safe/Warning/Critical every 50 ms",
    "All MCAL/HAL drivers written from scratch in Embedded C — no vendor HAL",
    "V2V radio link over ESP-NOW through dual ESP32-S3 bridges (no Wi-Fi network needed)",
    "Raspberry Pi orchestration layer: custom pub/sub IPC hub, MQTT traffic-light bridge, ONNX/YOLO pedestrian detection, live telemetry dashboard and phone remote control",
    "Unified safety guard blocks unsafe maneuvers using every input at once — V2V neighbors, red lights, and detected pedestrians",
  ],
  stats: [
    { value: "5", label: "ADAS modules" },
    { value: "50 ms", label: "Real-time cycle" },
    { value: "4", label: "V2X domains" },
  ],
  tags: [
    "STM32",
    "FreeRTOS",
    "Embedded C",
    "ESP-NOW",
    "MQTT",
    "Raspberry Pi",
    "Python",
    "ONNX / YOLO",
  ],
};

/* Listed section by section (see projectGroups), strongest first inside each
   and projects without a public repo at the end of their section; cards with
   a repo open it on click. */
export const projects: Project[] = [
  {
    title: "STM32 COTS Driver Libraries",
    description:
      "Bare-metal driver libraries for three STM32 boards (F103, F401, F446) — RCC, GPIO, NVIC, UART, SPI, DMA — built without vendor HAL",
    icon: "st",
    tags: ["ARM Cortex-M", "STM32", "Bare-metal"],
    group: "Embedded",
    art: "stm32-cots",
    github: "https://github.com/abdallah-shehawey/COTS-STM32F446xx",
    variants: [
      { label: "F103", url: "https://github.com/abdallah-shehawey/COTS-STM32F103xx" },
      { label: "F401", url: "https://github.com/abdallah-shehawey/COTS-STM32F401xx" },
      { label: "F446", url: "https://github.com/abdallah-shehawey/COTS-STM32F446xx" },
    ],
  },
  {
    title: "RTOS from Scratch on AVR",
    description:
      "A lightweight real-time operating system stack for AVR microcontrollers — scheduler and task management built from first principles",
    icon: "freertos",
    tags: ["RTOS", "Scheduler", "AVR"],
    group: "Embedded",
    art: "rtos-avr",
    github: "https://github.com/abdallah-shehawey/RTOS-AVR",
  },
  {
    title: "MP3 Player",
    description:
      "Built an MP3 player on ARM Cortex-M4 with smooth audio playback from SD card storage",
    icon: Music,
    tags: ["ARM Cortex-M4", "Audio", "SD Card"],
    group: "Embedded",
    art: "mp3-player",
    github: "https://github.com/abdallah-shehawey/MP3_Player",
  },
  {
    title: "ATmega32 Driver Suite",
    description:
      "Complete MCAL/HAL driver library for the ATmega32 family — DIO, ADC, UART, I2C, SPI, PWM, EEPROM and more, written from scratch",
    icon: "atmega",
    tags: ["AVR", "MCAL / HAL", "Embedded C"],
    group: "Embedded",
    art: "atmega32-drivers",
    github: "https://github.com/abdallah-shehawey/ATMega32-Drivers",
  },
  {
    title: "Bank Database",
    description:
      "Bank database system running on an AVR microcontroller",
    icon: Landmark,
    tags: ["AVR", "Embedded C", "EEPROM"],
    group: "Embedded",
    art: "bank-database",
    github: "https://github.com/abdallah-shehawey/Bank_DataBase",
  },
  {
    title: "Advanced Safe System",
    description:
      "Secure access-controlled safe with dynamic passwords persisted in EEPROM and login-attempt lockout",
    icon: Shield,
    tags: ["Security", "EEPROM", "Keypad"],
    group: "Embedded",
    art: "advanced-safe",
    github: "https://github.com/abdallah-shehawey/SECURITY-Files",
  },
  {
    title: "Smart Home",
    description:
      "Developed a fully integrated home automation system with IoT capabilities",
    icon: Home,
    tags: ["IoT", "Embedded C", "AVR"],
    group: "Embedded",
    art: "smart-home",
    github: "https://github.com/abdallah-shehawey/Smart-Home",
  },
  {
    title: "Smart Room",
    description:
      "Room automation project on an AVR microcontroller",
    icon: Lightbulb,
    tags: ["AVR", "Embedded C", "Automation"],
    group: "Embedded",
    art: "smart-room",
    github: "https://github.com/abdallah-shehawey/Smart-Room",
  },
  {
    title: "RTC Watch",
    description:
      "Engineered a real-time clock system with precision timing using AVR",
    icon: Clock,
    tags: ["AVR", "I2C", "LCD"],
    group: "Embedded",
    art: "rtc-watch",
    github: "https://github.com/abdallah-shehawey/Real-Time-Clock",
  },
  {
    title: "Smart Garden",
    description:
      "Garden automation project on an AVR microcontroller, completed in four hours",
    icon: Sprout,
    tags: ["AVR", "Embedded C", "Sensors"],
    group: "Embedded",
    art: "smart-garden",
    github: "https://github.com/abdallah-shehawey/Smart-Garden",
  },
  {
    title: "Instructions Decoder",
    description:
      "An assembler written in C that decodes and executes custom instructions efficiently",
    icon: "assembly",
    tags: ["C", "Assembler", "Parsing"],
    group: "Embedded",
    art: "instructions-decoder",
    github: "https://github.com/abdallah-shehawey/Assempler",
  },
  {
    title: "C Projects",
    description:
      "A collection of projects written in the C language",
    icon: "c",
    tags: ["C", "Data Structures", "Console"],
    group: "Embedded",
    art: "c-projects",
    github: "https://github.com/abdallah-shehawey/C-Project",
  },
  {
    title: "ICPC Assiut Sheet",
    description:
      "Problem-solving solutions for the ICPC Assiut University training sheet",
    icon: "cplusplus",
    tags: ["C++", "Problem Solving", "ICPC"],
    group: "Embedded",
    art: "icpc-assiut",
    github: "https://github.com/abdallah-shehawey/PS_Assuit_Sheet",
  },
  {
    title: "CAN Bus Analyzer",
    description:
      "Implemented a tool to monitor and debug CAN bus communication",
    icon: "can",
    tags: ["CAN", "Diagnostics", "STM32"],
    group: "Embedded",
    art: "can-bus-analyzer",
  },
  {
    title: "Battery Management System",
    description:
      "Designed an efficient power monitoring system for lithium-ion batteries",
    icon: Battery,
    tags: ["Power", "ADC", "Monitoring"],
    group: "Embedded",
    art: "battery-management",
  },
  {
    title: "Traffic Light Controller",
    description:
      "Created a real-time traffic management system, reducing delays by 15%",
    icon: Car,
    tags: ["RTOS", "Timers", "State Machine"],
    group: "Embedded",
    art: "traffic-light",
  },
  {
    title: "Electronic Voting Machine",
    description: "Built a secure voting platform with real-time data processing",
    icon: Vote,
    tags: ["Security", "UART", "LCD"],
    group: "Embedded",
    art: "voting-machine",
  },
  {
    title: "IoT Weather Station",
    description:
      "Built an IoT-based weather station using ESP32 and cloud services",
    icon: "espressif",
    tags: ["ESP32", "IoT", "Cloud"],
    group: "Embedded",
    art: "weather-station",
  },
  {
    title: "Firmware Optimization",
    description:
      "Reduced memory usage by 25% and improved execution speed by 30%",
    icon: Zap,
    tags: ["Optimization", "Memory", "Performance"],
    group: "Embedded",
    art: "firmware-optimization",
  },
  {
    title: "Debugging Tool",
    description:
      "Designed a tool that reduced testing time by 30%, improving development efficiency",
    icon: Wrench,
    tags: ["Debugging", "Testing", "Tools"],
    group: "Embedded",
    art: "debugging-tool",
  },
  {
    title: "WhatsApp Desktop for Linux",
    description:
      "Unofficial WhatsApp Web desktop client for Linux on Electron — several accounts, tray and native notifications, calls, themes, a passcode lock and proper Arabic text; shipped as rpm, deb and Arch packages",
    icon: "whatsapp",
    tags: ["Electron", "Linux Desktop", "Packaging"],
    group: "Linux",
    art: "whatsapp-desktop",
    github: "https://github.com/abdallah-shehawey/whatsapp-desktop",
  },
  {
    title: "WhatsApp GTK4 Client",
    description:
      "A ~120 KB WhatsApp Web client written in C on GTK4 + WebKitGTK 6 — working image paste, tray unread badge, per-message notifications and desktop-font rendering",
    icon: "whatsapp",
    tags: ["C", "GTK4", "WebKitGTK"],
    group: "Linux",
    art: "whatsapp-gtk4",
    github: "https://github.com/abdallah-shehawey/whatsapp",
  },
  {
    title: "shinux Package Repository",
    description:
      "A signed package repository for dnf, apt and native Arch packages, hosted free on GitHub Pages — add it once with one command, then install and upgrade like any distro package",
    icon: Package,
    tags: ["Linux", "Packaging", "GitHub Pages"],
    group: "Linux",
    art: "shinux-repo",
    github: "https://github.com/abdallah-shehawey/shinux-repo",
  },
  {
    title: "Linux Shells & Utilities in C",
    description:
      "Linux system programming in C — pwd, echo, cat, cp and mv rebuilt from scratch, a series of shells (femto → pico → nano → micro) and fork/exec process demos",
    icon: "bash",
    tags: ["C", "Syscalls", "Shell"],
    group: "Linux",
    art: "linux-shells",
    github: "https://github.com/abdallah-shehawey/SPL-Udemy",
  },
  {
    title: "Gaming on Linux",
    description:
      "Play any Windows game on Linux from your Steam library with all your controllers — setup scripts for Fedora, Ubuntu/Mint/Debian and Arch plus an Arabic video guide",
    icon: Gamepad2,
    tags: ["Linux", "Steam / Proton", "Shell"],
    group: "Linux",
    art: "gaming-on-linux",
    github: "https://github.com/abdallah-shehawey/Gaming-on-Linux",
  },
  {
    title: "dotfiles-linux",
    description:
      "Personal Ubuntu and Fedora dotfiles, apps and system customization — Zsh, Neovim, GNOME and themes for a consistent dev environment on a new machine",
    icon: "zsh",
    tags: ["Linux", "Zsh", "Neovim"],
    group: "Linux",
    art: "dotfiles",
    github: "https://github.com/abdallah-shehawey/dotfiles-linux",
  },
  {
    title: "Linux Simple Shell",
    description:
      "A simple command shell for Linux written in C",
    icon: "bash",
    tags: ["Linux", "C", "Shell"],
    group: "Linux",
    art: "simple-shell",
    github: "https://github.com/abdallah-shehawey/Linux-Simple-Shell",
  },
  {
    title: "Embedded Linux Notes",
    description:
      "Personal notes and resources from a self-study journey into Embedded Linux — a living document of the learning process",
    icon: "linux",
    tags: ["Embedded Linux", "Notes", "Self-study"],
    group: "Notes",
    art: "embedded-linux",
    github: "https://github.com/abdallah-shehawey/Embedded-Linux-Notes",
  },
  {
    title: "System Programming in Linux",
    description:
      "Study roadmap from the STMicroelectronics training — material and hands-on C for processes and syscalls, memory allocators, file systems, custom shells, OOP in C, RTOS concepts and building a Linux distro",
    icon: Terminal,
    tags: ["Linux", "Syscalls", "C"],
    group: "Notes",
    art: "system-programming",
    github: "https://github.com/abdallah-shehawey/System-programming-in-Linux",
  },
  {
    title: "DevOps Track (DEPI)",
    description:
      "DevOps training materials and hands-on labs from the Digital Egypt Pioneers Initiative — CI/CD, Linux, Git, Docker and cloud fundamentals",
    icon: "docker",
    tags: ["DevOps", "Docker", "CI/CD"],
    group: "Notes",
    art: "devops",
    github: "https://github.com/abdallah-shehawey/DevOps",
  },
  {
    title: "shinux — Linux Blog & Q&A Platform",
    description:
      "A Linux technical blog, structured tutorial tracks and a community Q&A engine — Markdown articles, table of contents, RSS feeds; live on Vercel",
    icon: Globe,
    tags: ["Next.js", "Supabase", "Tailwind CSS"],
    group: "Web",
    art: "shinux-website",
    github: "https://github.com/abdallah-shehawey/shinux-website",
  },
  {
    title: "Linkora",
    description:
      "A link-in-bio platform (Linktree alternative) with a marketing landing page and live theme showcase",
    icon: Link,
    tags: ["Next.js", "TypeScript", "Firebase"],
    group: "Web",
    art: "linkora",
    github: "https://github.com/abdallah-shehawey/linkora",
  },
  {
    title: "EECE Class of 2026 Website",
    description:
      "Interactive graduation website for the Al-Azhar Electronics & Communication class of 2026 — live multi-event countdown, student yearbook grid and project team cards",
    icon: GraduationCap,
    tags: ["JavaScript", "Web", "UI"],
    group: "Web",
    art: "eece-azhar",
    github: "https://github.com/abdallah-shehawey/EECE-Azhar",
  },
  {
    title: "Daftar Accounts",
    description:
      "Desktop ledger app for customer accounts with a full Arabic RTL UI — transactions, totals, PDF statements and CSV export",
    icon: "python",
    tags: ["Python", "PySide6 / Qt", "Desktop"],
    group: "Web",
    art: "daftar-accounts",
    github: "https://github.com/abdallah-shehawey/QT-Application",
  },
];

export const projectGroups: { value: ProjectGroup; label: string; short: string }[] = [
  { value: "Embedded", label: "Embedded Systems", short: "Embedded" },
  { value: "Linux", label: "Linux", short: "Linux" },
  { value: "Notes", label: "Notes & Docs", short: "Notes" },
  { value: "Web", label: "Web & Apps", short: "Web & Apps" },
];
