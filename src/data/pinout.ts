/** The skills as the pins of one 72-pin chip. Each group is a run of
    neighbouring pins on one side of the package, wired to its own panel.
    `icon` is a file in public/logos. */
export interface PinGroup {
  name: string;
  /** Panel position beside the chip. */
  column: "left" | "right";
  y: number;
  height: number;
  /** Package side, and the first pin of the run counted from its top or left. */
  side: "left" | "right" | "top" | "bottom";
  first: number;
  pins: [label: string, icon: string][];
}

export const pinGroups: PinGroup[] = [
  {
    name: "Languages", column: "left", y: 0, height: 8, side: "top", first: 0,
    pins: [["C", "c"], ["Embedded C", "embedded-c"], ["C++", "cplusplus"], ["Python", "python"], ["Assembly", "assembly"], ["Bash", "bash"], ["Verilog", "verilog"], ["MATLAB", "matlab"]],
  },
  {
    name: "MCUs & RTOS", column: "left", y: 9, height: 8, side: "left", first: 1,
    pins: [["STM32", "st"], ["ARM Cortex-M", "arm"], ["AVR", "avr"], ["ATmega32", "atmega"], ["PIC", "pic"], ["ESP32", "espressif"], ["FreeRTOS", "freertos"]],
  },
  {
    name: "IDEs", column: "left", y: 18, height: 8, side: "left", first: 8,
    pins: [["STM32CubeIDE", "cubeide"], ["MPLAB X", "mplab"], ["Atmel Studio", "atmel"], ["Keil µVision", "keil"], ["VS Code", "vscode"], ["Eclipse", "eclipse"]],
  },
  {
    name: "Debug & Test", column: "left", y: 27, height: 8, side: "left", first: 14,
    pins: [["JTAG / SWD", "jtag"], ["Logic Analyzer", "logic"], ["Oscilloscope", "scope"], ["Unit Testing", "test"]],
  },
  {
    name: "Toolchain", column: "left", y: 36, height: 8, side: "bottom", first: 0,
    pins: [["GNU", "gnu"], ["GCC", "gcc"], ["arm-none-eabi-gcc", "arm"], ["avr-gcc", "gcc"], ["XC8", "compiler"], ["GDB", "gdb"], ["Make", "make"]],
  },
  {
    name: "OS & DevOps", column: "right", y: 0, height: 8.2, side: "top", first: 9,
    pins: [["Linux", "linux"], ["Fedora", "fedora"], ["Ubuntu", "ubuntu"], ["zsh", "zsh"], ["Git", "git"], ["GitHub", "github"], ["Docker", "docker"], ["Ansible", "ansible"], ["Markdown", "markdown"]],
  },
  {
    name: "Automotive", column: "right", y: 9.2, height: 6.7, side: "right", first: 0,
    pins: [["AUTOSAR", "autosar"], ["CAN", "can"], ["LIN", "lin"], ["DSRC / V2X", "v2x"]],
  },
  {
    name: "Interfaces", column: "right", y: 16.9, height: 6.7, side: "right", first: 4,
    pins: [["UART", "uart"], ["SPI", "spi"], ["I2C", "i2c"], ["Ethernet", "ethernet"]],
  },
  {
    name: "PCB Design", column: "right", y: 24.6, height: 10.2, side: "right", first: 11,
    pins: [["KiCad", "kicad"], ["Schematic Capture", "schematic"], ["PCB Layout & Routing", "pcb"], ["Component Selection", "component"], ["ERC / DRC", "erc"], ["Gerber / Drill / BOM", "gerber"], ["Proteus", "proteus"]],
  },
  {
    name: "Embedded Linux", column: "right", y: 35.8, height: 8.2, side: "bottom", first: 11,
    pins: [["Linux Kernel", "linux"], ["Device Drivers", "driver"], ["Yocto", "yocto"], ["Buildroot", "buildroot"], ["QEMU", "qemu"], ["systemd", "service"], ["Raspberry Pi", "raspberrypi"]],
  },
];

/** Power and control pins, by pin number, with what each one is for me. */
export const powerPins = [
  { number: 1, label: "VBAT", role: "passion" },
  { number: 26, label: "NRST", role: "sleep" },
  { number: 27, label: "BOOT0", role: "curiosity" },
  { number: 28, label: "VSS", role: "patience" },
  { number: 29, label: "VDD", role: "caffeine" },
];
