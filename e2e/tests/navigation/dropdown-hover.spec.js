/**
 * dropdown-hover.spec.js
 * 迴歸測試 — 頂部導覽列下拉選單必須「停得住」，讓使用者有機會點到裡面的項目。
 *
 * 病灶（2026-08-31 修復）：面板用 `mt-1` 拉開與觸發鈕的間距，那 4px 空隙不屬於
 * 任何一個 hover 區域的 DOM 子樹，游標往下移動時會先落進空隙 → 觸發 mouseleave
 * → 面板被卸載，使用者永遠點不到「登入」。修法是改用 `pt-1`（內距屬於元素本身）。
 */

const { test, expect } = require('@playwright/test');

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

/** 像真人一樣把游標從 a 元素「移動」到 b 元素（逐格 mousemove，會經過兩者之間的間距） */
async function dragPointer(page, from, to) {
  const a = await from.boundingBox();
  const b = await to.boundingBox();
  expect(a, '觸發鈕應該有版面尺寸').toBeTruthy();
  expect(b, '選單項目應該有版面尺寸').toBeTruthy();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 25 });
}

test.describe('🖱️ 導覽列下拉 — 滑鼠移過去不能消失', () => {
  test.use({ viewport: DESKTOP });
  // 這組驗的是桌機 hover 行為；行動裝置沒有 hover，走的是漢堡選單那條路徑
  test.skip(({ isMobile }) => !!isMobile, '行動裝置不適用 hover 測試');

  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
  });

  test('「系友專區」→ 游標移到「登入」時面板仍在，且點得下去', async ({ page }) => {
    const trigger = page.locator('button', { hasText: '系友專區' }).first();
    await expect(trigger).toBeVisible({ timeout: 15000 });

    await trigger.hover();
    const login = page.locator('a[href="/login"]:visible').first();
    await expect(login, 'hover 後應該展開面板').toBeVisible();

    await dragPointer(page, trigger, login);
    await expect(login, '游標移動途中面板不可以關閉').toBeVisible();

    await page.mouse.down();
    await page.mouse.up();
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });

  test('「系友會介紹」→ 游標移到最後一個項目時面板仍在', async ({ page }) => {
    const trigger = page.locator('button', { hasText: '系友會介紹' }).first();
    await expect(trigger).toBeVisible({ timeout: 15000 });

    await trigger.hover();
    const lastItem = page.locator('a[href="/IC/contactUs"]:visible').first();
    await expect(lastItem, 'hover 後應該展開面板').toBeVisible();

    await dragPointer(page, trigger, lastItem);
    await expect(lastItem, '游標移動途中面板不可以關閉').toBeVisible();
  });

  test('hover 打開後再點觸發鈕，不該把自己關掉', async ({ page }) => {
    const trigger = page.locator('button', { hasText: '系友專區' }).first();
    await trigger.hover();
    const login = page.locator('a[href="/login"]:visible').first();
    await expect(login).toBeVisible();

    await trigger.click();
    await expect(login, '使用者點標題的意圖是「開啟」，不是「收合」').toBeVisible();
  });

  test('Esc 可以關閉下拉', async ({ page }) => {
    const trigger = page.locator('button', { hasText: '系友專區' }).first();
    await trigger.hover();
    await expect(page.locator('a[href="/login"]:visible').first()).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.locator('a[href="/login"]:visible')).toHaveCount(0);
  });

  test('觸發鈕的 aria-expanded 要跟著開合狀態走', async ({ page }) => {
    const trigger = page.locator('button', { hasText: '系友專區' }).first();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.hover();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });
});

test.describe('📱 手機版導覽 — 登入仍在展開選單內', () => {
  test.use({ viewport: MOBILE });

  test('點漢堡鈕展開後可以點到登入', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});

    await page.locator('button[aria-label="Toggle navigation"]').click();
    const login = page.locator('a[href="/login"]:visible').first();
    await expect(login).toBeVisible();
    await login.click();
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });
});
