import type { LucideIcon } from "lucide-react";
import { Activity, ArrowLeftRight, AudioWaveform, Binary, Cable, Terminal, Timer, Waypoints, Zap } from "lucide-react";
import { pinGroups } from "@/data/pinout";

/** File stem in public/logos (the set drawn for my GitHub profile), or a lucide
    icon for concepts that have no logo of their own. */
export type TechIcon = string | LucideIcon;

/** Icon for a skill or project tag, keyed by the exact label shown. Labels that
    are not here simply render without an icon. */
export const techIcons: Record<string, TechIcon> = {
  // Everything on the chip of the Skills page
  ...Object.fromEntries(pinGroups.flatMap((group) => group.pins)),
  // Languages
  C: "c",
  "Embedded C": "embedded-c",
  "C++": "cplusplus",
  "C++17": "cplusplus",
  Python: "python",
  Assembly: "assembly",
  Verilog: "verilog",
  // Microcontrollers and platforms
  STM32: "st",
  "STM32 (ARM Cortex-M)": "st",
  "ARM Cortex-M": "arm",
  "ARM Cortex-M4": "arm",
  AVR: "avr",
  PIC: "pic",
  ESP32: "espressif",
  "ESP-NOW": "espressif",
  "Raspberry Pi": "raspberrypi",
  // Embedded development
  "Peripheral Drivers": "driver",
  "MCAL / HAL": "driver",
  Interrupts: Zap,
  Timers: Timer,
  PWM: AudioWaveform,
  ADC: Activity,
  DMA: ArrowLeftRight,
  RTOS: "freertos",
  FreeRTOS: "freertos",
  "RTOS / FreeRTOS": "freertos",
  AUTOSAR: "autosar",
  "AUTOSAR Fundamentals": "autosar",
  // Interfaces
  UART: "uart",
  SPI: "spi",
  I2C: "i2c",
  CAN: "can",
  LIN: "lin",
  Ethernet: "ethernet",
  // PCB design
  KiCad: "kicad",
  "KiCad Schematics": "kicad",
  "PCB Layout": "pcb",
  "Component Selection": "component",
  Routing: Waypoints,
  "ERC / DRC": "erc",
  "Gerber, Drill & BOM": "gerber",
  // Tools
  STM32CubeIDE: "cubeide",
  "MPLAB X / XC8": "mplab",
  "Atmel Studio": "atmel",
  "Keil µVision": "keil",
  Proteus: "proteus",
  "VS Code": "vscode",
  MATLAB: "matlab",
  "Git & GitHub": "github",
  Docker: "docker",
  // Debugging and testing
  "HW / FW Integration": Cable,
  JTAG: "jtag",
  "Logic Analyzers": "logic",
  Oscilloscopes: "scope",
  "Unit Testing": "test",
  // Linux
  Linux: "linux",
  "Embedded Linux": "linux",
  "Linux Administration": "linux",
  "Shell Scripting": "bash",
  Shell: "bash",
  Zsh: "zsh",
  "System Programming": Terminal,
  Syscalls: Terminal,
  QEMU: "qemu",
  Yocto: "yocto",
  Buildroot: "buildroot",
  "Data Structures & Algorithms": Binary,
};

/** The bench on the home page: hardware above the bus, software below it. */
export const toolbox = {
  hardware: ["STM32", "ARM Cortex-M", "AVR", "PIC", "ESP32", "Raspberry Pi", "KiCad", "PCB Layout"],
  software: ["Embedded C", "FreeRTOS", "AUTOSAR", "CAN", "LIN", "Embedded Linux", "Yocto", "Buildroot"],
} as const;
