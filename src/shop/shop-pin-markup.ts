// Markup of the parent-PIN keypad drawn inside the shop panel (no nested dialog, no <input>, so
// no system keyboard covers it and the browser never offers to remember the PIN). Four dots
// show how many digits are in; the digits themselves are never written into the page.
import { tgift } from './shop-gift-strings';
import { PIN_LENGTH, type PinEntry } from './shop-pin-entry-flow';

const KEY_ORDER = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

/** The pad is drawn anew after every digit; the same digit twice, however fast, is still meant. */
const SAME_KEY = 'data-double-tap="again"';

const digitKey = (d: string): string =>
  `<button type="button" class="pin-key" data-action="digit" data-item="pin" data-digit="${d}" ${SAME_KEY}>${d}</button>`;

/** "Forgot PIN": a pointer must hold it 3 s (a keyboard press goes straight to the question). */
export const forgotButtonHtml = (): string =>
  `<button type="button" class="text-button pin-forgot" data-action="pin-forgot" data-item="pin"><span class="pin-forgot-fill" aria-hidden="true"></span><span class="pin-forgot-label">${tgift('forgotPin')}</span></button>`;

function dotsHtml(count: number): string {
  const dots = Array.from(
    { length: PIN_LENGTH },
    (_, i) => `<span class="pin-dot${i < count ? ' filled' : ''}"></span>`,
  ).join('');
  return `<p class="pin-dots" role="img" aria-label="${tgift('pinDots', { count })}">${dots}</p>`;
}

export function pinScreenHtml(entry: PinEntry, context: string, status: string): string {
  const full = entry.digits.length === PIN_LENGTH;
  const canForget = entry.purpose === 'verify' || entry.purpose === 'change-old';
  const keys = [
    ...KEY_ORDER.map(digitKey),
    `<button type="button" class="pin-key pin-erase" data-action="pin-erase" data-item="pin" ${SAME_KEY}>${tgift('pinErase')}</button>`,
    digitKey('0'),
    `<button type="button" class="primary pin-key pin-ok" data-action="pin-ok" data-item="pin"${full ? '' : ' disabled'}>${tgift('pinOk')}</button>`,
  ].join('');
  const side = `<div class="pin-side"><h3 id="shop-pin-title" tabindex="-1">${tgift(`pinTitle-${entry.purpose}`)}</h3><p class="pin-context">${context}</p>${dotsHtml(entry.digits.length)}${status}<div class="pin-side-actions"><button type="button" class="secondary" data-action="pin-cancel" data-item="pin">${tgift('pinCancel')}</button>${canForget ? forgotButtonHtml() : ''}</div></div>`;
  return `<section class="pin-screen" aria-labelledby="shop-pin-title">${side}<div class="pin-keypad" role="group" aria-label="${tgift('keypadLabel')}">${keys}</div></section>`;
}

export function forgotConfirmHtml(status: string): string {
  return `<section class="pin-screen pin-forgot-confirm" aria-labelledby="shop-pin-title"><div class="pin-side"><h3 id="shop-pin-title" tabindex="-1">${tgift('forgotTitle')}</h3><p class="pin-context">${tgift('forgotQuestion')}</p>${status}<div class="pin-side-actions"><button type="button" class="primary" data-action="pin-forgot-yes" data-item="pin">${tgift('forgotYes')}</button><button type="button" class="secondary" data-action="pin-forgot-no" data-item="pin">${tgift('forgotNo')}</button></div></div></section>`;
}
