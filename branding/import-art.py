#!/usr/bin/env python3
"""Copy the drawings and logos of the GitHub profile README, recoloured to this site.

    python3 branding/import-art.py ../abdallah-shehawey/assets

Logos become one colour, the site's teal. In the pinout, the colour groups
are squeezed into the teal-to-green range of the site. The V2X simulation keeps its
red, orange and green, because there they mean stop, hazard and safe.
"""

import colorsys
import re
import sys
from pathlib import Path

LOGOS = """ansible arm assembly atmega atmel autosar avr bash buildroot c can compiler component cplusplus cubeide docker
driver eclipse embedded-c erc espressif ethernet fedora freertos gcc gdb gerber git github gnu i2c jtag keil kicad lin linux logic make
markdown matlab mplab pcb pic proteus python qemu raspberrypi schematic scope service spi st test uart
ubuntu v2x verilog vscode whatsapp yocto zsh""".split()
TEAL, INK = "#26d9d9", "#0e1117"
HEX = re.compile(r"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")
V2X = {c: TEAL for c in ("#58a6ff", "#39c5cf", "#3cb4e6", "#f0463c", "#c51850", "#63c54d")}


def hls(color):
    c = color[1:] if len(color) == 7 else "".join(x * 2 for x in color[1:])
    return colorsys.rgb_to_hls(*(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)))


def to_hex(h, l, s):
    return "#" + "".join(f"{round(v * 255):02x}" for v in colorsys.hls_to_rgb(h, l, s))


def logo(svg):
    colors = {c.lower() for c in HEX.findall(svg)}
    if len(colors) == 1:
        return HEX.sub(TEAL, svg)
    solid = [c for c in colors if .1 <= hls(c)[1] <= .9]

    def one(m):
        _, l, s = hls(m[0])
        if l > .9 or l < .1:                 # letters cut out of a plate, and outlines
            return INK
        return TEAL if len(solid) == 1 else to_hex(.5, min(max(l, .34), .6), .7)
    return HEX.sub(one, svg)


# The KiCad mark is a solid plate that turns to a blob at icon size: redrawn as an outline,
# in the line style of the other drawn icons.
KICAD = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="none" stroke="{TEAL}" \
stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 \
2-2V8.5"/><circle cx="19.6" cy="4.4" r="1.9"/><path d="M7.4 7.8v8.4M12.6 7.8l-5.2 4.6 5.2 3.8M16.6 11.4v4.8"/></g></svg>\n'''


# The Docker whale loses its containers at this size: redrawn the same way.
DOCKER = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="none" stroke="{TEAL}" \
stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1.8 12.6h16.4c1.7 0 2.5-1 2.6-2.4.9-.3 1.4-.8 1.6-1.5\
-1.2-.5-2.2-.4-3 .1-.3-1-.9-1.7-1.7-2.1-.7 1.3-.7 2.6 0 3.7M1.8 12.6c0 4.4 2.7 6.9 7.4 6.9 5 0 8.5-2.3 10.2-7"/>\
<path d="M4 9.4h2.6v3.2H4zM7.9 9.4h2.6v3.2H7.9zM11.8 9.4h2.6v3.2h-2.6zM7.9 5h2.6v3.2H7.9zM11.8 5h2.6v3.2h-2.6z"/></g></svg>\n'''


def squeeze(svg):
    def one(m):
        h, l, s = hls(m[0])
        return m[0] if s < .2 or l > .93 else to_hex((150 + h * 35) / 360, l, min(s, .65))
    return HEX.sub(one, svg)


def main():
    src, out = Path(sys.argv[1]), Path(__file__).parent.parent / "public"
    for d in ("logos", "art"):
        (out / d).mkdir(exist_ok=True)
    for name in LOGOS:
        (out / "logos" / f"{name}.svg").write_text(logo((src / "logos" / f"{name}.svg").read_text()))
    (out / "logos" / "kicad.svg").write_text(KICAD)
    (out / "logos" / "docker.svg").write_text(DOCKER)
    (out / "logos" / "CREDITS.md").write_text(
        (src / "logos" / "CREDITS.md").read_text()
        + "\nOn this site every mark is recoloured to one teal, and `docker` and `kicad` are redrawn as outlines.\n")
    for name in ("v2x", "pinout"):
        for size in ("", "-medium", "-mobile"):
            svg = (src / f"{name}{size}.svg").read_text()
            svg = HEX.sub(lambda m: V2X.get(m[0].lower(), m[0]), svg) if name == "v2x" else squeeze(svg)
            (out / "art" / f"{name}{size}.svg").write_text(svg)


main()
