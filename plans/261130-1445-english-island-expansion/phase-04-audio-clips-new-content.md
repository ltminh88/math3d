# Phase 4: audio clips for new words, sentences and texts

## Context links
- Parent: [plan.md](plan.md) · Depends on: 1B, 2B, 3B merged (all new own text known)
- Pattern: [Look audio phase](../261126-2130-english-two-modes-look-island/phase-05-look-audio-clips.md)
  (shipped in R176 `9b64213`), island phase 2C generator
- Voice: Kokoro `af_heart`, speed 0.9 (island plan Validation Log)

## Overview
- Date: 2026-11-30
- Description: run the existing Kokoro generator over the new content: ~100 words, ~110 own
  sentences (CEC letter/review, Look question bank), 12 reading texts line by line, the 3B
  prompts; regenerate `audio-map.ts` and `audio-map-look.ts`.
- Priority: P2 (TTS fallback works meanwhile)
- Implementation status: done (#147, #172)
- Review status: pending
- Owner: lane A muse-88 (owner of `tools/english-audio/*`) · Effort: 1d

## Key Insights
- Generator already supports `--book look`, skips existing text hashes, is deterministic.
- New sources: `cec-*-sentences.ts`, `look-patterns-questions.ts`, `look-reading-texts.ts`; the
  generator's content readers must include them (one list per book).
- Clips stay lazy (runtime CacheFirst), out of the precache; estimated +~1.5 MB total.

## Requirements
- Functional
  - Generator reads the new content files for both books; text-hash ids; one clip per reading
    line and per question prompt.
  - `audio-map.ts` / `audio-map-look.ts` regenerated; speaker picks clips for the 3B kinds
    (sentence choices read by tap, text lines by line button).
  - Coverage test: every word, sentence, text line and 3B prompt of both books has a clip id.
  - `AUDIO-CREDITS.md` unchanged engine/voice; line count updated.
- Non-functional: re-run = no diff; same ffmpeg loudness chain; no WAV committed.

## Architecture
- content (1B, 2B, 3B) → `generate-clips.mjs [--book look]` → MP3 under
  `public/english-audio/{,look/}` + generated maps → `english-run-speech.ts` (clip, then TTS).

## Related code files
- Modify: `tools/english-audio/generate-clips.mjs` (+ test), `synthesize.py` (only if a new
  input shape needs it), `src/english/content/audio-map.ts`,
  `src/english/content/look/audio-map-look.ts` (generated), `AUDIO-CREDITS.md`
- Create: `public/english-audio/**` new MP3s, audio coverage test (if not already in the
  generator test)
- Do not touch: content files (read only), widgets (3A/3B)

## Implementation Steps
1. Branch `muse-88/english-audio-expansion` after 3B merges.
2. Add new content readers; dry-run lists new texts only.
3. Generate CEC then Look; check a sample of 20 clips by ear (letter names, sentences, texts).
4. Coverage test; run twice → no diff.
5. Gates; e2e `english-exercises.spec.ts` still green (clip fetch mocked as today); PR.

## Todo list
- [ ] Generator reads new sources
- [ ] CEC + Look clips generated
- [ ] Coverage test; deterministic re-run
- [ ] PR

## Success Criteria
- 100% clip coverage of new own text for both books; total new audio ≤ 2 MB.
- Offline after first play (runtime cache) on tablet project.

## Risk Assessment
- Kokoro mispronounces a name in own sentences. Mitigation: ear check; rename the word in the
  sentence bank (content PR) rather than hacking the clip.
- Repo size growth. Mitigation: MP3 mono, existing bitrate.

## Security Considerations
- Only own text is synthesized; no book text ever passes through the generator.

## Next steps
- Phase 6 parity/docs.
