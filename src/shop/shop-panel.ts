// The shop panel: opens in the shared recovered <dialog> (which pauses the world and restores it
// on close), so it is keyboard and screen-reader reachable like every other dialog. Never opens
// while a level runs. Every action goes through the pure purchase flow; coins spent are taken
// off the HUD's progress view once the store confirms.
import { isLevelRunning } from '../levels/shared/level-gates';
import { formatNumber } from '../numbers/numbers-format';
import { appParentPin } from '../store/parent-pin-settings';
import { openDialog } from '../ui/dialog';
import { gameState } from '../ui/game-state';
import { refreshHud } from '../ui/hud';
import { byId } from '../ui/icons';
import { announce } from '../ui/kit/aria-announcer';
import { englishHomeOpen } from '../ui/learner-landing';
import { connectedStore, flushProgress } from '../ui/progress-sync';
import { showToast } from '../ui/toast-and-persist';
import { cosmeticById } from './cosmetic-catalog';
import { realRewardById } from './real-rewards';
import {
  type GiftActionData,
  type GiftStore,
  isGiftAction,
  runGiftAction,
} from './shop-gift-actions';
import {
  SHOP_TABS,
  type ShopTab,
  type ShopView,
  shopPanelHtml,
  useVerb,
} from './shop-panel-markup';
import { pinActionForKey, wireForgotHold } from './shop-pin-input-wiring';
import { buyCosmetic, equipCosmetic, type ShopStore, unequipItem } from './shop-purchase-flow';
import { cardFocus, rewardBuyStep } from './shop-reward-buy-steps';
import { cosmeticName, tshop } from './shop-strings';
import './shop-panel.css';
import './shop-gifts-card-and-history.css';
import './shop-pin-keypad.css';

type PanelStore = ShopStore & GiftStore;

let view: ShopView = { tab: 'vlm-outfit', confirming: undefined, message: '' };
let busy = false;

/** Re-renders the panel and puts focus back on `focus` (a selector inside the panel). */
function render(store: PanelStore, focus?: string): void {
  const pin = appParentPin();
  const parent = { hasPin: pin.hasPin(), resets: pin.resets() };
  openDialog(tshop('title'), shopPanelHtml(store.getSnapshot(), view, Date.now(), parent), 'shop');
  const panel = document.querySelector<HTMLElement>('.shop-panel');
  if (!panel) return;
  panel.onclick = (event) => onClick(store, event);
  panel.onkeydown = (event) => {
    const key = view.pin ? pinActionForKey(event) : undefined;
    if (!key) return onTabKey(store, event);
    event.preventDefault();
    dispatch(store, key.action, key.data);
  };
  wireForgotHold(panel, () => dispatch(store, 'pin-forgot', { item: 'pin' }));
  if (view.message) announce(view.message);
  const target = focus ? panel.querySelector<HTMLElement>(focus) : undefined;
  (target ?? byId(`shop-tab-${view.tab}`)).focus();
}

function setView(store: PanelStore, patch: Partial<ShopView>, focus?: string): void {
  view = { ...view, ...patch };
  render(store, focus);
}

/** Arrow keys move between the tabs (WAI-ARIA tabs pattern). */
function onTabKey(store: PanelStore, event: KeyboardEvent): void {
  if (!(event.target as HTMLElement).matches('.shop-tab')) return;
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  const step = event.key === 'ArrowRight' ? 1 : -1;
  const index = SHOP_TABS.indexOf(view.tab);
  const tab = SHOP_TABS.at((index + step) % SHOP_TABS.length) as ShopTab;
  setView(store, {
    tab,
    confirming: undefined,
    pinNeededFor: undefined,
    message: '',
    boughtReward: undefined,
  });
}

async function run(store: PanelStore, action: string, id: string): Promise<void> {
  const reward = realRewardById(id);
  if (reward) {
    const step = await rewardBuyStep(store, action, reward, appParentPin());
    return step && setView(store, step.patch, step.focus);
  }
  const item = cosmeticById(id);
  if (!item) return;
  const name = cosmeticName(id);
  if (action === 'cancel')
    return setView(store, { confirming: undefined, message: '' }, cardFocus(id));
  if (action === 'ask') {
    const missing = item.price - store.getSnapshot().wallet.coins;
    if (missing > 0)
      return setView(
        store,
        { message: tshop('notEnough', { missing: formatNumber(missing) }) },
        cardFocus(id),
      );
    return setView(
      store,
      { confirming: id, message: '' },
      `[data-card="${id}"] [data-action="buy"]`,
    );
  }
  if (action === 'buy') {
    const result = await buyCosmetic(store, item);
    if (result.ok) {
      gameState.progress.coins = Math.max(0, gameState.progress.coins - item.price);
      refreshHud();
    }
    const message = result.ok
      ? tshop('bought', { name, action: useVerb(item.slot) })
      : result.reason === 'insufficient-coins'
        ? tshop('notEnough', { missing: formatNumber(result.missing) })
        : '';
    return setView(store, { confirming: undefined, message }, cardFocus(id));
  }
  if (action === 'equip') await equipCosmetic(store, item);
  if (action === 'unequip') await unequipItem(store, item);
  const message = action === 'equip' ? tshop('worn', { name }) : tshop('removed', { name });
  setView(store, { message }, cardFocus(id));
}

function onClick(store: PanelStore, event: MouseEvent): void {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!button || busy) return;
  if (button.dataset.tab) {
    setView(store, {
      tab: button.dataset.tab as ShopTab,
      confirming: undefined,
      pinNeededFor: undefined,
      message: '',
      boughtReward: undefined,
    });
    return;
  }
  const { action, item } = button.dataset;
  if (!action || !item) return;
  // A pointer must hold "forgot PIN" (wireForgotHold); a keyboard press (detail 0) goes on.
  if (action === 'pin-forgot' && event.detail !== 0) return;
  dispatch(store, action, button.dataset);
}

function dispatch(store: PanelStore, action: string, data: GiftActionData): void {
  if (busy) return;
  busy = true;
  const work = isGiftAction(action)
    ? runGiftAction({ store, pin: appParentPin() }, view, action, data).then((step) =>
        setView(store, step.patch, step.focus),
      )
    : run(store, action, data.item ?? '');
  work
    .catch((err: unknown) => {
      console.error('Shop action failed', err);
      setView(store, { confirming: undefined, pin: undefined, message: tshop('failed') });
    })
    .finally(() => {
      busy = false;
    });
}

/** Opens the shop (stall or HUD button). Ignored inside a level or before the game starts. */
export function openShop(): void {
  if (!(gameState.world?.active || englishHomeOpen()) || isLevelRunning()) return;
  const store = connectedStore();
  if (!store) {
    showToast(tshop('unavailable'));
    return;
  }
  view = {
    tab: view.tab,
    confirming: undefined,
    pinNeededFor: undefined,
    message: '',
    boughtReward: undefined,
  };
  // Pending quiz coins reach the wallet first, so the panel shows what the HUD shows.
  void flushProgress().then(() => render(store));
}
