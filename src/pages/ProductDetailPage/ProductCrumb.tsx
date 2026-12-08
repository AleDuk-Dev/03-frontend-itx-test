import { useProduct } from '../../features/products/useProducts';

/** Breadcrumb label for a product: its name once known, a generic label before. */
export function ProductCrumb({ params }: { params: { id?: string } }) {
  const { data } = useProduct(params.id ?? '');
  return data ? `${data.brand} ${data.model}` : 'Phone details';
}
