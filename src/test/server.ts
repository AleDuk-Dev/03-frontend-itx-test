import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { API_BASE_URL } from '../api/config';
import productDetails from './fixtures/product-details.json';
import productList from './fixtures/product-list.json';

export const API = API_BASE_URL;

/** Real API responses for four products, trimmed from the live service. */
export const fixtures = {
  list: productList,
  details: productDetails as Record<string, (typeof productList)[number]>,
  ids: {
    /** One colour, two storages, has a price. */
    talkS: 'ZmGrkLRPXOTpxsU4jjAcv',
    /** Two colours, three storages. */
    tabA700: 'g18mWn2tnbOq2HJx98pTb',
    /** No price, CPU as a list, single options. */
    flash: 'AasKFs5EGbyAEIKkcHQcF',
    /** No price, empty weight and battery, dimensions "-". */
    jade2: 'pMZMhe_ZaAPZoaCCtlDrg',
  },
};

export const defaultHandlers = [
  http.get(`${API}/product`, () => HttpResponse.json(productList)),
  http.get(`${API}/product/:id`, ({ params }) => {
    const detail = fixtures.details[params.id as string];
    return detail
      ? HttpResponse.json(detail)
      : HttpResponse.json({ message: 'An Unexpected Error Occurred', code: 0 }, { status: 500 });
  }),
  http.post(`${API}/cart`, () => HttpResponse.json({ count: 1 })),
];

export const server = setupServer(...defaultHandlers);
