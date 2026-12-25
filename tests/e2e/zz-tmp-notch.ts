import type { Page } from '@playwright/test';
// [side, bottom] in CSS px: the widest strips among the iPhones that show this frame (enlarged display included).
const STRIPS: Record<string, [number, number]> = {
  '693x320': [49, 17], '696x320': [49, 17], '812x325': [50, 21], '812x375': [53, 21], '844x340': [47, 21], '844x390': [47, 21],
  '852x343': [59, 21], '852x393': [59, 21], '874x352': [62, 21], '874x402': [62, 21], '896x364': [48, 21], '896x414': [48, 21],
  '926x378': [47, 21], '926x428': [47, 21], '932x380': [59, 21], '932x430': [59, 21], '956x390': [62, 21], '956x440': [62, 21],
};
export async function setFrame(page: Page, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  if (!process.env.NOTCH) return;
  const [side, bottom] = STRIPS[`${width}x${height}`] ?? [0, 0];
  const p = page as Page & { cdpNotch?: { send(m: string, a: unknown): Promise<unknown> } };
  p.cdpNotch ??= (await page.context().newCDPSession(page)) as never;
  await p.cdpNotch?.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: side, right: side, bottom } });
}
