# 3D scenes: how the starter works and how to extend it

Headless Chromium runs three.js on software WebGL. `film.html` draws the canvas and an
HTML overlay, Playwright screenshots each frame, ffmpeg encodes. No GPU needed.

## Contents
- [Scenes](#scenes)
- [Characters](#characters)
- [Light and colour](#light-and-colour)
- [Motion](#motion)
- [Captions over 3D](#captions-over-3d)
- [Speed](#speed)

## Scenes

`scenes.js` exports `build(env)`, which returns a getter. Each scene is
`{cam, scene, draw(t)}` with `t` in seconds since the cut. `draw` must depend on `t`
only: chunks render in separate browsers and in any order, so state carried between
frames produces jumps. Use the seeded `rng(n)`, never `Math.random()`.

Scenes are built the first time they are asked for, so a chunk pays only for what it
shows. Available: `title meet ask answer end` (moonlit desert), `camel` (oasis with
rippling water), `fish` (caustics, light shafts, weeds, bubbles), `bear` (icebergs, snow).

## Characters

The look comes from the shapes, not from the renderer. Spheres stuck together look
like spheres stuck together. Instead:

1. **Sculpt one body** in `sculpt.py` as a signed distance field: ellipsoids and capsules
   joined with `smin(a, b, k)`, where a larger `k` gives a softer join. Colour each vertex
   from its position and normal (pale belly, pink inner ear). `build()` meshes it. All seven
   parts take under a second.
2. **Add fur** with `furry(mesh, {len, n, dens})`: `n` transparent shells with strands cut
   by a hash. `len` .03-.12, `n` 9-16. Strands need `holes: [[x,y,z,radius]]` around eyes and
   nose, or they cover them.
3. **Bendable parts** (tail, neck, legs, paws) are `Limb` tubes: give a curve, a radius and
   a colour per frame. Pass `fur` to the constructor so they match the body.
4. **Eyes** carry the charm. `eye()` makes a large dark glossy ball with two catchlights and
   a lid. Keep them big and call `blink(t)`.

Characters face `+x` in their own space. `rotation.y = Math.PI + .7` turns one towards the
left of the screen and partly to the camera, which suits right-to-left travel. Around the z
axis, a positive head rotation looks up and a negative one looks down.

Animate with `pose({...})`. A new character needs the same shape: build once, pose per frame.

## Light and colour

- One warm key light with shadows, one cool light from behind for the outline, and a weak
  hemisphere fill. At night add a warm spotlight on the character.
- ACES tone mapping washes out pale materials. Sand and snow need colours clearly darker than
  they should look. If the ground turns white, darken its material before the lights.
- Fog in the colour of the horizon gives depth for free.
- Additive glows go behind the object or they bleach it.
- Use a vignette in night scenes only. In daylight it looks like dirt.

## Motion

- `hops(t, times)` gives crouch, stretch in the air, and squash on landing. The crouch before
  the jump is what makes it look alive.
- Something should always move a little: breathing, tail, blinking, grass.
- Move the camera slowly through the whole shot, with `ss(0, duration, t)`.
- Constant speed for anything that crosses the frame, since easing empties the shot.

## Captions over 3D

- `card([['מִלָּה', time], ...], from, to)` puts words on a cream card and lights each one as it is
  spoken. Use `at(sourceSecond)` for narrated words.
- Lift the picture with `LIFT` (`camera.setViewOffset`) so the card never covers feet or faces.
  If the action is at the bottom, move the card sideways as well.
- To point at something, project its position: `object.localToWorld(v).project(cam)`. The arrow
  then follows it when the camera moves.
- SVG gradient ids must be unique in the page. A duplicate inside a hidden element makes the
  visible one disappear.
- Keep `<html>` left-to-right and set `direction: rtl` on the text only. A right-to-left page
  can scroll sideways and leave a dark strip at the edge.
- Several places at once: render each scene into its own viewport with `setScissor`, and cover
  the rest with an SVG that has holes.

## Speed

Measured on 4 cores at 1080p: 86 seconds at 30 fps took 29 minutes. Fur is the main cost.

- `fps: 24` saves a fifth. Fewer shells for animals that are small in the frame saves more.
- Run one browser per core. More only makes them compete.
- Tell the user the estimate after the first chunk, and use the time for the music.
