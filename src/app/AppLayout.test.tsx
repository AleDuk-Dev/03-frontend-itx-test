import { screen, within } from '@testing-library/react';
import { fixtures } from '../test/server';
import { renderRoute } from '../test/renderRoute';

describe('App shell', () => {
  it('shows the home link, breadcrumbs and cart count on the list page', async () => {
    renderRoute('/');
    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: 'Phone Shop' })).toHaveAttribute('href', '/');

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumb).getByText('Phones')).toHaveAttribute('aria-current', 'page');
    expect(within(header).getByLabelText('Cart, 0 items')).toBeInTheDocument();
    await screen.findByRole('heading', { level: 1 });
  });

  it('builds breadcrumbs for a product loaded straight from its URL', async () => {
    renderRoute(`/product/${fixtures.ids.talkS}`);
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });

    expect(within(breadcrumb).getByRole('link', { name: 'Phones' })).toHaveAttribute('href', '/');
    expect(await within(breadcrumb).findByText('Acer Iconia Talk S')).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('renders a not-found page for unknown routes, keeping the header', () => {
    renderRoute('/does/not/exist');
    expect(screen.getByText('Page not found', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('reads the persisted cart count and ignores corrupt values', () => {
    localStorage.setItem('itx:v1:cart-count', '3');
    const { unmount } = renderRoute('/');
    expect(screen.getByLabelText('Cart, 3 items')).toBeInTheDocument();
    unmount();

    localStorage.setItem('itx:v1:cart-count', '{"oops":');
    renderRoute('/');
    expect(screen.getByLabelText('Cart, 0 items')).toBeInTheDocument();
  });

  it('offers a skip link to the main content', () => {
    renderRoute('/');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });
});
