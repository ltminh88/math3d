// Which step shows the practice run's current item (split out of
// practice-run.ts): a skill key through the step kit (English lazily), a
// × / : fact through the quiz dialog. The run itself stays in practice-run.ts;
// this only reads it through the getter it is handed.
import type { EnglishSkillId } from '../english/english-types';
import { type FactKey, isSkillKey, parseKey } from '../learning/fact-key';
import type { QuestionOutcome } from '../learning/session-recorder';
import { familyOfSkill } from '../practice/item-for-skill';
import { renderEnglishItemStep } from './practice-run-english-step';
import { renderQuizItemStep } from './practice-run-quiz-step';
import { renderSkillItemStep } from './practice-run-skill-step';
import type { PracticeRunState } from './practice-run-types';

export interface PracticeItemCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
  onLeave(): void;
}

/** Shows the run's current item in the shared dialog. */
export function renderPracticeItem(
  getRun: () => PracticeRunState | null,
  callbacks: PracticeItemCallbacks,
): void {
  const run = getRun();
  if (!run) return;
  run.answeredCurrent = false;
  const { keys, index } = run;
  const key = keys[index] as FactKey;
  const title = run.titleFor(index, keys.length);
  const isLast = index === keys.length - 1;
  run.current?.destroy();
  run.plan = null;
  if (isSkillKey(key)) {
    const parsed = parseKey(key);
    const id = parsed?.op === 'skill' ? parsed.id : '';
    // English Island (Phase 6): one English item in the shared dialog. The
    // widgets load lazily (dynamic import) so the daily dialog's chunk does
    // not carry them until the first English item is shown.
    if (familyOfSkill(id) === 'english') {
      void renderEnglishItemStep(key, id as EnglishSkillId, title, isLast, getRun, callbacks);
      return;
    }
    renderSkillItemStep(key, id, title, isLast, getRun, callbacks);
    return;
  }
  renderQuizItemStep(key, title, isLast, getRun, callbacks);
}
