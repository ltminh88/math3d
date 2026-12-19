// Twin report for the own-written extra-book items: lists own lines that share a
// twin key with another own line (same stage, then across stages) or with a line
// of the written sentence banks. Report only: it always exits 0 and never blocks
// a build; a person decides which twins are worth rewriting.
// Run: npm run report:look-ex-twins
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LOOK_EX_OWN_ITEMS } from '../../src/english/content/look-ex/look-ex-own-items';
import { bankLines, ownLines } from '../../src/english/content/look-ex/look-ex-own-items-lines';
import {
  plainSentenceKey,
  twinSentenceKey,
} from '../../src/english/content/look-ex/look-ex-own-items-sentence-key';

interface Located {
  stage: number;
  kind: string;
  line: string;
  where: string;
}

const OWN_DIR = 'src/english/content/look-ex';

/** Source locations of every sentence-shaped string in the own-item block files. */
function sourceLocations(): Map<string, { where: string; stage: number | undefined }[]> {
  const byKey = new Map<string, { where: string; stage: number | undefined }[]>();
  const add = (text: string, where: string, stage: number | undefined) => {
    const key = plainSentenceKey(text);
    if (!key.includes(' ')) return;
    byKey.set(key, [...(byKey.get(key) ?? []), { where, stage }]);
  };
  const files = readdirSync(OWN_DIR)
    .filter((f) => f.startsWith('look-ex-own-items-block-') && f.endsWith('.ts'))
    .filter((f) => !f.endsWith('.test.ts'))
    .sort();
  for (const file of files) {
    const lines = readFileSync(join(OWN_DIR, file), 'utf8').split('\n');
    lines.forEach((text, index) => {
      const where = `${OWN_DIR}/${file}:${index + 1}`;
      let stage: number | undefined;
      for (let back = index; back >= Math.max(0, index - 8) && stage === undefined; back--) {
        const found = lines[back]?.match(/(?:builder|fill|judge|read|match)\((\d+)|stage: (\d+)/);
        if (found) stage = Number(found[1] ?? found[2]);
      }
      for (const quoted of text.matchAll(/'([^']*)'/g)) add(quoted[1] ?? '', where, stage);
      for (const array of text.matchAll(/\[((?:'[^']*',?\s*)+)\]/g)) {
        const words = [...(array[1] ?? '').matchAll(/'([^']*)'/g)].map((m) => m[1] ?? '');
        if (words.length > 1) add(words.join(' '), where, stage);
      }
      const object = text.match(/object: '([^']+)'/)?.[1];
      if (object) {
        for (let ahead = index; ahead <= Math.min(lines.length - 1, index + 6); ahead++) {
          const color = lines[ahead]?.match(/color: '([^']+)'/)?.[1];
          if (color) {
            add(`The ${object} is ${color}.`, where, stage);
            break;
          }
        }
      }
    });
  }
  return byKey;
}

/** Every own sentence line with its stage and source location. */
function locatedOwnLines(): Located[] {
  const locations = sourceLocations();
  const located: Located[] = [];
  for (const entry of LOOK_EX_OWN_ITEMS) {
    for (const line of ownLines(entry)) {
      if (!plainSentenceKey(line).includes(' ')) continue;
      const candidates = locations.get(plainSentenceKey(line)) ?? [];
      const pick = candidates.findIndex((c) => c.stage === entry.stage);
      const chosen = candidates.splice(pick >= 0 ? pick : 0, 1)[0];
      located.push({
        stage: entry.stage,
        kind: entry.kind,
        line,
        where: chosen?.where ?? '(source line not found)',
      });
    }
  }
  return located;
}

function show(lines: readonly Located[]): string {
  return lines.map((l) => `  stage ${l.stage} ${l.kind} ${l.where}: "${l.line}"`).join('\n');
}

function run(): void {
  const own = locatedOwnLines();
  const byKey = new Map<string, Located[]>();
  for (const line of own) {
    const key = twinSentenceKey(line.line);
    byKey.set(key, [...(byKey.get(key) ?? []), line]);
  }
  const twinKeys = [...byKey.entries()].filter(([, lines]) => lines.length > 1);
  const sameStage = twinKeys.filter(([, lines]) =>
    lines.some((l, i) => lines.some((other, j) => j > i && other.stage === l.stage)),
  );
  const crossStage = twinKeys.filter((entry) => !sameStage.includes(entry));

  const bankByKey = new Map<string, string[]>();
  for (const { bank, line } of bankLines()) {
    if (!plainSentenceKey(line).includes(' ')) continue;
    const key = twinSentenceKey(line);
    bankByKey.set(key, [...(bankByKey.get(key) ?? []), `${bank}: "${line}"`]);
  }
  const bankTwins = own.filter((l) => bankByKey.has(twinSentenceKey(l.line)));

  console.log(`Own-written twin report (${own.length} own sentence lines)`);
  console.log(`\n(a) Twin keys with two lines in the same stage: ${sameStage.length} keys`);
  for (const [key, lines] of sameStage) console.log(`${key}\n${show(lines)}`);
  console.log(`\n(b) Twin keys spanning different stages only: ${crossStage.length} keys`);
  for (const [key, lines] of crossStage) console.log(`${key}\n${show(lines)}`);
  console.log(
    `\nTwin keys total: ${twinKeys.length} = ${sameStage.length} same-stage + ${crossStage.length} cross-stage`,
  );
  console.log(`\n(c) Own lines twinning a sentence-bank line: ${bankTwins.length} lines`);
  for (const line of bankTwins) {
    const hits = (bankByKey.get(twinSentenceKey(line.line)) ?? []).slice(0, 2);
    console.log(
      `  stage ${line.stage} ${line.kind} ${line.where}: "${line.line}" twins ${hits.join(' ; ')}`,
    );
  }
}

run();
