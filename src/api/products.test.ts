import { http, HttpResponse } from 'msw';
import { createCache } from '../lib/cache';
import { createMemoryStorage } from '../lib/storage';
import { API, fixtures, server } from '../test/server';
import { HttpError } from './http';
import { createProductsApi } from './products';

function setup() {
  let time = 0;
  const api = createProductsApi(
    createCache({ storage: createMemoryStorage(), ttlMs: 3_600_000, now: () => time }),
    API,
  );
  return { api, advance: (ms: number) => (time += ms) };
}

describe('productsApi', () => {
  it('caches the product list for an hour', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/product`, () => {
        calls += 1;
        return HttpResponse.json(fixtures.list);
      }),
    );
    const { api, advance } = setup();

    await api.getProducts();
    await api.getProducts();
    expect(calls).toBe(1);

    advance(3_600_000);
    await api.getProducts();
    expect(calls).toBe(2);
  });

  it('caches each product detail separately', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/product/:id`, ({ params }) => {
        calls += 1;
        return HttpResponse.json(fixtures.details[params.id as string]);
      }),
    );
    const { api } = setup();
    await api.getProduct(fixtures.ids.talkS);
    await api.getProduct(fixtures.ids.talkS);
    await api.getProduct(fixtures.ids.flash);
    expect(calls).toBe(2);
  });

  it('does not retry the 500 the API returns for unknown ids', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/product/:id`, () => {
        calls += 1;
        return HttpResponse.json({ message: 'An Unexpected Error Occurred' }, { status: 500 });
      }),
    );
    const { api } = setup();
    await expect(api.getProduct('nope')).rejects.toBeInstanceOf(HttpError);
    expect(calls).toBe(1);
  });

  it('knows an id is missing only once the list is cached', async () => {
    const { api } = setup();
    expect(api.isKnownMissing('nope')).toBe(false);
    await api.getProducts();
    expect(api.isKnownMissing('nope')).toBe(true);
    expect(api.isKnownMissing(fixtures.ids.talkS)).toBe(false);
    expect(api.peekSummary(fixtures.ids.talkS)?.model).toBe('Iconia Talk S');
  });
});
