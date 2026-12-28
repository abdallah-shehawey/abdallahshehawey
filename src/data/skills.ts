import type { LucideIcon } from "lucide-react";
import { Bug, CircuitBoard, Code, Cpu, GitBranch, Layers, Microchip, Terminal, Wifi } from "lucide-react";

/** The skills in plain cards. Everything on the chip (data/pinout.ts) is here
    too; src/test/skills.test.ts checks that. */
export const skills: { title: string; icon: LucideIcon; items: string[] }[] = [
  {
    title: "Programming",
    icon: Code,
    items: ["C", "Embedded C", "C++", "Python", "Assembly", "Bash", "Verilog", "MATLAB", "Data Structures & Algorithms"],
  },
  {
    title: "Microcontrollers & Platforms",
    icon: Microchip,
    items: ["STM32", "ARM Cortex-M", "AVR", "ATmega32", "PIC", "ESP32", "Raspberry Pi"],
  },
  {
    title: "Embedded Development",
    icon: Cpu,
    items: ["Peripheral Drivers", "Interrupts", "Timers", "PWM", "ADC", "DMA", "RTOS / FreeRTOS"],
  },
  {
    title: "Interfaces & Automotive",
    icon: Wifi,
    items: ["UART", "SPI", "I2C", "Ethernet", "CAN", "LIN", "DSRC / V2X", "AUTOSAR Fundamentals"],
  },
  {
    title: "PCB Design",
    icon: CircuitBoard,
    items: ["KiCad", "Schematic Capture", "PCB Layout & Routing", "Component Selection", "ERC / DRC", "Gerber / Drill / BOM", "Proteus"],
  },
  {
    title: "Debugging & Testing",
    icon: Bug,
    items: ["HW / FW Integration", "JTAG / SWD", "GDB", "Logic Analyzer", "Oscilloscope", "Unit Testing"],
  },
  {
    title: "IDEs & Toolchain",
    icon: Terminal,
    items: ["STM32CubeIDE", "MPLAB X", "Atmel Studio", "Keil µVision", "VS Code", "Eclipse", "GNU", "GCC", "arm-none-eabi-gcc", "avr-gcc", "XC8", "Make"],
  },
  {
    title: "Embedded Linux",
    icon: Layers,
    items: ["Linux Kernel", "Device Drivers", "System Programming", "Yocto", "Buildroot", "QEMU", "systemd"],
  },
  {
    title: "OS & DevOps",
    icon: GitBranch,
    items: ["Linux Administration", "Fedora", "Ubuntu", "Shell Scripting", "zsh", "Git", "GitHub", "Docker", "Ansible", "Markdown"],
  },
];

export const softSkills = ["Problem Solving", "Team Collaboration", "Leadership", "Adaptability", "Structured Thinking"];
