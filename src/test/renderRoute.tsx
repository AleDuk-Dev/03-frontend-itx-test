import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from '../app/routes';
import { CartStoreContext, createCartStore } from '../features/cart/cartStore';

/** Renders the real route tree at `path`, with a fresh cart store per test. */
export function renderRoute(path: string, { storage = window.localStorage } = {}) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const cart = createCartStore(storage);
  const user = userEvent.setup();
  const utils = render(
    <CartStoreContext value={cart}>
      <RouterProvider router={router} />
    </CartStoreContext>,
  );
  return { ...utils, router, cart, user };
}
