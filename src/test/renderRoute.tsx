import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { createDefaultProductsApi } from '../api/products';
import { routes } from '../app/routes';
import { CartStoreContext, createCartStore } from '../features/cart/cartStore';
import { ProductsApiContext } from '../features/products/useProducts';

/**
 * Renders the real route tree at `path` with a fresh API client and cart store,
 * both backed by localStorage (cleared after each test).
 */
export function renderRoute(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const cart = createCartStore(window.localStorage);
  const api = createDefaultProductsApi(window.localStorage);
  const user = userEvent.setup();
  const utils = render(
    <ProductsApiContext value={api}>
      <CartStoreContext value={cart}>
        <RouterProvider router={router} />
      </CartStoreContext>
    </ProductsApiContext>,
  );
  return { ...utils, router, cart, api, user };
}
