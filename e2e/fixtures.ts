import { test as base, type Page } from '@playwright/test';
import productDetails from '../src/test/fixtures/product-details.json' with { type: 'json' };
import productList from '../src/test/fixtures/product-list.json' with { type: 'json' };

export const ids = {
  talkS: 'ZmGrkLRPXOTpxsU4jjAcv',
  tabA700: 'g18mWn2tnbOq2HJx98pTb',
  flash: 'AasKFs5EGbyAEIKkcHQcF',
};

const details = productDetails as Record<string, unknown>;

/** Serves the product API from fixtures and records cart requests. */
async function mockApi(page: Page) {
  const cartRequests: unknown[] = [];
  await page.route('**/api/product', (route) => route.fulfill({ json: productList }));
  await page.route('**/api/product/*', (route) => {
    const id = route.request().url().split('/').pop() ?? '';
    const detail = details[id];
    return detail
      ? route.fulfill({ json: detail })
      : route.fulfill({ status: 500, json: { message: 'An Unexpected Error Occurred', code: 0 } });
  });
  await page.route('**/api/cart', (route) => {
    cartRequests.push(route.request().postDataJSON());
    return route.fulfill({ json: { count: 1 } });
  });
  // Product images are not needed for these checks.
  await page.route('**/images/**', (route) => route.abort());
  return { cartRequests };
}

export const test = base.extend<{ api: { cartRequests: unknown[] } }>({
  // Auto: every test gets the mocked API, even if it does not read `api`.
  api: [
    async ({ page }, use) => {
      await use(await mockApi(page));
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
