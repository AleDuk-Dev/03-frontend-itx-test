import type { RouteObject } from 'react-router';
import type { CrumbHandle } from '../components/Breadcrumbs/Breadcrumbs';
import { NotFoundPage } from '../pages/NotFoundPage/NotFoundPage';
import { ProductCrumb } from '../pages/ProductDetailPage/ProductCrumb';
import { ProductDetailPage } from '../pages/ProductDetailPage/ProductDetailPage';
import { ProductListPage } from '../pages/ProductListPage/ProductListPage';
import { AppLayout } from './AppLayout';
import { RouteError } from './RouteError';

const crumb = (Crumb: CrumbHandle['Crumb']): CrumbHandle => ({ Crumb });

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    handle: crumb(() => 'Phones'),
    children: [
      {
        // Pathless route so errors render inside the layout, keeping the header.
        errorElement: <RouteError />,
        children: [
          { index: true, element: <ProductListPage /> },
          {
            path: 'product/:id',
            element: <ProductDetailPage />,
            handle: crumb(ProductCrumb),
          },
          { path: '*', element: <NotFoundPage />, handle: crumb(() => 'Page not found') },
        ],
      },
    ],
  },
];
