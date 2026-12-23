"""Audio engine: MIDI score on sampled instruments, narration shaping, ducking, clarity report.

from mixer import Score, Mix     (see soundtrack.py for a worked example)
Needs: fluidsynth, fluid-soundfont-gm, ffmpeg, numpy, scipy, mido
"""
import json, os, subprocess, wave
import mido
import numpy as np
from scipy.signal import butter, sosfiltfilt

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD, AUDIO = os.path.join(HERE, "build"), os.path.join(HERE, "audio")
TL = json.load(open(os.path.join(HERE, "timeline.json"), encoding="utf-8"))
SR, SF2 = 48000, "/usr/share/sounds/sf2/FluidR3_GM.sf2"
STEP = {"C": 0, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
# name -> (channel, General MIDI program, pan 0-127). Drums live on channel 9.
BAND = {"harp": (0, 46, 44), "pizz": (1, 45, 80), "marimba": (2, 12, 40), "glock": (3, 9, 86), "flute": (4, 73, 58),
        "clarinet": (5, 71, 72), "strings": (6, 48, 64), "bass": (7, 32, 64), "celesta": (8, 8, 88), "vibes": (10, 11, 36)}


def note(s):
    i = 2 if len(s) > 2 else 1
    return STEP[s[:i]] + 12 * (int(s[i:]) + 1)


def rms(x): return float(np.sqrt((x ** 2).mean()) + 1e-9)
def db(x): return 20 * np.log10(x)


def filt(x, lo=None, hi=None, order=2):
    for f, kind in ((lo, "high"), (hi, "low")):
        if f:
            x = sosfiltfilt(butter(order, f, kind, fs=SR, output="sos"), x, axis=0)
    return x.astype(np.float32)


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


class Score:
    """Times in seconds, notes as 'D4 F#4 A4'."""
    def __init__(self): self.ev = []

    def play(self, t, dur, inst, notes, vel=60):
        for q in notes.split():
            self.ev.append((t, dur, BAND[inst][0], note(q), vel))

    def drum(self, t, key, vel=50): self.ev.append((t, .2, 9, key, vel))

    def tune(self, t, beat, inst, seq, vel=54):
        """seq = [('D5', beats), ('-', rest), ...] -> time after the last note"""
        for q, n in seq:
            if q != "-":
                self.play(t, n * beat * .95, inst, q, vel)
            t += n * beat
        return t

    def render(self):
        os.makedirs(BUILD, exist_ok=True)
        m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); rg = np.random.default_rng(3); ev = []
        for ch, prog, pan in BAND.values():
            tr += [mido.Message("program_change", channel=ch, program=prog), mido.Message("control_change", channel=ch, control=10, value=pan),
                   mido.Message("control_change", channel=ch, control=91, value=70)]
        for t, d, c, k, v in self.ev:           # a few ms of looseness so it does not sound sequenced
            t = max(0, t + rg.normal(0, .006))
            ev += [(t, 1, mido.Message("note_on", channel=c, note=k, velocity=int(np.clip(v + rg.normal(0, 3), 1, 127)))),
                   (t + d, 0, mido.Message("note_off", channel=c, note=k))]
        last = 0
        for t, _, g in sorted(ev, key=lambda e: e[:2]):
            k = int(round(t * 960)); tr.append(g.copy(time=k - last)); last = k
        mid, wav = os.path.join(BUILD, "score.mid"), os.path.join(BUILD, "score.wav"); m.save(mid)
        subprocess.run(["fluidsynth", "-ni", "-g", "0.7", "-r", str(SR), "-o", "synth.reverb.room-size=0.75", "-o", "synth.reverb.level=0.55",
                        "-F", wav, SF2, mid], check=True, capture_output=True)
        return load(wav)


class Mix:
    def __init__(self):
        self.L = int(TL["end"] * SR)
        self.music, self.voice, self.fx = (np.zeros((self.L, 2), np.float32) for _ in range(3))

    def _put(self, bus, x, t, gain=1, fade_in=.01, fade_out=.05, pan=0):
        x = x.copy(); a, b = max(1, int(fade_in * SR)), max(1, int(fade_out * SR))
        x[:a] *= np.linspace(0, 1, a)[:len(x), None]; x[-b:] *= np.linspace(1, 0, b)[-len(x):, None]
        x *= gain * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32)
        i = int(t * SR); e = min(self.L, i + len(x)); bus[i:e] += x[:e - i]

    def add_music(self, x, level=.062):
        n = min(self.L, len(x)); self.music[:n] += x[:n] * level / rms(x[:n])

    def add_fx(self, name, t, peak=None, level=None, start=0, dur=None, hp=None, **kw):
        """peak for one-shots (0.1-0.4), level (RMS, about 0.01-0.02) for ambiences."""
        x = load(os.path.join(AUDIO, name)); x = x[int(start * SR):int((start + dur) * SR) if dur else None]
        if hp: x = filt(x, hp)
        x = x * (peak / np.abs(x).max() if peak else level / rms(x)); self._put(self.fx, x, t, **kw)

    def add_voice(self, name="vo.mp3"):
        src = load(os.path.join(AUDIO, name))
        for a, b, t in TL["vo"]:
            x = filt(src[int(a * SR):int(b * SR)], 85); x = x + .28 * filt(x, 2500, 7000)      # rumble out, consonants up
            x *= .125 / rms(x[np.abs(x[:, 0]) > .02]); x = np.tanh(x / .8) * .8                 # even phrases, soft peaks
            self._put(self.voice, x, t, 1, .02, .06)
            d = int(.045 * SR)                                                                  # three faint reflections
            for k, (g, p) in enumerate(((.07, .4), (.045, -.5), (.025, .2))):
                self._put(self.voice, filt(x, 300, 4500), t + (k + 1) * d / SR, g, pan=p)

    def master(self, music_drop=7, fx_drop=.62):
        duck = np.zeros(self.L, np.float32)
        for a, b, t in TL["vo"]:
            duck[max(0, int((t - .12) * SR)):int((t + b - a + .15) * SR)] = 1
        k = int(.18 * SR); w = np.hanning(k); duck = np.convolve(duck, w / w.sum(), "same").astype(np.float32)[:, None]
        # carve speech band out of the music, THEN lower it (never subtract a full-level band from a lowered signal)
        m = (self.music - filt(self.music, 350, 3800) * .6 * duck) * (1 - duck * (1 - 10 ** (-music_drop / 20)))
        bed = m + self.fx * (1 - duck * fx_drop); y = bed + self.voice
        f = int(min(1.4, TL["end"] / 4) * SR); y[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.3
        pre, out = os.path.join(BUILD, "pre.wav"), os.path.join(BUILD, "mix.wav")
        with wave.open(pre, "w") as h:
            h.setnchannels(2); h.setsampwidth(2); h.setframerate(SR); h.writeframes((np.clip(y * .7, -1, 1) * 32767).astype("<i2").tobytes())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
        self.report(bed); print(out)

    def report(self, bed):
        """Voice against everything else, 300-3800 Hz, only while the narrator speaks. Under 10 dB is hard to follow."""
        if not TL["vo"]:
            return print("no narration in timeline.json")
        v, o = filt(self.voice, 300, 3800), filt(bed, 300, 3800)
        for a, b, t in TL["vo"]:
            i, e = int(t * SR), int((t + b - a) * SR); r = db(rms(v[i:e]) / rms(o[i:e]))
            print(f"  {t:6.1f}s  voice {r:+5.1f} dB over the bed{'' if r >= 10 else '   <- raise the voice or thin the music here'}")
