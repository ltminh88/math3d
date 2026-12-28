// Tapping book, help or settings while a level loads: openDialog refuses
// (it stays closed), so the wiring after it must not dereference the
// dialog's missing elements.
import { describe, expect, it, vi } from "vitest";

vi.mock("./dialog", () => ({
  // Refused, as while a level runs: nothing opens, dialogKind stays ''.
  openDialog: vi.fn(),
  closeDialog: vi.fn(),
}));
vi.mock("./icons", () => ({
  byId: (id: string) => {
    throw new TypeError(
      `Cannot set properties of null (setting 'onclick') #${id}`,
    );
  },
  icon: () => "",
}));
vi.mock("./game-state", () => ({
  gameState: { dialogKind: "", progress: { table: 2, xp: 0 }, audio: {} },
  defaultProgressView: () => ({}),
  getWorld: () => ({}),
}));
vi.mock("./book-help-touch-text", () => ({ touchHelpHtml: () => "" }));
vi.mock("./boot-window-action-gate", () => ({ whenStoreReady: vi.fn() }));
vi.mock("./pointer-kind", () => ({ isCoarsePointer: () => false }));
vi.mock("./progress-sync", () => ({
  factCountsView: () => ({}),
  saveGameMeta: vi.fn(),
  connectedStore: () => null,
  flushProgress: vi.fn(),
  replaceAllProgress: vi.fn(),
}));
vi.mock("./quiz-dialog", () => ({ openQuiz: vi.fn() }));
vi.mock("../store/app-settings", () => ({
  appSettings: { get: () => ({ sound: true, music: true }), update: vi.fn() },
}));
vi.mock("../store/profile-replacement", () => ({
  emptyProgressRecords: () => ({}),
}));
vi.mock("./hud", () => ({ refreshHud: vi.fn() }));
vi.mock("./last-area-game-hooks", () => ({
  forgetLastArea: vi.fn(),
  lastAreaResetDidNotLand: vi.fn(),
}));
vi.mock("./learner-landing", () => ({ mathAllowed: () => true }));
vi.mock("./menu-language-start", () => ({ returnToMenu: vi.fn() }));
vi.mock("./profile-picker", () => ({ openProfilePicker: vi.fn() }));
vi.mock("./render-progress", () => ({ renderProgress: vi.fn() }));
vi.mock("./save-code-dialog", () => ({
  openSaveCodeExport: vi.fn(),
  openSaveCodeImport: vi.fn(),
}));
vi.mock("./settings-question-voice", () => ({
  questionVoiceSettingsHtml: () => "",
  wireQuestionVoiceSettings: vi.fn(),
}));
vi.mock("./save-code-strings", () => ({ ts: (k: string) => k }));
vi.mock("./profile-picker-strings", () => ({ tp: (k: string) => k }));
vi.mock("./toast-and-persist", () => ({ showToast: vi.fn() }));

const { openBook, openHelp } = await import("./book-help-dialogs");
const { openSettings } = await import("./settings-dialog");

describe("dialog refused while a level loads", () => {
  it("the book does not throw", () => {
    expect(() => openBook()).not.toThrow();
  });
  it("help does not throw", () => {
    expect(() => openHelp()).not.toThrow();
  });
  it("settings does not throw", () => {
    expect(() => openSettings()).not.toThrow();
  });
});
