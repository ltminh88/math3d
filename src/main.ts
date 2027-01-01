// Entry: self-hosted fonts, then the original stylesheet, then the game (shell, controls, 3D world), then WebMCP.
import './styles/fonts.css';
import './styles/game/game-styles-index.css';
import './ui/dialog-close-touch-floor.css';
import './ui/guide-sign-moved-aside.css';
import './ui/ipad-dialogs.css';
import './ui/question-box-place.css';
import './styles/phone-dialogs.css';
import './styles/phone-sticker-book.css';
import './styles/half-ipad-dialogs.css';
import './styles/start-screen-clear-of-the-top-bar.css';
import { bootstrapGame } from './ui/bootstrap-game';
import { registerServiceWorker } from './ui/sw-update-prompt';
import { registerProgressTool } from './webmcp/progress-tool';

void bootstrapGame();
registerProgressTool();
registerServiceWorker();

// Dev-only perf probe; Vite drops the whole branch from production builds.
if (import.meta.env.DEV && new URLSearchParams(location.search).get('debug') === 'fps') {
  void import('./dev/fps-overlay').then((m) => m.startFpsOverlay());
}
