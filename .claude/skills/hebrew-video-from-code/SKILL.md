---
name: hebrew-video-from-code
description: Produce a finished MP4 (trailer, explainer, lesson intro, animated story) from code, with lit 3D scenes and furry characters, natural Hebrew narration, sampled-instrument music and correct Hebrew typography including nikud. Ships a runnable starter project. Use whenever the user asks for a סרטון, קדימון, טריילר, אנימציה, סרטון הסבר, סרטון לכיתה or לילדים, קריינות, כתוביות, or any video containing Hebrew or Arabic text, when they ask to improve the visuals, sound or narration of an earlier video, and when they hand over a Sora/Veo/Runway prompt but no such generator is available. Also use when Hebrew in generated images or frames is mirrored, shows empty boxes, or has misplaced nikud, and for compositing Hebrew titles over AI footage.
---

# Hebrew video from code

Two routes. Choose before writing anything.

| | **3D in the browser** (default) | **Pillow** (light) |
|---|---|---|
| Looks like | lit scenes, soft shadows, fur, water | flat motion graphics |
| Use for | children, characters, nature, anything meant to impress | diagrams, title cards, a quick draft |
| Nikud | the browser places it correctly | only through `scripts/hebrew_text.py` |
| Render time | about 20 min per minute of 1080p30 on 4 cores | about 2 min per minute |
| Start from | `assets/starter/` | `references/pillow-path.md` |

The first film made with this skill used the Pillow route and the user came back
asking for better visuals, sound and voice. The 3D route answered all three, so
prefer it unless the video is purely diagrammatic.

## Order of work

Sound comes first because the length of the spoken lines decides the length of
the shots. Building pictures first means redoing them.

1. **Script.** One question, few words, a clear arc. For school material read
   `references/young-learners.md`: it covers cutting content to the grade, thinking
   pauses, and nikud.
2. **Narration.** Generate it, get a start time for every word, and verify what was
   actually said. `references/narration-and-sound.md`.
3. **Starter.** `cp -r assets/starter <project>`, then:
   ```bash
   apt-get install -y ffmpeg fluidsynth fluid-soundfont-gm
   npm i && pip install -r requirements.txt
   python3 sculpt.py && node stills.cjs        # contact sheet in build/stills.jpg
   ```
   This renders as shipped, so if it fails, fix the environment before writing scenes.
4. **Timeline.** Put cuts and narration segments in `timeline.json`. Picture, captions
   and mix all read that one file, so they cannot drift apart.
5. **Scenes.** Start from the library in `scenes.js` and `animals.js`.
   `references/scenes-3d.md` explains how they work and how to make new characters.
6. **Look before rendering.** `node stills.cjs 3 8.5 12 ...` costs seconds. Look at
   every shot and every caption, and fix things here. Aim to run the full render once.
7. **Checks.** `python3 scripts/check_nikud.py film.js`, and read the clarity report
   that `soundtrack.py` prints.
8. **Render** in the background with `node render.cjs` while composing the music.
   View a few frames of each chunk as it finishes. `node render.cjs 7.5-12` redoes
   only the chunks covering those seconds.
9. **Assemble.** `./make.sh film.mp4`, then extract frames from the finished file and
   look at them. The file is the deliverable, not the renderer.

## Hebrew on screen

- In the browser, write ordinary logical Hebrew and set `direction: rtl`. Never
  reverse strings. Load the font's `latin` subset next to `hebrew`, or `?` and digits
  fall back to a serif.
- Varela Round is friendly and places nikud clearly. It has one weight, so thicken it
  with `-webkit-text-stroke` (see `.tx` in `overlay.css`).
- In Pillow, text with nikud must be shaped by Raqm. With `Layout.BASIC` the shin dot
  moves and שׁ becomes שׂ, a different letter. `scripts/hebrew_text.py` handles
  this and `scripts/rtl_check.py` proves it by pixels. Do not judge by eye, because
  readers repair broken text without noticing.
- Direction applies to layout too: the first item, the first column and the "before"
  side of an arrow belong on the right.

## What to tell the user

- You cannot hear. Say which parts were measured or transcribed, and name the weakest
  spot so they can listen to it.
- If a connected paid service was used, say how much of the quota it took. If they
  asked for free only, check the balance first and offer the free route.
- Name any simplification of the facts, especially in teaching material.
- Files over about 30 MB cannot be sent in chat. At CRF 23, 86 seconds of furry 1080p
  was 23 MB, and at CRF 19 it was 45 MB. For a private repository give the
  `github.com/.../blob/...` page, since raw links fail.

## Files

- `assets/starter/` runnable 12-second project: `timeline.json`, `film.js` (captions),
  `scenes.js` (desert night and day, oasis, underwater, arctic), `animals.js` (kangaroo
  rat, camel, polar bear, goldfish), `kit.js` (fur, limbs, eyes, light), `sculpt.py`,
  `mixer.py` + `soundtrack.py`, `stills.cjs`, `render.cjs`, `make.sh`
- `scripts/check_nikud.py` finds missing nikud. `scripts/hebrew_text.py`,
  `rtl_check.py` and `render_pipeline.py` belong to the Pillow route
- `references/scenes-3d.md` characters, light, motion, captions over 3D, speed
- `references/narration-and-sound.md` voice, verification, effects, score, mix
- `references/young-learners.md` writing and nikud for primary school
- `references/pillow-path.md` the flat route
- `references/ai-video-and-tts.md` Sora/Veo footage, Google TTS, deriving a timeline
- `references/pitfalls.md` symptom, cause, fix. Read it when something looks wrong
