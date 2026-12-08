import { Link } from 'react-router';
import type { ProductSummary } from '../../api/types';
import { formatPrice } from '../../lib/format';
import { ProductImage } from '../ProductImage/ProductImage';
import styles from './ProductCard.module.css';

interface Props {
  product: ProductSummary;
  priority?: boolean;
  /** Current list query, so the detail page can link back to the same results. */
  listSearch?: string;
}

export function ProductCard({ product, priority, listSearch }: Props) {
  const name = `${product.brand} ${product.model}`;

  return (
    <article className={styles.card}>
      <ProductImage src={product.imageUrl} alt={name} priority={priority} />
      <div className={styles.body}>
        <p className={styles.brand}>{product.brand}</p>
        <h2 className={styles.model}>
          <Link
            to={`/product/${encodeURIComponent(product.id)}`}
            state={{ listSearch }}
            className={styles.link}
          >
            <span className="visually-hidden">{product.brand}</span> {product.model}
          </Link>
        </h2>
        <p className={styles.price} data-missing={product.price === null || undefined}>
          {formatPrice(product.price)}
        </p>
      </div>
    </article>
  );
}
