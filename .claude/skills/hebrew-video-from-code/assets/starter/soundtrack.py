"""Example score for the 12-second starter. Replace the music, keep the order: music, effects, voice, master."""
import os
from mixer import AUDIO, TL, Mix, Score

s = Score()
# 0-4 night: harp arpeggios in D minor with a celesta tune
for i, chord in enumerate(("D3 A3 D4 F4", "Bb2 F3 Bb3 D4")):
    for j, q in enumerate(chord.split()):
        s.play(.3 + i * 1.8 + j * .22, 1.6, "harp", q, 56)
    s.play(.3 + i * 1.8, 1.9, "strings", " ".join(chord.split()[:2]), 34)
s.tune(1.0, .45, "celesta", [("A5", 1), ("D6", .5), ("C6", .5), ("A5", 1), ("F5", 1)], 56)
# 4-12 the animal hops in: pizzicato accents on the three hops, then warm F major
for t, c in zip((5.75, 6.45, 7.05), ("D4 F4 A4", "E4 G4 C5", "F4 A4 C5")):
    s.play(t, .25, "pizz", c, 74)
b = .46
for i, (root, c) in enumerate((("F2", "A3 C4 F4"), ("Bb1", "Bb3 D4 F4"))):
    t = 7.6 + i * 4 * b
    s.play(t, b * 1.8, "bass", root, 62); s.play(t, 4 * b, "strings", c, 32)
    for k in (1, 3):
        s.play(t + k * b, .25, "pizz", c, 44)

m = Mix()
m.add_music(s.render())
# m.add_fx("night.mp3", 0, level=.010, hp=150, fade_in=.8, fade_out=.8)
# m.add_fx("hop.mp3", 6.25, peak=.3)
if TL["vo"] and os.path.exists(os.path.join(AUDIO, "vo.mp3")):
    m.add_voice("vo.mp3")
m.master()
