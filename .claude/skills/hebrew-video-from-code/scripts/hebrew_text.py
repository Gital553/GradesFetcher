"""Drop-in Hebrew (RTL) text renderer for Pillow, safe for nikud.

Copy into the project and route every on-screen string through `draw_text`.
Requires pillow (built with Raqm, the default in wheels) and fonttools.

Two problems are handled here:

1. **Shaping.** Nikud is placed by the font's mark-positioning tables, which only
   Raqm reads. With `Layout.BASIC` the shin dot lands on the wrong side, turning
   שׁ into שׂ, and marks under ק vanish. So Hebrew is always drawn by Raqm from the
   *logical* string. Never pass it through python-bidi first: Raqm already runs
   BiDi and the text would come out mirrored.
2. **Font fallback.** Hebrew-only faces have no comma, question mark or digits.
   Each line is split into segments by glyph coverage, and the segments are laid
   out right to left, each in a font that has its glyphs.

Scope: right-to-left lines with embedded Latin words, numbers and punctuation.
"""

from functools import lru_cache

from PIL import ImageDraw, ImageFont, features
from fontTools.ttLib import TTFont

if not features.check("raqm"):
    raise ImportError("Pillow has no Raqm: nikud would be misplaced. "
                      "Install a wheel build of Pillow, or render text in a browser.")

NOTO = "/usr/share/fonts/truetype/noto"
DEJAVU = "/usr/share/fonts/truetype/dejavu"
FONTS = {
    "bold": f"{NOTO}/NotoSansHebrew-Bold.ttf",
    "regular": f"{NOTO}/NotoSansHebrew-Regular.ttf",
    "latin_bold": f"{DEJAVU}/DejaVuSans-Bold.ttf",
    "latin_regular": f"{DEJAVU}/DejaVuSans.ttf",
}
FALLBACK = {"bold": "latin_bold", "regular": "latin_regular",
            "latin_bold": "latin_bold", "latin_regular": "latin_regular"}
MIRROR = str.maketrans("()[]{}<>«»", ")(][}{><»«")


@lru_cache(maxsize=256)
def font(size, weight="bold"):
    return ImageFont.truetype(FONTS[weight], size, layout_engine=ImageFont.Layout.RAQM)


@lru_cache(maxsize=8)
def _coverage(weight):
    return set(TTFont(FONTS[weight], fontNumber=0)["cmap"].getBestCmap())


@lru_cache(maxsize=4096)
def segments(line, weight):
    """Logical line -> ((text, weight, direction), ...) in right-to-left order.

    Classes: h = Hebrew face, w = Latin word or number, p = lone punctuation.
    """
    cover, fb, out = _coverage(weight), FALLBACK[weight], []
    n = len(line)
    for i, ch in enumerate(line):
        prev, nxt = line[i - 1] if i else "", line[i + 1] if i + 1 < n else ""
        latin = lambda c: c.isascii() and c.isalnum()  # noqa: E731
        if latin(ch):
            k = "w"
        elif latin(prev) and latin(nxt) and (
                ch in ".,:/-'" or (ch == " " and any(c.isalpha() for c in out[-1][0]))):
            k = "w"                       # 3.5, 10:30, well-known, "Sora 2 video"
        else:
            k = "h" if ord(ch) in cover else "p"
        if out and out[-1][1] == k and k != "p":
            out[-1][0] += ch
        else:
            out.append([ch, k])
    return tuple((t.translate(MIRROR), fb, "ltr") if k == "p" else
                 (t, weight, "rtl") if k == "h" else (t, fb, "ltr") for t, k in out)


def line_width(line, size, weight="bold"):
    return sum(font(size, w).getlength(t, direction=d) for t, w, d in segments(line, weight))


def text_size(text, size, weight="bold"):
    lines = text.split("\n")
    asc, desc = font(size, weight).getmetrics()
    return max(line_width(l, size, weight) for l in lines), (asc + desc) * len(lines)


def _draw_line(d, right, baseline, line, size, weight, fill):
    for text, w, direction in segments(line, weight):
        f = font(size, w)
        right -= f.getlength(text, direction=direction)
        d.text((right, baseline), text, font=f, fill=fill, anchor="ls", direction=direction)


def draw_text(img, xy, text, size=48, weight="bold", fill=(255, 255, 255),
              alpha=1.0, anchor="mm", shadow=(0, 0, 0), shadow_offset=3,
              shadow_alpha=0.55, spacing=12, align="center"):
    """Draw a (possibly vocalised, possibly multi-line) Hebrew string.

    `img` must be RGBA. `anchor` takes horizontal l/m/r and vertical a/m/s.
    """
    if alpha <= 0.001:
        return
    d = ImageDraw.Draw(img)
    lines = text.split("\n")
    asc, desc = font(size, weight).getmetrics()
    line_h = asc + desc + spacing
    widths = [line_width(l, size, weight) for l in lines]
    block_w, block_h = max(widths), line_h * len(lines) - spacing
    a = max(0, min(255, int(255 * alpha)))
    left = xy[0] - {"l": 0, "m": block_w / 2, "r": block_w}[anchor[0]]
    top = xy[1] - {"a": 0, "m": block_h / 2, "s": block_h}[anchor[1]]

    passes = [((*fill, a), 0)]
    if shadow is not None and shadow_offset:
        passes.insert(0, ((*shadow, int(a * shadow_alpha)), shadow_offset))
    for colour, off in passes:
        for i, (line, w) in enumerate(zip(lines, widths)):
            gap = {"left": 0, "center": (block_w - w) / 2, "right": block_w - w}[align]
            _draw_line(d, left + gap + w + off, top + asc + i * line_h + off,
                       line, size, weight, colour)
