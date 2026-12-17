// The extra book's 57 stages as a tiny table: what each stage is, which LOOK units' words it
// teaches, how many rounds it plays and the workbook stage whose own-content pools match its
// unit. Readiness and the item generators read only this file (they run on every boot / every
// round), so it stays free of words, scripts and content; the stage units are built from it
// in look-ex-units.ts, and each section's exercise kinds live in look-ex-stage-kinds.ts.

export type LookExStageKind = 'starter' | 'lesson' | 'review' | 'reading-extra' | 'bonus';

export interface LookExStageRow {
  readonly stage: number;
  readonly title: string;
  readonly kind: LookExStageKind;
  /** Map block: `look-ex-0` the Starter, 1–6 two units with their review or extra stage. */
  readonly block: number;
  /** LOOK units whose words this stage teaches (0 = the LOOK Starter words). */
  readonly wordUnits: readonly number[];
  /** Rounds in one run: lessons 10, review / Reading Extra / Bonus 8. */
  readonly rounds: number;
  /** The workbook stage whose own-content pools (spelling, builder, …) fit this stage's unit. */
  readonly contentStage: number;
}

/**
 * Stages whose finished content a child may play: every stage plays from the LOOK content its
 * unit has taught, so all 57 are ready (each still opens only after 2 stars on its LOOK
 * prerequisite stage). A stage listed here is the only switch (the units read it too).
 */
export const LOOK_EX_READY_STAGES: readonly number[] = Array.from({ length: 57 }, (_, i) => i + 1);

/** The workbook lesson stage of a LOOK unit (0 = the Starter stage). */
const workbookStageOf = (unit: number): number => (unit === 0 ? 1 : unit + Math.ceil(unit / 2));

/** The workbook review stage closing a two-unit block (block 1 = U1&2, …, block 6 = U11&12). */
const workbookReviewStage = (block: number): number => block * 3 + 1;

function stageRows(): LookExStageRow[] {
  const rows: LookExStageRow[] = [];
  const add = (
    title: string,
    kind: LookExStageKind,
    block: number,
    wordUnits: readonly number[],
    contentStage: number,
  ): void => {
    rows.push({
      stage: rows.length + 1,
      title,
      kind,
      block,
      wordUnits,
      rounds: kind === 'lesson' || kind === 'starter' ? 10 : 8,
      contentStage,
    });
  };
  add('Starter · 1&2', 'starter', 0, [0], workbookStageOf(0));
  add('Starter · 3&4', 'starter', 0, [0], workbookStageOf(0));
  for (let unit = 1; unit <= 12; unit++) {
    const block = Math.ceil(unit / 2);
    for (const part of ['1&2', '3&4', '5&6', '7 & ôn'])
      add(`U${unit} · ${part}`, 'lesson', block, [unit], workbookStageOf(unit));
    if (unit % 2 === 1) continue;
    if (unit === 4 || unit === 8 || unit === 12)
      add(`Reading Extra ${unit / 4}`, 'reading-extra', block, [unit], workbookReviewStage(block));
    else
      add(`Ôn U${unit - 1}&${unit}`, 'review', block, [unit - 1, unit], workbookReviewStage(block));
  }
  add('Bonus School Trip', 'bonus', 6, [12], workbookReviewStage(6));
  return rows;
}

/** The 57 extra-book stages, in book order. */
export const LOOK_EX_STAGE_TABLE: readonly LookExStageRow[] = stageRows();

/** Whether a unit id is an extra-book unit (`look-ex-unit-<stage>`). */
export const isLookExUnit = (unit: { readonly id: string }): boolean =>
  unit.id.startsWith('look-ex-unit-');

/**
 * The workbook content stage a unit's own-content pools key on: an extra-book stage uses the
 * workbook stage of its unit, every other unit its own stage.
 */
export function contentStageOf(unit: { readonly id: string; readonly stage: number }): number {
  if (!isLookExUnit(unit)) return unit.stage;
  return LOOK_EX_STAGE_TABLE.find((row) => row.stage === unit.stage)?.contentStage ?? unit.stage;
}
