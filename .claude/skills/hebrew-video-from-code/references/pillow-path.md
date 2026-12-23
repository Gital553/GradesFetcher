# The flat route: Pillow, numpy, ffmpeg

Good for diagrams, title cards, tables and drafts. A 3-minute 1080p30
film took 5:24 minutes on 4 cores.

## Steps

1. Write the timeline as data: `(scene_function, duration, fade_in, fade_out)`. Assert the total.
2. Each shot is a pure function `f(t, progress, frame_index) -> RGBA`, so any single frame can be
   rendered and inspected.
3. Copy `scripts/hebrew_text.py` and send every string through `draw_text`. Run
   `scripts/rtl_check.py` once.
4. Copy `scripts/render_pipeline.py`. It encodes shots in parallel, one ffmpeg each, joins them without
   re-encoding, and can redo single shots with `--scenes 3,7`.
5. Look at single frames with `--frame 72.5`, and at frames taken from the finished file.

Install: `apt-get install -y ffmpeg fonts-noto-core` and `pip install pillow numpy fonttools`. Hebrew-only faces have no comma, question mark or digits;
`hebrew_text.py` switches font for those characters.

## Layers

`ImageDraw` overwrites pixels, it does not blend. A shape at alpha 70 drawn over a solid one cuts a hole
in it. Draw solid artwork on one transparent layer, translucent things (snow, dust, glow, trails) on
another, and join them with `alpha_composite`. Shading inside a solid object should be a solid colour.

## Speed and size

- Never write frames to disk: 5,400 raw frames are about 33 GB. Pipe `img.tobytes()` to ffmpeg.
- Cache gradients, star fields and glows with `lru_cache` and copy per frame. Build gradients in numpy.
- Film grain dominates the file size. Lowering its alpha from 9 to 4 took one film from 148 to 43 MB with
  no visible change.

## Composition

- White on white disappears. Draw the subject once slightly larger in a darker colour, then again on top,
  and add a contact shadow.
- Blending blue to orange in RGB passes through grey. Go through a light neutral.

Narration, music and mixing are the same as in the 3D route: `narration-and-sound.md`. `mixer.py` from the
starter works alone and needs only `timeline.json`.
