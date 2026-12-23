"""Every Hebrew word shown on screen must be fully vocalised.

    python3 check_nikud.py film.js [more files]

Comments are ignored. Reports words with no nikud, and letters inside a vocalised
word that carry no vowel although they should. Exit code 1 if anything is found.
It checks completeness, not correctness: look up doubtful words in the Academy's
dictionary (hebrew-academy.org.il).
"""
import re
import sys
import unicodedata

VOWEL = set("\u05b0\u05b1\u05b2\u05b3\u05b4\u05b5\u05b6\u05b7\u05b8\u05b9\u05ba\u05bb\u05c7")
DAGESH, HOLAM = "\u05bc", "\u05b9"
ALL = VOWEL | {DAGESH, "\u05c1", "\u05c2"}


def letters(word):
    out = []
    for ch in unicodedata.normalize("NFD", word):
        if "\u05d0" <= ch <= "\u05ea":
            out.append([ch, set()])
        elif out and ch in ALL:
            out[-1][1].add(ch)
    return out


def problem(word):
    ls = letters(word)
    if len(ls) < 2:
        return None
    if not any(m for _, m in ls):
        return "no nikud"
    for i, (ch, marks) in enumerate(ls[:-1]):              # a final letter may be bare
        nxt, nmarks = ls[i + 1]
        if ch == "ש" and not marks & {"\u05c1", "\u05c2"}:
            return "ש without a shin or sin dot"
        if marks & VOWEL or ch in "אהוי" or (nxt == "ו" and nmarks & {DAGESH, HOLAM}):
            continue                                        # silent letters, or vowel carried by the next vav
        return f"{ch} has no vowel"
    return None


bad, seen = 0, {}
for path in sys.argv[1:]:
    src = open(path, encoding="utf-8").read()
    src = re.sub(r"/\*.*?\*/|<!--.*?-->", "", src, flags=re.S)
    src = re.sub(r"(?m)(^|\s)//.*$|^\s*#.*$", "", src)
    for w in re.findall(r"[\u05b0-\u05ea][\u05b0-\u05ea]*", src):
        seen.setdefault(w, path)
for w, path in sorted(seen.items()):
    p = problem(w)
    if p:
        bad += 1
        print(f"{path}: {w}  {p}")
print(f"{len(seen)} distinct words, {bad} to fix")
sys.exit(1 if bad else 0)
