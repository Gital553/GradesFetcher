"""Prove by pixels that Hebrew renders correctly: direction, and nikud placement.

Reading Hebrew off a rendered image is unreliable, because readers silently repair
mirrored text. Two objective checks:

* in `אבג` the last logical letter (ג) must be leftmost on screen
* the dot of שׁ must sit over the right half of the letter, and of שׂ over the left

    python3 rtl_check.py [directory containing hebrew_text.py]
"""
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)))
from hebrew_text import draw_text  # noqa: E402


def render(text, size=120):
    img = Image.new("RGBA", (900, 300), (0, 0, 0, 255))
    draw_text(img, (60, 150), text, size=size, anchor="lm", shadow=None)
    a = np.array(img.convert("L")).astype(int)
    cols = np.where(a.max(axis=0) > 40)[0]
    return a[:, cols.min():cols.max() + 1]


def diff(a, b):
    n = min(a.shape[1], b.shape[1])
    return float(np.abs(a[:, :n] - b[:, :n]).mean())


def dot_side(marked):
    """Where the shin/sin dot is, 0 = left edge of the letter, 1 = right edge."""
    bare, full = render("ש"), render(marked)
    w = min(bare.shape[1], full.shape[1])
    extra = np.clip(full[:, :w] - bare[:, :w], 0, None)
    return float((extra.sum(axis=0) * np.arange(w)).sum() / max(extra.sum(), 1) / w)


full, gimel, alef = render("אבג"), render("ג"), render("א")
direction = diff(full, gimel) < diff(full, alef)
shin, sin = dot_side("שׁ"), dot_side("שׂ")
marks = shin > 0.5 > sin
print(f"direction: {'OK' if direction else 'BROKEN, text is mirrored'}")
print(f"nikud:     {'OK' if marks else 'BROKEN, marks are misplaced'}  (shin dot {shin:.2f}, sin dot {sin:.2f})")
sys.exit(0 if direction and marks else 1)
