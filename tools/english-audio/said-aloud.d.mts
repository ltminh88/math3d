// Types for said-aloud.mjs, so `tsc --noEmit` can check the tests that import it.
export declare const LETTER_NAMES: Readonly<Record<string, string>>;
export declare const LEAD_IN: string;
export declare const SENTENCES_BEHIND_LEAD_IN: ReadonlySet<string>;
export declare const WORDS_SAID_ALONE: ReadonlySet<string>;
export declare function saidAs(ttsText: string): string;
