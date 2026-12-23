"""Builds Hexward's font and app icons from code. Needs only Python 3, no packages.

    python tools/make_assets.py

The letter shapes live in js/pixel.js (GLYPHS). Change them there, then run this again.
"""
import re
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PX = 100  # font units per pixel


def read_glyphs():
    src = (ROOT / "js" / "pixel.js").read_text(encoding="utf-8")
    table = src[src.index("const GLYPHS"):src.index("/* END GLYPHS */")]
    out = {}
    for key, rows in re.findall(r"'((?:\\u[0-9A-Fa-f]{4}|\\.|[^'\\]))': '([0-9A-F]{14})'", table):
        if key.startswith("\\u"):
            key = chr(int(key[2:], 16))
        elif key.startswith("\\"):
            key = key[1]
        out[key] = [int(rows[i:i + 2], 16) for i in range(0, 14, 2)]
    return out


def rectangles(rows):
    """Cover the lit pixels with as few rectangles as is easy."""
    lit = {(c, r) for r, v in enumerate(rows) for c in range(5) if v >> (4 - c) & 1}
    rects = []
    while lit:
        c, r = min(lit, key=lambda p: (p[1], p[0]))
        w = 1
        while (c + w, r) in lit:
            w += 1
        h = 1
        while all((c + i, r + h) in lit for i in range(w)):
            h += 1
        lit -= {(c + i, r + j) for i in range(w) for j in range(h)}
        rects.append((c, r, w, h))
    return rects


def glyf(rows):
    rects = rectangles(rows)
    if not rects:
        return b"", 0, 0
    ends, xs, ys = [], [], []
    for c, r, w, h in rects:
        x0, x1 = c * PX, (c + w) * PX
        y1, y0 = (7 - r) * PX, (7 - r - h) * PX
        xs += [x0, x0, x1, x1]
        ys += [y0, y1, y1, y0]
        ends.append(len(xs) - 1)
    data = struct.pack(">hhhhh", len(rects), min(xs), min(ys), max(xs), max(ys))
    data += b"".join(struct.pack(">H", e) for e in ends) + struct.pack(">H", 0)
    data += bytes([1]) * len(xs)
    for axis in (xs, ys):
        prev = 0
        for v in axis:
            data += struct.pack(">h", v - prev)
            prev = v
    data += b"\0" * (-len(data) % 4)
    return data, len(xs), len(rects)


def left_edge(rows):
    """Where the ink starts. Browsers shift the letter if this does not match its outline."""
    ink = [c for r in rows for c in range(5) if r >> (4 - c) & 1]
    return min(ink) * 100 if ink else 0


