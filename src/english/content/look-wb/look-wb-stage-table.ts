// The LOOK workbook's 21 stages as a tiny table: what each stage is and which LOOK units' words it
// teaches. Readiness reads only this file (it runs on every boot), so it stays free of words,
// scripts and content; the stage units are built from it in look-wb-units.ts.

export type LookWbStageKind = 'starter' | 'lesson' | 'review' | 'starters';

export interface LookWbStageRow {
  readonly stage: number;
  readonly title: string;
  readonly kind: LookWbStageKind;
  /** Map block: `look-wb-0` the Starter, 1–6 two lessons and their review, 7 the Starters. */
  readonly block: number;
  /** LOOK units whose words this stage teaches (0 = the LOOK Starter words). */
  readonly wordUnits: readonly number[];
}

/**
 * Stages whose finished content a child may play: the owner opened all 21 stages (each still opens
 * only after 2 stars on its LOOK prerequisite stage). A stage listed here is the only switch (the
 * units read it too).
 */
export const LOOK_WB_READY_STAGES: readonly number[] = Array.from({ length: 21 }, (_, i) => i + 1);

function lessonBlocks(): LookWbStageRow[] {
  const rows: LookWbStageRow[] = [];
  for (let block = 1; block <= 6; block++) {
    const first = 2 + (block - 1) * 3;
    const [odd, even] = [block * 2 - 1, block * 2];
    rows.push({ stage: first, title: `U${odd}`, kind: 'lesson', block, wordUnits: [odd] });
    rows.push({ stage: first + 1, title: `U${even}`, kind: 'lesson', block, wordUnits: [even] });
    rows.push({
      stage: first + 2,
      title: `Ôn tập ${block}`,
      kind: 'review',
      block,
      wordUnits: [odd, even],
    });
  }
  return rows;
}

/** The 21 workbook stages, in stage order. */
export const LOOK_WB_STAGE_TABLE: readonly LookWbStageRow[] = [
  { stage: 1, title: 'Starter', kind: 'starter', block: 0, wordUnits: [0] },
  ...lessonBlocks(),
  { stage: 20, title: 'Starters 1', kind: 'starters', block: 7, wordUnits: [] },
  { stage: 21, title: 'Starters 2', kind: 'starters', block: 7, wordUnits: [] },
];
