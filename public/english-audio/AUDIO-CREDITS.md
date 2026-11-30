# English audio credits

Clips in this folder are pre-generated with **Kokoro-82M** (voice `af_heart`,
speed 0.9), engine version `0.9.4`.

- Kokoro-82M weights and code: Apache License 2.0 (Apache-2.0)
  (https://huggingface.co/hexgrad/Kokoro-82M).
- Synthesised audio carries no additional restriction from the engine license.
- Fallback engine (only if Kokoro output is unusable for a clip):
  Piper `en_US-ljspeech-high`, public domain dataset.
- Generator: `tools/english-audio/generate-clips.mjs` (deterministic;
  re-running it regenerates only clips whose text, voice or speed changed).
- Books: CEC clips live here (`*.mp3`, map `src/english/content/audio-map.ts`);
  Look clips live in `look/` (`look/*.mp3`, map
  `src/english/content/look/audio-map-look.ts`), same engine, voice and speed.
  Identical words reuse the CEC clip by text hash, so each recording is stored once.
