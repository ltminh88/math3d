import { defineConfig, devices } from '@playwright/test';

// SwiftShader keeps WebGL available in headless CI; e2e asserts state, not pixels.
// E2E_PORT lets parallel worktrees run e2e side by side without reusing each other's server.
const port = Number(process.env.E2E_PORT ?? 4173);
const baseURL = `http://localhost:${port}`;
const safari = !!process.env.SAFARI;
const webglArgs = safari
  ? []
  : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

/**
 * Logic-only specs (save/migration, leaks, lesson/daily/quest logic, shop, PWA):
 * their result does not depend on the viewport, so they run in full on
 * desktop-chromium and tablet-portrait (the child's iPad) and are skipped on
 * mobile-pixel and tablet-landscape, which keep every layout/touch/level spec.
 */
const VIEWPORT_INDEPENDENT = [
  /\/[a-z0-9-]+-leak\.spec\.ts$/,
  /\/lesson-(walkthrough|practice|scenes-[a-z]+)\.spec\.ts$/,
  /\/(legacy|save|stage)-[a-z0-9-]+\.spec\.ts$/,
  /\/(daily|shop|quest-chain)[a-z0-9-]*\.spec\.ts$/,
  /\/(full-chain|pwa-offline|stale-build-reload|sticker-book|learning-quiz-options)\.spec\.ts$/,
  /\/(reasoning-rounds|paused-[a-z-]+|level-draw-calls|keyboard-focus-blur)\.spec\.ts$/,
  /\/(chapter[23]-[a-z-]+|english-pack-unlock|english-shell-strings)\.spec\.ts$/,
];

type Device = (typeof devices)[string];
/** Keep the iPad viewport/UA/touch but run it on Chromium (the only engine installed). */
function tablet(device: Device) {
  const { defaultBrowserType: _webkit, ...rest } = device;
  return {
    ...rest,
    browserName: safari ? ('webkit' as const) : ('chromium' as const),
    hasTouch: true,
    isMobile: true,
  };
}

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // CI also writes per-test durations as JSON: its log shows annotations and a row of dots,
  // so it cannot say which spec made a shard slow. CI uploads the file (see ci.yml).
  reporter: process.env.CI
    ? [['github'], ['json', { outputFile: 'playwright-report/e2e-timing.json' }]]
    : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    // Failure screenshots land in test-results/ next to the trace; CI uploads
    // test-results/ on a failed e2e job (see .github/workflows/ci.yml).
    screenshot: 'only-on-failure',
    launchOptions: { args: webglArgs },
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: { args: webglArgs } },
    },
    {
      name: 'mobile-pixel',
      testIgnore: VIEWPORT_INDEPENDENT,
      use: { ...devices['Pixel 7'], hasTouch: true, launchOptions: { args: webglArgs } },
    },
    // iPad Pro 11 viewports on Chromium: touch + coarse pointer, same SwiftShader WebGL.
    {
      name: 'tablet-portrait',
      use: { ...tablet(devices['iPad Pro 11']), launchOptions: { args: webglArgs } },
    },
    {
      name: 'tablet-landscape',
      testIgnore: VIEWPORT_INDEPENDENT,
      use: { ...tablet(devices['iPad Pro 11 landscape']), launchOptions: { args: webglArgs } },
    },
    // Safari's own engine, for the few specs about what Chrome cannot show (the children play
    // on iPads). It needs `npx playwright install webkit`.
    {
      name: 'ipad-safari',
      testMatch: /-in-safari\.spec\.ts$/,
      use: { ...devices['iPad Pro 11 landscape'], launchOptions: { args: [] } },
    },
  ],
  webServer: {
    command: `npm run build:test && npm run preview -- --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