def make_font(glyphs):
    chars = sorted(glyphs)
    box = [31, 17, 17, 17, 17, 17, 31]
    shapes = [box] + [glyphs[c] for c in chars]
    cmap = {ord(c): i + 1 for i, c in enumerate(chars)}
    for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        cmap[ord(c.lower())] = cmap[ord(c)]
    cmap[0x2019] = cmap[ord("'")]
    cmap[0xA0] = cmap[ord(" ")]
    body, loca, max_pts, max_cnt = b"", [0], 0, 0
    for s in shapes:
        d, p, n = glyf(s)
        body += d
        loca.append(len(body))
        max_pts, max_cnt = max(max_pts, p), max(max_cnt, n)
    count = len(shapes)
    codes = sorted(cmap)
    segs = [(c, c, cmap[c] - c) for c in codes] + [(0xFFFF, 0xFFFF, 1)]
    n = len(segs)
    log = n.bit_length() - 1
    rng = 2 * 2 ** log
    sub = struct.pack(">HHHHHHH", 4, 16 + 8 * n, 0, n * 2, rng, log, n * 2 - rng)
    sub += b"".join(struct.pack(">H", s[1]) for s in segs) + b"\0\0"
    sub += b"".join(struct.pack(">H", s[0]) for s in segs)
    sub += b"".join(struct.pack(">H", s[2] & 0xFFFF) for s in segs) + b"\0\0" * n
    name_rows = {1: "Hexward Pixel", 2: "Regular", 3: "Hexward Pixel 1.0", 4: "Hexward Pixel", 5: "Version 1.0", 6: "HexwardPixel"}
    strings, recs = b"", b""
    for nid, s in name_rows.items():
        e = s.encode("utf-16-be")
        recs += struct.pack(">HHHHHH", 3, 1, 0x409, nid, len(e), len(strings))
        strings += e
    tables = {
        b"OS/2": struct.pack(">HhHHHhhhhhhhhhhh", 4, 600, 400, 5, 0, 500, 500, 0, 100, 500, 500, 0, 300, 50, 300, 0)
        + b"\0" * 10 + struct.pack(">IIII", 1, 0, 0, 0) + b"HXWD"
        + struct.pack(">HHHhhhHHIIhhHHH", 0x40, 32, max(codes), 700, -100, 100, 800, 200, 1, 0, 700, 700, 0, 32, 1),
        b"cmap": struct.pack(">HHHHI", 0, 1, 3, 1, 12) + sub,
        b"glyf": body,
        b"head": struct.pack(">IIIIHHqqhhhhHHhhh", 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, 800, 0, 0, 0, -100, 500, 700, 0, 8, 2, 1, 0),
        b"hhea": struct.pack(">IhhhHhhhhhhhhhhhH", 0x10000, 700, -100, 100, 600, 0, 0, 500, 1, 0, 0, 0, 0, 0, 0, 0, count),
        b"hmtx": b"".join(struct.pack(">Hh", 600, left_edge(s)) for s in shapes),
        b"loca": b"".join(struct.pack(">I", o) for o in loca),
        b"maxp": struct.pack(">IHHHHHHHHHHHHHH", 0x10000, count, max_pts, max_cnt, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0),
        b"name": struct.pack(">HHH", 0, len(name_rows), 6 + 12 * len(name_rows)) + recs + strings,
        b"post": struct.pack(">IIhhIIIII", 0x30000, 0, -50, 50, 1, 0, 0, 0, 0),
    }

    def checksum(b):
        b += b"\0" * (-len(b) % 4)
        return sum(struct.unpack(">%dI" % (len(b) // 4), b)) & 0xFFFFFFFF

    t = len(tables)
    lg = t.bit_length() - 1
    r = 16 * 2 ** lg
    head = struct.pack(">IHHHH", 0x10000, t, r, lg, t * 16 - r)
    offset, directory, blob = 12 + 16 * t, b"", b""
    head_at = 0
    for tag in sorted(tables):
        d = tables[tag]
        if tag == b"head":
            head_at = offset + len(blob)
        directory += struct.pack(">4sIII", tag, checksum(d), offset + len(blob), len(d))
        blob += d + b"\0" * (-len(d) % 4)
    font = bytearray(head + directory + blob)
    struct.pack_into(">I", font, head_at + 8, (0xB1B0AFBA - checksum(bytes(font))) & 0xFFFFFFFF)
    (ROOT / "font").mkdir(exist_ok=True)
    (ROOT / "font" / "hexward.ttf").write_bytes(font)
    print("font", len(font), "bytes,", count, "glyphs")


# 24x24 app icon: the hexbot inside a hexagon shield
ICON = [
    "........................", "...........YY...........", ".........YYYYYY.........", ".......YYYYYYYYYY.......",
    ".....YYYYNNNNNNYYYY.....", "...YYYYNNNNNNNNNNYYYY...", "...YYNNNNNNRRNNNNNNYY...", "...YYNNNNNNKKNNNNNNYY...",
    "...YYNNKKKKKKKKKKNNYY...", "...YYNNKWWWWWWWWKNNYY...", "...YYNNKKKKKKKKKKNNYY...", "...YYNSKKGGKKGGKKSNYY...",
    "...YYNSKKGGKKGGKKSNYY...", "...YYNSKKKKKKKKKKSNYY...", "...YYNNKWWWWWWWWKNNYY...", "...YYNNKWWKKKKWWKNNYY...",
    "...YYNNKKKKKKKKKKNNYY...", "...YYNNNNKKNNKKNNNNYY...", "...YYYYNNNNNNNNNNYYYY...", ".....YYYYNNNNNNYYYY.....",
    ".......YYYYYYYYYY.......", ".........YYYYYY.........", "...........YY...........", "........................",
]
COL = {".": (18, 49, 74), "Y": (255, 209, 102), "N": (29, 74, 99), "K": (12, 24, 38), "W": (255, 243, 214), "G": (120, 220, 160), "R": (255, 107, 94), "S": (143, 169, 184)}


def make_icon(size):
    rows = []
    for y in range(size):
        line = ICON[y * 24 // size]
        rows.append(b"\0" + b"".join(bytes(COL[line[x * 24 // size]]) for x in range(size)))

    def chunk(tag, d):
        return struct.pack(">I", len(d)) + tag + d + struct.pack(">I", zlib.crc32(tag + d))

    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b"")
    (ROOT / "icons").mkdir(exist_ok=True)
    (ROOT / "icons" / f"icon-{size}.png").write_bytes(png)


if __name__ == "__main__":
    make_font(read_glyphs())
    for s in (180, 192, 512, 1024):
        make_icon(s)
    print("icons done")
