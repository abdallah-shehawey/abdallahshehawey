/** The skills as the pins of one 72-pin chip, one skill to a pin.
    `icon` is a file in public/logos. */
export type Side = "left" | "right" | "top" | "bottom";

export interface PinGroup {
  name: string;
  /** Package side, and the first pin of the run counted from its top or left. */
  side: Side;
  first: number;
  pins: [label: string, icon: string][];
}

/* Clockwise from the top left. Long names sit on the left and right sides,
   where there is room for them. */
export const pinGroups: PinGroup[] = [
  {
    name: "Languages", side: "top", first: 0,
    pins: [["C", "c"], ["Embedded C", "embedded-c"], ["C++", "cplusplus"], ["Python", "python"], ["Assembly", "assembly"], ["Bash", "bash"], ["Verilog", "verilog"], ["MATLAB", "matlab"]],
  },
  {
    name: "OS & DevOps", side: "top", first: 9,
    pins: [["Linux", "linux"], ["Fedora", "fedora"], ["Ubuntu", "ubuntu"], ["GitHub", "github"], ["Docker", "docker"], ["Ansible", "ansible"], ["Markdown", "markdown"], ["zsh", "zsh"], ["Git", "git"]],
  },
  {
    name: "PCB Design", side: "right", first: 2,
    pins: [["KiCad", "kicad"], ["Schematic Capture", "schematic"], ["PCB Layout & Routing", "pcb"], ["Component Selection", "component"], ["ERC / DRC", "erc"], ["Gerber / Drill / BOM", "gerber"], ["Proteus", "proteus"]],
  },
  {
    name: "Embedded Linux", side: "right", first: 9,
    pins: [["Linux Kernel", "linux"], ["Device Drivers", "driver"], ["Yocto", "yocto"], ["Buildroot", "buildroot"], ["QEMU", "qemu"], ["systemd", "service"], ["Raspberry Pi", "raspberrypi"]],
  },
  {
    name: "MCUs & RTOS", side: "bottom", first: 0,
    pins: [["STM32", "st"], ["ARM Cortex-M", "arm"], ["AVR", "avr"], ["ATmega32", "atmega"], ["PIC", "pic"], ["ESP32", "espressif"], ["FreeRTOS", "freertos"]],
  },
  {
    name: "Automotive", side: "bottom", first: 8,
    pins: [["AUTOSAR", "autosar"], ["CAN", "can"], ["LIN", "lin"], ["DSRC / V2X", "v2x"]],
  },
  {
    name: "Interfaces", side: "bottom", first: 13,
    pins: [["UART", "uart"], ["SPI", "spi"], ["I2C", "i2c"], ["Ethernet", "ethernet"]],
  },
  {
    name: "IDEs", side: "left", first: 1,
    pins: [["STM32CubeIDE", "cubeide"], ["MPLAB X", "mplab"], ["Atmel Studio", "atmel"], ["Keil µVision", "keil"], ["VS Code", "vscode"], ["Eclipse", "eclipse"]],
  },
  {
    name: "Debug & Test", side: "left", first: 7,
    pins: [["JTAG / SWD", "jtag"], ["Logic Analyzer", "logic"], ["Oscilloscope", "scope"], ["Unit Testing", "test"]],
  },
  {
    name: "Toolchain", side: "left", first: 11,
    pins: [["GNU", "gnu"], ["GCC", "gcc"], ["arm-none-eabi-gcc", "arm"], ["avr-gcc", "gcc"], ["XC8", "compiler"], ["GDB", "gdb"], ["Make", "make"]],
  },
];

/** The pins that are no skill: power, reset, boot and clock, some with what they are for me. */
export const systemPins: { side: Side; index: number; label: string; role?: string }[] = [
  { side: "left", index: 0, label: "VBAT", role: "passion" },
  { side: "top", index: 8, label: "VDD", role: "caffeine" },
  { side: "right", index: 0, label: "VDDA" },
  { side: "right", index: 1, label: "VSSA" },
  { side: "right", index: 16, label: "OSC_IN" },
  { side: "right", index: 17, label: "OSC_OUT" },
  { side: "bottom", index: 7, label: "BOOT0", role: "curiosity" },
  { side: "bottom", index: 12, label: "VSS", role: "patience" },
  { side: "bottom", index: 17, label: "NRST", role: "sleep" },
];
