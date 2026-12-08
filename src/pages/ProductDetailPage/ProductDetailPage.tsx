import { useParams } from 'react-router';

export function ProductDetailPage() {
  const { id = '' } = useParams();
  return <h1>Product {id}</h1>;
}
