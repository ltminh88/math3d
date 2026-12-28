import { defineStrings } from '../i18n/i18n';

/** HUD lines that carry a number, so the legacy translator cannot match them whole. */
export const thud = defineStrings('hud', {
  vi: { xpHighest: '{xp} XP · Cấp cao nhất' },
  en: { xpHighest: '{xp} XP · Highest level' },
});
