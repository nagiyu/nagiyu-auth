import { test, expect } from '@playwright/test';

const MOBILE_WIDTH = 390;
// 表に切り替わる幅 (900px) の直前。6 列の表が入れ物に収まらない幅
const TABLET_WIDTH = 899;
const DESKTOP_WIDTH = 1280;

// メモの上限いっぱいの長さ。短いと、潰れた列で行が高くなる現象が出ない
const LONG_NOTE = 'あ'.repeat(200);
const FUTURE = Date.UTC(2099, 11, 31, 14, 59, 59, 999);

const USER = {
  userId: 'user-grants',
  googleId: 'google-grants',
  email: 'grants@example.com',
  name: '権利のあるユーザー',
  roles: [],
  roleGrants: [
    {
      grantId: 'g-long',
      roleId: 'livetalk-standard',
      source: 'manual',
      sourceRef: LONG_NOTE,
      expiresAt: FUTURE,
      createdAt: 0,
      updatedAt: 0,
    },
    {
      grantId: 'g-short',
      roleId: 'quick-clip-pro',
      source: 'manual',
      sourceRef: '寄付',
      expiresAt: FUTURE,
      createdAt: 0,
      updatedAt: 0,
    },
  ],
  createdAt: 0,
  updatedAt: 0,
};

test.beforeEach(async ({ page }) => {
  await page.route(`**/api/users/${USER.userId}`, (route) => route.fulfill({ json: USER }));
});

test.describe('ユーザー編集の課金の権利 (スマホ幅)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: MOBILE_WIDTH, height: 844 });
    await page.goto(`/dashboard/users/${USER.userId}/edit`);
    await expect(page.getByTestId('grant-cards')).toBeVisible();
  });

  test('カードで出て、表は見えず、ページも横に広がらない', async ({ page }) => {
    await expect(page.getByTestId('grant-table')).toBeHidden();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(MOBILE_WIDTH);
  });

  test('状態の札と操作のボタンが、横にスクロールせずに画面内に収まる', async ({ page }) => {
    const cards = await page.getByTestId('grant-card').all();
    expect(cards).toHaveLength(USER.roleGrants.length);
    for (const card of cards) {
      for (const target of [
        card.getByText('有効', { exact: true }),
        card.getByRole('button', { name: '期限の変更' }),
        card.getByRole('button', { name: '取り消し' }),
      ]) {
        const box = await target.boundingBox();
        if (!box) {
          throw new Error('札かボタンの位置を取得できませんでした');
        }
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(MOBILE_WIDTH);
      }
    }
  });

  test('長いメモのカードは、メモが幅いっぱいに折り返されて高くなりすぎない', async ({ page }) => {
    const card = page.getByTestId('grant-card').filter({ hasText: LONG_NOTE });
    const box = await card.boundingBox();
    if (!box) {
      throw new Error('カードの位置を取得できませんでした');
    }
    // 200 文字は、1 行に 20 文字ほど入れば 10 行あまりで収まる
    expect(box.height).toBeLessThan(844);
  });
});

test('ユーザー編集の課金の権利 (タブレット幅) はカードで出て、ページも横に広がらない', async ({
  page,
}) => {
  await page.setViewportSize({ width: TABLET_WIDTH, height: 900 });
  await page.goto(`/dashboard/users/${USER.userId}/edit`);
  await expect(page.getByTestId('grant-cards')).toBeVisible();
  await expect(page.getByTestId('grant-table')).toBeHidden();
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(TABLET_WIDTH);
});

test.describe('ユーザー編集の課金の権利 (PC 幅)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: DESKTOP_WIDTH, height: 900 });
    await page.goto(`/dashboard/users/${USER.userId}/edit`);
    await expect(page.getByTestId('grant-table')).toBeVisible();
  });

  test('表で出て、カードは見えず、表は入れ物に収まる', async ({ page }) => {
    await expect(page.getByTestId('grant-cards')).toBeHidden();
    const overflow = await page
      .getByTestId('grant-table')
      .evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('長いメモの行が、画面の半分より高くならない', async ({ page }) => {
    const row = page.getByTestId('grant-row').filter({ hasText: LONG_NOTE });
    const box = await row.boundingBox();
    if (!box) {
      throw new Error('行の位置を取得できませんでした');
    }
    expect(box.height).toBeLessThan(450);
  });
});
