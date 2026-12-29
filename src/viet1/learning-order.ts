// The order grade-1 Vietnamese meets its first sounds, rhymes and tones, stage by stage: only
// the order is taken from the book's table of contents, every word in the game is written here.
// A stage may ask only about sounds learned by that stage, distractors included, so each stage
// carries what it adds and `learnedBy` gathers everything up to it.
import { TONES, type Tone } from './syllable';

export interface StageSounds {
  readonly stage: number;
  /** First sounds this stage adds. */
  readonly initials: readonly string[];
  /** Rhymes this stage adds, written without a tone mark. */
  readonly rhymes: readonly string[];
}

const stage = (n: number, initials: string, rhymes: string): StageSounds => ({
  stage: n,
  initials: initials ? initials.split(' ') : [],
  rhymes: rhymes ? rhymes.split(' ') : [],
});

export const STAGE_SOUNDS: readonly StageSounds[] = [
  stage(1, 'b c d đ h k l ch kh', 'a e ê o ô ơ i u ư'),
  stage(2, 'm n g gi gh nh ng ngh', ''),
  stage(3, 'r s t tr th ph qu v x y', 'ia ua ưa y'),
  stage(4, '', ''),
  stage(5, '', 'an ăn ân on ôn ơn en ên in un am ăm âm om ôm ơm em êm im um'),
  stage(6, '', 'ai ay ây oi ôi ơi ui ưi ao eo au âu êu iu ưu'),
  stage(
    7,
    '',
    'ac ăc âc oc ôc uc ưc at ăt ât ot ôt ơt et êt it ut ưt ap ăp âp op ôp ơp ep êp ip up',
  ),
  stage(8, '', 'anh ênh inh ach êch ich ang ăng âng ong ông ung ưng'),
  stage(9, '', 'iêc iên iêp iêng iêm yên iêt iêu yêu'),
  stage(10, '', 'uôi uôm uôc uôt uôn uông ươi ươu ươc ươt ươm ươp ươn ương'),
  stage(11, '', 'oa oe oan oăn oat oăt oai uê uy uân uât uyên uyêt'),
  stage(12, '', 'oac oăc oam oăm uơ oach oăng'),
  stage(13, '', ''),
  stage(14, '', ''),
  stage(15, '', ''),
  stage(16, '', ''),
  stage(17, '', ''),
  stage(18, '', ''),
  stage(19, '', ''),
  stage(20, '', ''),
  stage(21, '', ''),
  stage(22, '', ''),
  stage(23, '', ''),
  stage(24, '', ''),
];

export interface LearnedSounds {
  readonly initials: ReadonlySet<string>;
  readonly rhymes: ReadonlySet<string>;
  readonly tones: ReadonlySet<Tone>;
}

/** Every sound learned by the end of a stage. All six tones come in stage 1. */
export function learnedBy(stageNumber: number): LearnedSounds {
  const initials = new Set<string>(['']);
  const rhymes = new Set<string>();
  for (const sounds of STAGE_SOUNDS) {
    if (sounds.stage > stageNumber) break;
    for (const initial of sounds.initials) initials.add(initial);
    for (const rhyme of sounds.rhymes) rhymes.add(rhyme);
  }
  return { initials, rhymes, tones: new Set(TONES) };
}
