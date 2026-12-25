// Deterministic offline clip generator for English Island audio (Phase 2C).
//
// Pipeline: items.json (from collect-items.ts) -> Kokoro TTS (voice af_heart,
// speed 0.9) -> WAV scratch -> ffmpeg-normalize (RMS -20 dBFS) -> ffmpeg
// (trim silence, alimiter, mono 24 kHz, libmp3lame 40k) -> public/english-audio.
// The generator is idempotent: a clip is skipped when its hashed mp3 exists
// and the stored hash matches; a second run changes no file. The hash covers
// the TTS text, the voice and the speed, and rides in the file name
// (`<slug>-<hash8>.mp3`), so a regenerated clip is a new URL and the SW
// CacheFirst cache can never serve the stale recording.
//
// Pure functions are unit-tested in generate-clips.test.ts. The runner at the
// bottom shells out to the Kokoro venv + ffmpeg; it never runs on import.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const VOICE = 'af_heart';
export const SPEED = 0.9;
export const SAMPLE_RATE = 24000;
export const AUDIO_URL_PREFIX = '/english-audio';

/** Letter name spellings: the TTS must hear "bee", never a bare "b". */
export const LETTER_NAMES = {
  a: 'ay',
  b: 'bee',
  c: 'cee',
  d: 'dee',
  e: 'ee',
  f: 'ef',
  g: 'gee',
  h: 'aych',
  i: 'eye',
  j: 'jay',
  k: 'kay',
  l: 'el',
  m: 'em',
  n: 'en',
  o: 'oh',
  p: 'pee',
  q: 'cue',
  r: 'ar',
  s: 'ess',
  t: 'tee',
  u: 'you',
  v: 'vee',
  w: 'double-you',
  x: 'ex',
  y: 'why',
  z: 'zee',
};

/** The fixed step-1 seed list (12 words + 5 letters + 4 sentences). */
export const SEED_TEXTS = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'));

