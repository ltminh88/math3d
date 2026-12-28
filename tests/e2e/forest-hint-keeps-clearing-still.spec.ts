// At 1000x560 opening a hint must not make the clearing jump: the friends
// (their count chips) stay where they were while the hint text appears.
import { type Page, test } from "@playwright/test";
import { startPlaying } from "./island-run-play-helpers";
import { expect, SLOW_TEST_MS } from "./legacy-live-save-fixtures";

test.use({ locale: "vi-VN" });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(
    info.project.name !== "desktop-chromium",
    "the frame is set by the test itself",
  );
});

const places = (page: Page) =>
  page.evaluate(() => {
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return [
        Math.round(r.x),
        Math.round(r.y),
        Math.round(r.width),
        Math.round(r.height),
      ];
    };
    return {
      panel: box(document.querySelector(".forest-panel") as Element),
      chips: [...document.querySelectorAll(".forest-chip")].map(box),
      hint: (() => {
        const el = document.querySelector(".forest-hint") as HTMLElement;
        return el.hidden ? null : box(el);
      })(),
    };
  });

test("opening a hint at 1000x560 does not move the clearing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 560 });
  await startPlaying(page);
  await page.evaluate(() => {
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ["field"],
    });
    window.__game?.enterLevel("forest" as never);
  });
  await expect(page.locator(".forest-panel")).toBeVisible();
  await expect(page.locator(".forest-chip").first()).toBeVisible();
  await page.waitForTimeout(500);
  const before = await places(page);
  await page.locator(".forest-hint-button").click();
  await expect(page.locator(".forest-hint")).toBeVisible();
  await page.waitForTimeout(500);
  const after = await places(page);
  expect(after.chips.length).toBe(before.chips.length);
  for (let i = 0; i < before.chips.length; i++) {
    const moved = Math.max(
      Math.abs((after.chips[i]?.[0] ?? 0) - (before.chips[i]?.[0] ?? 0)),
      Math.abs((after.chips[i]?.[1] ?? 0) - (before.chips[i]?.[1] ?? 0)),
    );
    expect(moved, `chip ${i} moved`).toBeLessThanOrEqual(2);
  }
});
