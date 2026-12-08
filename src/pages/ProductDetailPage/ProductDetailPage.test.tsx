import { screen, waitFor, within } from '@testing-library/react';
import { http } from 'msw';
import { API, fixtures, server } from '../../test/server';
import { renderRoute } from '../../test/renderRoute';

const { ids } = fixtures;

describe('ProductDetailPage', () => {
  it('shows brand, model, price and every required specification', async () => {
    renderRoute(`/product/${ids.talkS}`);
    expect(await screen.findByRole('heading', { level: 1, name: 'Iconia Talk S' })).toBeVisible();
    expect(screen.getByText('€170')).toBeVisible();
    expect(screen.getByRole('img', { name: 'Acer Iconia Talk S' })).toBeVisible();

    const specs = within(document.querySelector('dl') as HTMLElement);
    for (const label of [
      'CPU',
      'RAM',
      'Operating system',
      'Screen resolution',
      'Battery',
      'Main camera',
      'Selfie camera',
      'Dimensions',
      'Weight',
    ]) {
      expect(specs.getByText(label)).toBeInTheDocument();
    }
    expect(specs.getByText('260 g')).toBeInTheDocument();
    expect(specs.getByText(/720 x 1280 pixels/)).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Acer Iconia Talk S | Phone Shop'));
  });

  it('marks missing data instead of leaving blanks', async () => {
    renderRoute(`/product/${ids.jade2}`);
    await screen.findByRole('heading', { level: 1, name: 'Liquid Jade 2' });
    expect(screen.getByText('Price on request')).toBeVisible();
    expect(screen.getAllByText('Not specified').length).toBeGreaterThanOrEqual(3);
  });

  it('preselects storage and colour when there is only one of each', async () => {
    renderRoute(`/product/${ids.flash}`);
    const storage = await screen.findByRole('group', { name: 'Storage' });
    const colour = screen.getByRole('group', { name: 'Colour' });

    expect(within(storage).getAllByRole('radio')).toHaveLength(1);
    expect(within(storage).getByRole('radio')).toBeChecked();
    expect(within(colour).getByRole('radio')).toBeChecked();
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeEnabled();
  });

  it('requires a choice when there are several options', async () => {
    const { user } = renderRoute(`/product/${ids.tabA700}`);
    const storage = await screen.findByRole('group', { name: 'Storage' });
    const colour = screen.getByRole('group', { name: 'Colour' });
    const add = screen.getByRole('button', { name: 'Add to cart' });

    expect(within(storage).getAllByRole('radio')).toHaveLength(3);
    expect(within(colour).getAllByRole('radio')).toHaveLength(2);
    expect(add).toBeDisabled();
    expect(screen.getByText('Choose a storage and colour to continue.')).toBeVisible();

    await user.click(within(storage).getAllByRole('radio')[1] as HTMLElement);
    expect(screen.getByText('Choose a colour to continue.')).toBeVisible();
    await user.click(within(colour).getAllByRole('radio')[0] as HTMLElement);
    expect(add).toBeEnabled();
  });

  it('links back to the list, keeping the search', async () => {
    const { user, router } = renderRoute('/?q=iconia');
    await user.click(await screen.findByRole('link', { name: 'Acer Iconia Talk S' }));
    await user.click(await screen.findByRole('link', { name: 'Back to all phones' }));
    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toBe('?q=iconia');
  });

  it('shows the cached summary straight away when coming from the list', async () => {
    server.use(http.get(`${API}/product/:id`, () => new Promise<Response>(() => {})));
    const { user } = renderRoute('/');
    await user.click(await screen.findByRole('link', { name: 'Acer Iconia Talk S' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Iconia Talk S' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Loading specifications…');
  });

  it('says "Phone not found" for an id missing from the catalogue', async () => {
    // Visit the list first so the catalogue is cached, then open an unknown id.
    const list = renderRoute('/');
    await screen.findByRole('list', { name: 'Phones' });
    list.unmount();

    renderRoute('/product/unknown-id');
    expect(await screen.findByText('Phone not found')).toBeVisible();
  });

  it('offers a retry when it cannot tell whether the phone exists', async () => {
    renderRoute('/product/unknown-id');
    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load this phone");
    expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
  });
});
