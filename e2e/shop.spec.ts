import AxeBuilder from '@axe-core/playwright';
import { expect, ids, test } from './fixtures';

test('browse, search, open a phone and add it to the cart', async ({ page, api }) => {
  await page.goto('/');
  const list = page.getByRole('list', { name: 'Phones' });
  await expect(list.getByRole('listitem')).toHaveCount(4);

  await page.getByRole('searchbox', { name: 'Search by brand or model' }).fill('iconia tab');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(page).toHaveURL(/\?q=iconia\+tab/);

  await list.getByRole('link', { name: 'Acer Iconia Tab A700' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Iconia Tab A700' })).toBeVisible();

  const add = page.getByRole('button', { name: 'Add to cart' });
  await expect(add).toBeDisabled();
  await page.getByRole('radio', { name: '32 GB' }).check();
  await page.getByRole('group', { name: 'Colour' }).getByRole('radio').first().check();
  await add.click();

  await expect(page.getByText('Cart, 1 item')).toBeVisible();
  expect(api.cartRequests).toEqual([{ id: ids.tabA700, colorCode: 1000, storageCode: 2001 }]);

  await page.getByRole('link', { name: 'Back to all phones' }).click();
  await expect(page).toHaveURL(/\?q=iconia\+tab$/);
  await expect(page.getByText('Cart, 1 item')).toBeVisible();
});

test('a product URL opened directly works in the production build', async ({ page }) => {
  await page.goto(`/product/${ids.talkS}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Iconia Talk S' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(
    'Acer Iconia Talk S',
  );
});

test('the cart count survives a reload', async ({ page }) => {
  await page.goto(`/product/${ids.flash}`);
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Cart, 2 items')).toBeVisible();

  await page.reload();
  await expect(page.getByText('Cart, 2 items')).toBeVisible();
});

test('product data is served from the cache within the hour', async ({ page }) => {
  let listCalls = 0;
  page.on('request', (request) => {
    if (request.url().endsWith('/api/product')) listCalls += 1;
  });
  await page.goto('/');
  await expect(page.getByRole('list', { name: 'Phones' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('list', { name: 'Phones' })).toBeVisible();
  expect(listCalls).toBe(1);
});

test('the grid never shows more than four columns', async ({ page }, testInfo) => {
  await page.goto('/');
  const items = page.getByRole('list', { name: 'Phones' }).getByRole('listitem');
  await expect(items).toHaveCount(4);
  const tops = await items.evaluateAll((nodes) =>
    nodes.map((node) => Math.round(node.getBoundingClientRect().top)),
  );
  const firstRow = tops.filter((top) => top === tops[0]).length;
  expect(firstRow).toBeLessThanOrEqual(4);
  if (testInfo.project.name === 'mobile') expect(firstRow).toBe(2);
  else expect(firstRow).toBe(4);
});

test('the search and cards are usable with the keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('list', { name: 'Phones' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();

  const search = page.getByRole('searchbox');
  await search.focus();
  await page.keyboard.type('flash');
  await expect(page.getByRole('list', { name: 'Phones' }).getByRole('listitem')).toHaveCount(1);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'alcatel Flash (2017)' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Flash (2017)' })).toBeVisible();
});

test('fast typing and mid-text edits keep every character', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('list', { name: 'Phones' })).toBeVisible();
  const search = page.getByRole('searchbox');

  await search.pressSequentially('iconia tab a700');
  await expect(search).toHaveValue('iconia tab a700');
  await expect(page).toHaveURL(/\?q=iconia\+tab\+a700$/);

  await search.press('Home');
  await search.pressSequentially('acer ');
  await expect(search).toHaveValue('acer iconia tab a700');
});

test('the search text follows back and home navigation', async ({ page }) => {
  await page.goto('/?q=flash');
  const search = page.getByRole('searchbox');
  await expect(search).toHaveValue('flash');

  await page.getByRole('link', { name: 'Phone Shop' }).click();
  await expect(search).toHaveValue('');

  await page.goBack();
  await expect(search).toHaveValue('flash');
});

for (const path of ['/', `/product/${ids.tabA700}`]) {
  test(`no automatically detectable accessibility issues on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('status').first()).toBeAttached();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}
