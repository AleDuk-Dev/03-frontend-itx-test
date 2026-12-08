import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { API, fixtures, server } from '../../test/server';
import { renderRoute } from '../../test/renderRoute';

const { ids } = fixtures;

function captureCartRequests(response: () => Response | Promise<Response>) {
  const bodies: unknown[] = [];
  server.use(
    http.post(`${API}/cart`, async ({ request }) => {
      bodies.push(await request.json());
      return response();
    }),
  );
  return bodies;
}

describe('Add to cart', () => {
  it('posts the product id with the selected numeric codes', async () => {
    const bodies = captureCartRequests(() => HttpResponse.json({ count: 1 }));
    const { user } = renderRoute(`/product/${ids.tabA700}`);

    const storage = await screen.findByRole('group', { name: 'Storage' });
    await user.click(within(storage).getByRole('radio', { name: '32 GB' }));
    await user.click(
      within(screen.getByRole('group', { name: 'Colour' })).getAllByRole('radio')[1] as HTMLElement,
    );
    await user.click(screen.getByRole('button', { name: 'Add to cart' }));

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toEqual({ id: ids.tabA700, colorCode: 1001, storageCode: 2001 });
  });

  it('adds the returned count to the header total and persists it', async () => {
    captureCartRequests(() => HttpResponse.json({ count: 1 }));
    localStorage.setItem('itx:v1:cart-count', '2');
    const { user, unmount } = renderRoute(`/product/${ids.flash}`);

    await user.click(await screen.findByRole('button', { name: 'Add to cart' }));
    expect(await screen.findByLabelText('Cart, 3 items')).toBeInTheDocument();
    expect(screen.getByText('Added to your cart. You have 3 items.')).toBeVisible();
    unmount();

    renderRoute('/');
    expect(screen.getByLabelText('Cart, 3 items')).toBeInTheDocument();
  });

  it('sends one request when the button is double-clicked', async () => {
    let release: () => void = () => {};
    const bodies = captureCartRequests(
      () =>
        new Promise<Response>((resolve) => {
          release = () => resolve(HttpResponse.json({ count: 1 }));
        }),
    );
    const { user } = renderRoute(`/product/${ids.flash}`);
    const button = await screen.findByRole('button', { name: 'Add to cart' });

    await user.dblClick(button);
    await user.click(screen.getByRole('button', { name: 'Adding…' }));
    release();

    expect(await screen.findByLabelText('Cart, 1 item')).toBeInTheDocument();
    expect(bodies).toHaveLength(1);
  });

  it('shows an error next to the button and leaves the count alone on failure', async () => {
    captureCartRequests(() =>
      HttpResponse.json({ message: 'Invalid parameters' }, { status: 400 }),
    );
    const { user } = renderRoute(`/product/${ids.flash}`);

    await user.click(await screen.findByRole('button', { name: 'Add to cart' }));
    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't add this phone");
    expect(screen.getByLabelText('Cart, 0 items')).toBeInTheDocument();
  });

  it('treats a response without a valid count as a failure', async () => {
    captureCartRequests(() => HttpResponse.json({ count: 'lots' }));
    const { user } = renderRoute(`/product/${ids.flash}`);

    await user.click(await screen.findByRole('button', { name: 'Add to cart' }));
    expect(await screen.findByRole('alert')).toBeVisible();
    expect(screen.getByLabelText('Cart, 0 items')).toBeInTheDocument();
  });
});
