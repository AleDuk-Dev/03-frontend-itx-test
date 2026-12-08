import { act, screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { API, fixtures, server } from '../../test/server';
import { renderRoute } from '../../test/renderRoute';

const cardNames = () =>
  within(screen.getByRole('list', { name: 'Phones' }))
    .getAllByRole('link')
    .map((link) => link.textContent);

describe('ProductListPage', () => {
  it('lists every product with image, brand, model and price', async () => {
    renderRoute('/');
    const list = await screen.findByRole('list', { name: 'Phones' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(fixtures.list.length);

    const card = within(list).getByRole('link', { name: 'Acer Iconia Talk S' }).closest('article');
    expect(card).not.toBeNull();
    const scope = within(card as HTMLElement);
    expect(scope.getByRole('img', { name: 'Acer Iconia Talk S' })).toHaveAttribute(
      'src',
      fixtures.list.find((p) => p.id === fixtures.ids.talkS)?.imgUrl,
    );
    expect(scope.getByText('Acer', { selector: 'p' })).toBeInTheDocument();
    expect(scope.getByText('€170')).toBeInTheDocument();
    expect(screen.getByText(`${fixtures.list.length} phones`)).toBeInTheDocument();
  });

  it('shows "Price on request" for products without a price', async () => {
    renderRoute('/');
    const link = await screen.findByRole('link', { name: 'alcatel Flash (2017)' });
    expect(
      within(link.closest('article') as HTMLElement).getByText('Price on request'),
    ).toBeVisible();
  });

  it('filters in real time by brand and model and keeps the query in the URL', async () => {
    const { user, router } = renderRoute('/');
    await screen.findByRole('list', { name: 'Phones' });
    const search = screen.getByRole('searchbox', { name: 'Search by brand or model' });

    await user.type(search, 'ICONIA');
    await waitFor(() =>
      expect(cardNames()).toEqual(['Acer Iconia Talk S', 'Acer Iconia Tab A700']),
    );
    expect(router.state.location.search).toBe('?q=ICONIA');

    await user.type(search, ' tab');
    await waitFor(() => expect(cardNames()).toEqual(['Acer Iconia Tab A700']));
    expect(screen.getByText(`1 of ${fixtures.list.length} phones`)).toBeInTheDocument();
  });

  it('shows an empty state that clears the search', async () => {
    const { user } = renderRoute('/?q=nokia');
    expect(await screen.findByText('No phones match “nokia”')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(await screen.findByRole('list', { name: 'Phones' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('clears the search with Escape', async () => {
    const { user } = renderRoute('/?q=jade');
    const search = await screen.findByRole('searchbox');
    expect(search).toHaveValue('jade');
    await user.type(search, '{Escape}');
    expect(search).toHaveValue('');
  });

  it('opens the detail page when a product is selected', async () => {
    const { user, router } = renderRoute('/');
    await user.click(await screen.findByRole('link', { name: 'Acer Iconia Talk S' }));
    expect(router.state.location.pathname).toBe(`/product/${fixtures.ids.talkS}`);
  });

  it('recovers from a failed load with "Try again"', async () => {
    let fail = true;
    server.use(
      http.get(`${API}/product`, () =>
        fail ? new HttpResponse(null, { status: 400 }) : HttpResponse.json(fixtures.list),
      ),
    );
    const { user } = renderRoute('/');
    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load the phones");

    fail = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('list', { name: 'Phones' })).toBeInTheDocument();
  });

  it('explains slow loads caused by the API waking up', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    server.use(
      http.get(`${API}/product`, async () => {
        await delay('infinite');
        return HttpResponse.json([]);
      }),
    );
    renderRoute('/');
    expect(screen.getByRole('status')).toHaveTextContent('Loading phones…');
    await act(() => vi.advanceTimersByTimeAsync(4500));
    expect(screen.getByRole('status')).toHaveTextContent(/waking up/);
    vi.useRealTimers();
  });

  it('serves the list from the cache on the next visit', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/product`, () => {
        calls += 1;
        return HttpResponse.json(fixtures.list);
      }),
    );
    const first = renderRoute('/');
    await screen.findByRole('list', { name: 'Phones' });
    first.unmount();

    renderRoute('/');
    await screen.findByRole('list', { name: 'Phones' });
    expect(calls).toBe(1);
  });
});
