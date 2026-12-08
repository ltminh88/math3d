// Milo's current bridge run: one run is one time Milo asks at a bridge until
// the dialog closes. The run opens on the dialog's first question (or when
// the profile changes) and records each shown question as it appears, so the
// next run of the same profile can steer around it. The scope is
// `${profile}:milo`, one list per child.
import { type LastRun, type LastRunItems, lastRunItems } from '../learning/last-run-items';
import { miloBridgeFingerprint } from './milo-bridge-pick';
import type { TableQuestionForm } from './table-question-forms';

/** A shown Milo bridge question, as far as its fingerprint goes. */
export interface MiloShownQuestion {
  factKey: string;
  form?: TableQuestionForm;
}

export interface MiloBridgeRun {
  /** Opens a new run when this is the dialog's first question or the profile changed. */
  beginIfNeeded(profileId: string, isFirstQuestion: boolean): void;
  /** Fingerprints the previous Milo run showed, or undefined when there is none (old path). */
  readonly avoid: readonly number[] | undefined;
  /** Fingerprints this run showed, oldest first. */
  readonly shown: readonly number[];
  /** Records a shown bridge question, if it asks a table fact. */
  record(question: MiloShownQuestion): void;
}

export function createMiloBridgeRun(items: LastRunItems = lastRunItems): MiloBridgeRun {
  let current: { run: LastRun; shown: number[]; profile: string } | null = null;
  return {
    beginIfNeeded(profileId, isFirstQuestion) {
      if (current && current.profile === profileId && !isFirstQuestion) return;
      current = { run: items.begin(`${profileId}:milo`), shown: [], profile: profileId };
    },
    get avoid() {
      return current && current.run.previous.length > 0 ? current.run.previous : undefined;
    },
    get shown() {
      return current?.shown ?? [];
    },
    record(question) {
      if (!current) return;
      const fp = miloBridgeFingerprint(question);
      if (fp === undefined) return;
      current.shown.push(fp);
      current.run.record(fp);
    },
  };
}
