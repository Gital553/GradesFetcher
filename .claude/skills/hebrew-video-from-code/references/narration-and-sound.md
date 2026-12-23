# Narration, effects, music and mix

## Contents
- [Choosing a voice service](#choosing-a-voice-service)
- [Recording](#recording)
- [Verifying what was said](#verifying-what-was-said)
- [From recording to timeline](#from-recording-to-timeline)
- [Effects](#effects)
- [Music](#music)
- [Mix](#mix)

## Choosing a voice service

Look at what this session offers, best first:

1. **ElevenLabs connector** (`mcp__ElevenLabs__*`). Native Israeli voices and timing for every
   word. Call `account_get_usage` before anything else and compare with an `estimate_only` run.
   An 81-word script cost 332 credits, and transcribing it another 282.
2. **Gemini or Google Cloud TTS** with the user's key: `ai-video-and-tts.md`.
3. **Offline and free**: `apt-get install espeak-ng mbrola mbrola-hb2`, voice `mb-hb2`. Clear but
   flat, a 2004 diphone voice. Say so, and offer the options above.

Never ask for a key in chat.

## Recording

- Find voices with `creative_list_voices(languages=["he"])`. "Warm, clear, unhurried storyteller"
  suits children.
- Model `eleven_v4` takes delivery tags in square brackets: `[warmly]`, `[curious]`, `[excited]`,
  `[long pause]`.
- **Record the whole script in one take** with `[long pause]` between lines. Separate takes differ in
  tone. The pauses give clean places to cut.
- Send plain Hebrew without nikud. Add nikud or IPA only to a word that came out wrong.
- Never call the generation again to retry, because it charges again. Poll the status.
- The main download host may be blocked. Each result also has a `fallback_download_url` on Google
  Storage, which may work when the first does not.

## Verifying what was said

You cannot listen, so have the recording transcribed and compare it with the script.

**Trap:** transcribing the generation's own node returns the script you typed. The signs are zero
cost and delivery tags in the text. Attach the audio as a new file first
(`creative_attach_reference_file` with its URL), then transcribe that. A real transcript has no tags,
has its own punctuation, and costs credits.

Matching text does not prove correct stress. Tell the user which words to listen for.

## From recording to timeline

The result lists `words` with start and end times. Group them into lines and write each line into
`timeline.json` as `[start in recording, end in recording, second in film]`:

```json
"vo": [[4.15, 5.95, 8.5], [6.88, 11.25, 11.2]]
```

Leave about 0.1 s around the words. Now you can stretch the silences freely: after a question leave
three to four seconds, and one or two after a new idea. In `film.js`, `at(7.16)` turns a word's time in
the recording into film time, so highlights stay in sync when lines move.

## Effects

Short recorded-style effects make a scene feel real: `creative_generate_in_flow` with `node_type: "sfx"`,
`eleven_text_to_sound_v3`. One sound per prompt, concrete and short. They cost a few credits each.
Useful set: an ambience per place, footsteps or hops, eating, water, wind.

## Music

`mixer.Score` writes MIDI and plays it through FluidR3, a free library of sampled instruments. It is a
clear step up from numpy synthesis. Times are in seconds and notes are written `'D4 F#4 A4'`.

- Give each place its own colour: harp and celesta for night, clarinet over hand drum for the desert,
  harp and vibraphone under water, a slow waltz for snow. Bring the opening tune back in major at the end.
- Hit the picture: a chord on each landing, a chime on each star or word.
- Leave gaps where the narrator speaks, and keep melody instruments out of those lines.

## Mix

`mixer.Mix` evens the phrases, thins the music in the speech band while someone speaks, lowers it,
and normalises to -16 LUFS. `master()` prints a line for each phrase:

```
   8.5s  voice  +8.7 dB over the bed   <- raise the voice or thin the music here
```

This compares voice with everything else between 300 and 3800 Hz, only while the narrator speaks. It is
the number that matches what people hear. "I can't hear it well" came from a mix at about +6 dB; aim for
+10 or more on every phrase and about +14 on average. Fix a weak phrase by removing notes under it before
lowering all the music.

If you change the ducking: carve the speech band out first and lower the level second. Subtracting a
full-level band from a lowered signal adds energy back.