/** File name for a clip id (the map value is `${AUDIO_URL_PREFIX}/${fileName}`). */
export function clipIdFor(item) {
  if (item.kind === 'letter') return `letter-${item.text}`;
  return item.text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** What Kokoro hears: words get a trailing period (bare short inputs glitch),
 * letters are spelled phonetically, sentences keep their punctuation. */
export function ttsTextFor(item) {
  if (item.kind === 'letter') return `${LETTER_NAMES[item.text]}.`;
  return /[.!?]$/.test(item.text) ? item.text : `${item.text}.`;
}

/** Short stable hash of the TTS input, voice and speed; changing any of the
 * three changes the hash, so a voice/speed change regenerates the clip. */
export function textHash(ttsText, voice = VOICE, speed = SPEED) {
  return createHash('sha256')
    .update(`${voice}|${speed}|${ttsText}`, 'utf8')
    .digest('hex')
    .slice(0, 12);
}

/** File name for a clip: slug + first 8 hash chars. A regenerated clip is a
 * new URL, so the SW CacheFirst cache can never serve the stale recording. */
export function clipFileName(id, hash) {
  return `${id}-${hash.slice(0, 8)}.mp3`;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Strict clip-file match for one clip id (R94): only `<id>.mp3` or
 * `<id>-<8 hex>.mp3` belong to the id — a plain prefix match would also
 * catch unrelated files (`catalog.mp3` for `cat`, or a longer hash).
 */
export function isClipFile(file, id) {
  return new RegExp(`^${escapeRegExp(id)}(-[0-9a-f]{8})?\\.mp3$`).test(file);
}

/**
 * Decide per item: skip when the manifest records the same hash AND the
 * hashed mp3 is on disk; reuse the other book's clip (R176) when its
 * manifest records the same hash AND its hashed mp3 is on disk; generate
 * otherwise (new, changed text/voice/speed, or missing file). `prefix` is
 * this book's URL prefix; the reuse source carries its own prefix.
 */
export function planClips(items, manifest, outDir, prefix = AUDIO_URL_PREFIX, reuse) {
  return items.map((item) => {
    const id = clipIdFor(item);
    const hash = textHash(ttsTextFor(item), VOICE, SPEED);
    const file = clipFileName(id, hash);
    const stored = manifest.clips[id];
    if (stored !== undefined && stored.hash === hash && existsSync(join(outDir, file))) {
      return { ...item, id, hash, action: 'skip', url: `${prefix}/${file}` };
    }
    if (reuse !== undefined) {
      const reused = reuse.manifest.clips[id];
      if (reused !== undefined && reused.hash === hash && existsSync(join(reuse.outDir, file))) {
        return { ...item, id, hash, action: 'reuse', url: `${reuse.prefix}/${file}` };
      }
    }
    return { ...item, id, hash, action: 'generate', url: `${prefix}/${file}` };
  });
}

/** The clips to record, each once: a sentence listed with and without its full stop is one clip. */
export function clipsToRecord(plan) {
  const recorded = new Set();
  return plan.filter((p) => {
    if (p.action !== 'generate' || recorded.has(p.id)) return false;
    recorded.add(p.id);
    return true;
  });
}

/** Map and lookup names per map file (Look sentences get their own file). */
const MAP_NAMES = {
  cec: { mapName: 'ENGLISH_AUDIO_CLIPS', lookupName: 'englishClipUrl', phase: '2C', note: '' },
  look: {
    mapName: 'ENGLISH_AUDIO_CLIPS_LOOK',
    lookupName: 'englishClipUrlLook',
    phase: '5',
    note: '',
  },
  'look-sentences': {
    mapName: 'ENGLISH_AUDIO_CLIPS_LOOK_SENTENCES',
    lookupName: 'englishClipUrlLookSentence',
    phase: '5',
    note: '// Look sentences only: kept out of the word map, which the item generators load at app\n// start, so they load with the speaker.\n',
  },
};

/**
 * The audio map the speaker reads (`englishClipUrl` / `englishClipUrlLook`):
 * spoken text -> mp3 URL. `book` selects the CEC map (default, the
 * exact 2C shape) or the Look map (its own names, Phase 5 header). Entries
 * carry their final URL, so a Look entry may point at a reused CEC clip.
 * The lookup tries the exact text first, then the text with trailing
 * sentence punctuation stripped: the speaker punctuates CEC sentences at
 * run time ("How many cats?"), while the map keys stay bare
 * ("How many cats"), so a punctuated listen sentence still finds its clip.
 */
export function emitAudioMap(entries, book = 'cec') {
  const { mapName, lookupName, phase, note } = MAP_NAMES[book];
  // Biome drops quotes on identifier keys, so emit them bare. Keys with
  // spaces stay single-quoted (the CEC shape, byte-identical). Keys with an
  // apostrophe — Look sentences like "What's this? It's a pen" — are
  // JSON-quoted instead, because a single-quoted key would break the map.
  // An entry longer than biome's line width (100) breaks after the colon,
  // value on its own line indented 4 — the same shape `biome check --write`
  // produces, so a regenerated map stays lint-clean.
  const lines = entries.map((e) => {
    const key = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(e.text)
      ? e.text
      : e.text.includes("'")
        ? JSON.stringify(e.text)
        : `'${e.text}'`;
    const oneLine = `  ${key}: '${e.url}',`;
    return oneLine.length > 100 ? `  ${key}:\n    '${e.url}',` : oneLine;
  });
  const lookupExpr = `${mapName}[text] ?? ${mapName}[text.replace(/[.?!]+$/, '')] ?? null`;
  // Biome's line width is 100: a longer map name breaks the lookup return
  // into parentheses, and a still longer one puts each operand on its own
  // line (the shapes `biome check --write` produces).
  const lookupBody =
    `  return ${lookupExpr};`.length <= 100
      ? `  return ${lookupExpr};`
      : `    ${lookupExpr}`.length <= 100
        ? `  return (\n    ${lookupExpr}\n  );`
        : `  return (\n    ${lookupExpr.split(' ?? ').join(' ??\n    ')}\n  );`;
  return `// Pre-generated audio clips for English words/sentences (Phase ${phase}).
// Generated by tools/english-audio/generate-clips.mjs — do not edit by hand.
// Voice: Kokoro ${VOICE}, speed ${SPEED}. Re-run the generator to add clips.
${note}export const ${mapName}: Readonly<Record<string, string>> = {
${lines.join('\n')}
};

/** Clip URL for the spoken text, or null when ${phase} has not provided one. */
export function ${lookupName}(text: string): string | null {
${lookupBody}
}
`;
}

/**
 * The map files a book writes, as repo-relative path parts + source. CEC writes one map. Look
 * writes its words (`audio-map-look.ts`, which the item generators import, so it loads at app
 * start) and its sentences (`audio-map-look-sentences.ts`, imported only by the speaker).
 */
export function audioMapFiles(entries, book) {
  const rel = BOOK_CONFIG[book].mapRel;
  if (book !== 'look') return [{ rel, source: emitAudioMap(entries, book) }];
  const isSentence = (e) => e.kind === 'sentence';
  return [
    {
      rel,
      source: emitAudioMap(
        entries.filter((e) => !isSentence(e)),
        'look',
      ),
    },
    {
      rel: [...rel.slice(0, -1), 'audio-map-look-sentences.ts'],
      source: emitAudioMap(entries.filter(isSentence), 'look-sentences'),
    },
  ];
}

/** Credits for the committed clips: engine, voice, version, license. */
export function emitCredits({ kokoroVersion, speed }) {
  return `# English audio credits

Clips in this folder are pre-generated with **Kokoro-82M** (voice \`af_heart\`,
speed ${speed}), engine version \`${kokoroVersion}\`.

- Kokoro-82M weights and code: Apache License 2.0 (Apache-2.0)
  (https://huggingface.co/hexgrad/Kokoro-82M).
- Synthesised audio carries no additional restriction from the engine license.
- Fallback engine (only if Kokoro output is unusable for a clip):
  Piper \`en_US-ljspeech-high\`, public domain dataset.
- Generator: \`tools/english-audio/generate-clips.mjs\` (deterministic;
  re-running it regenerates only clips whose text, voice or speed changed).
- Books: CEC clips live here (\`*.mp3\`, map \`src/english/content/audio-map.ts\`);
  Look clips live in \`look/\` (\`look/*.mp3\`, map
  \`src/english/content/look/audio-map-look.ts\`), same engine, voice and speed.
  Identical words reuse the CEC clip by text hash, so each recording is stored once.
`;
}

// --- Runner (only when executed, never on import) ---------------------------

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..');

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function run(cmd, args) {
  execFileSync(cmd, [...args], { stdio: 'inherit' });
}

/**
 * ffmpeg chain from the TTS research report: trim silence both ends (keeping
 * 30 ms leading / 80 ms trailing), limiter at ~-1 dBFS, mono 24 kHz,
 * libmp3lame 40k CBR, no metadata (Safari duration quirks on tiny files).
 */
function toMp3(wavPath, mp3Path) {
  const filter = [
    'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03',
    'areverse',
    'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08',
    'areverse',
    'volume=0dB,alimiter=limit=0.89',
  ].join(',');
  run('ffmpeg', [
    '-y',
    '-i',
    wavPath,
    '-af',
    filter,
    '-ac',
    '1',
    '-ar',
    String(SAMPLE_RATE),
    '-c:a',
    'libmp3lame',
    '-b:a',
    '40k',
    '-map_metadata',
    '-1',
    '-id3v2_version',
    '0',
    '-write_xing',
    '0',
    mp3Path,
  ]);
}

/** Per-book generator config: input list, manifest, clip dir, map file. */
const BOOK_CONFIG = {
  cec: {
    itemsFile: 'items.json',
    manifestFile: 'clips.json',
    outSubdir: '',
    mapRel: ['src', 'english', 'content', 'audio-map.ts'],
    prefix: AUDIO_URL_PREFIX,
  },
  look: {
    itemsFile: 'items-look.json',
    manifestFile: 'clips-look.json',
    outSubdir: 'look',
    mapRel: ['src', 'english', 'content', 'look', 'audio-map-look.ts'],
    prefix: `${AUDIO_URL_PREFIX}/look`,
  },
};

function parseArgs(argv) {
  const bookFlag = argv.indexOf('--book');
  const book =
    argv.find((a) => a.startsWith('--book='))?.slice('--book='.length) ??
    (bookFlag >= 0 ? argv[bookFlag + 1] : undefined) ??
    'cec';
  if (book !== 'cec' && book !== 'look') throw new Error(`generate-clips: unknown book ${book}`);
  return {
    book,
    seed: argv.includes('--seed'),
    venv:
      argv.find((a) => a.startsWith('--venv='))?.slice('--venv='.length) ??
      join(process.env.HOME ?? '', 'workspace', 'kokoro-venv'),
  };
}

function main() {
  const { book, seed, venv } = parseArgs(process.argv.slice(2));
  const config = BOOK_CONFIG[book];
  const itemsPath = join(HERE, config.itemsFile);
  const manifestPath = join(HERE, config.manifestFile);
  const outDir = join(REPO, 'public', 'english-audio', config.outSubdir);
  const cecOutDir = join(REPO, 'public', 'english-audio');
  const wavDir = join(HERE, 'wav');
  const normDir = join(HERE, 'wav-norm');
  const creditsPath = join(cecOutDir, 'AUDIO-CREDITS.md');

  const allItems = readJson(itemsPath);
  const items = seed ? allItems.filter((i) => i.seed) : allItems;
  const manifest = existsSync(manifestPath) ? readJson(manifestPath) : { clips: {} };
  // The Look run reuses CEC clips by hash (R176): identical text + voice +
  // speed already has a recording, so the Look map points at it instead of
  // storing a second copy. The CEC manifest is read-only here.
  const reuse =
    book === 'look'
      ? {
          manifest: existsSync(join(HERE, 'clips.json'))
            ? readJson(join(HERE, 'clips.json'))
            : { clips: {} },
          outDir: cecOutDir,
          prefix: AUDIO_URL_PREFIX,
        }
      : undefined;
  const plan = planClips(items, manifest, outDir, config.prefix, reuse);
  const toGenerate = clipsToRecord(plan);
  const reused = plan.filter((p) => p.action === 'reuse').length;
  const kept = plan.filter((p) => p.action === 'skip').length;
  console.log(
    `plan: ${plan.length} clips (${toGenerate.length} to generate, ${reused} reused from CEC, ${kept} skipped)`,
  );
  if (toGenerate.length === 0) {
    console.log('nothing to generate — map, manifest and credits are still rewritten');
  } else {
    mkdirSync(wavDir, { recursive: true });
    mkdirSync(normDir, { recursive: true });
    mkdirSync(outDir, { recursive: true });

    // 1. Synthesise WAVs with Kokoro (venv python).
    const ttsInput = join(wavDir, 'tts-items.json');
    writeFileSync(
      ttsInput,
      JSON.stringify(
        toGenerate.map((p) => ({ id: p.id, tts: ttsTextFor(p) })),
        null,
        2,
      ),
      'utf8',
    );
    run(join(venv, 'bin', 'python'), [
      join(HERE, 'synthesize.py'),
      '--items',
      ttsInput,
      '--out',
      wavDir,
    ]);

    // 2. RMS-normalise the WAVs (per-file -20 dBFS), then convert each to MP3.
    const wavs = toGenerate.map((p) => join(wavDir, `${p.id}.wav`));
    run(join(venv, 'bin', 'ffmpeg-normalize'), [
      ...wavs,
      '-nt',
      'rms',
      '-t',
      '-20',
      '-ext',
      'wav',
      '-of',
      normDir,
    ]);
    for (const p of toGenerate) {
      toMp3(join(normDir, `${p.id}.wav`), join(outDir, clipFileName(p.id, p.hash)));
    }
  }

  // 2b. Drop stale files for the planned ids: the bare `<id>.mp3` from the
  // step-1 scheme and any older `<id>-<hash8>.mp3`, so the directory holds
  // only the current recording per clip. A reused id keeps nothing here —
  // its recording lives in the CEC dir. The strict match (R94) never
  // deletes an unrelated file that merely shares the id prefix.
  mkdirSync(outDir, { recursive: true });
  const onDisk = new Set(readdirSync(outDir));
  for (const p of plan) {
    const keep = p.action === 'reuse' ? null : clipFileName(p.id, p.hash);
    for (const f of onDisk) {
      if (f !== keep && isClipFile(f, p.id)) unlinkSync(join(outDir, f));
    }
  }

  // 3. Update the manifest + emit the audio map and credits. The map lists
  // every planned item (skip/generate/reuse all resolve: the file is on
  // disk in this book's dir, or in the CEC dir for a reused clip).
  const clips = { ...manifest.clips };
  for (const p of plan) clips[p.id] = { text: p.text, hash: p.hash };
  const nextManifest = { version: 1, voice: VOICE, speed: SPEED, clips };
  writeFileSync(manifestPath, `${JSON.stringify(nextManifest, null, 2)}\n`, 'utf8');
  const entries = [...plan]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((p) => ({ text: p.text, kind: p.kind, url: p.url }));
  for (const file of audioMapFiles(entries, book)) {
    writeFileSync(join(REPO, ...file.rel), file.source, 'utf8');
  }
  const kokoroVersion =
    execFileSync(join(venv, 'bin', 'pip'), ['show', 'kokoro'], { encoding: 'utf8' })
      .split('\n')
      .find((l) => l.startsWith('Version:'))
      ?.slice('Version:'.length)
      .trim() ?? 'unknown';
  writeFileSync(creditsPath, emitCredits({ kokoroVersion, speed: SPEED }), 'utf8');
  console.log(
    `done: ${toGenerate.length} clips generated (${reused} reused from CEC), map + credits written`,
  );
}

if (process.argv[1] !== undefined && import.meta.url === `file://${process.argv[1]}`) {
  main();
}
