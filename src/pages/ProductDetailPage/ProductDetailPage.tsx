import { useLocation, useParams } from 'react-router';
import { HttpError } from '../../api/http';
import { Button } from '../../components/Button/Button';
import { ButtonLink } from '../../components/Button/ButtonLink';
import { LoadingState } from '../../components/LoadingState/LoadingState';
import { ProductImage } from '../../components/ProductImage/ProductImage';
import { ProductSpecs } from '../../components/ProductSpecs/ProductSpecs';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { isProductDetail, useProduct, useProductsApi } from '../../features/products/useProducts';
import { formatPrice } from '../../lib/format';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { ProductActions } from './ProductActions';
import styles from './ProductDetailPage.module.css';

function BackLink() {
  const location = useLocation();
  const state = location.state as { listSearch?: unknown } | null;
  const listSearch = typeof state?.listSearch === 'string' ? state.listSearch : '';

  return (
    <ButtonLink to={`/${listSearch}`} className={styles.back}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={styles.backIcon}>
        <path
          d="m14.5 6-6 6 6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Back to all phones
    </ButtonLink>
  );
}

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const api = useProductsApi();
  const product = useProduct(id);
  const data = product.data;
  const name = data ? `${data.brand} ${data.model}` : null;
  useDocumentTitle(name);

  if (product.status === 'error' && !data) {
    const notFound = product.error instanceof HttpError && api.isKnownMissing(id);
    return (
      <div className={styles.page}>
        <BackLink />
        {notFound ? (
          <StatusMessage title="Phone not found">
            This phone is not in our catalogue. It may have been removed.
          </StatusMessage>
        ) : (
          <StatusMessage
            tone="error"
            title="We couldn't load this phone"
            action={<Button onClick={product.retry}>Try again</Button>}
          >
            Check your connection and try again.
          </StatusMessage>
        )}
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.page}>
        <BackLink />
        <LoadingState label="Loading phone details…" isSlow={product.isSlow} />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <BackLink />
      <article className={styles.layout} aria-labelledby="product-title">
        <div className={styles.media}>
          <ProductImage src={data.imageUrl} alt={name ?? ''} size="detail" priority />
        </div>

        <div className={styles.details}>
          <section className={styles.description} aria-labelledby="product-title">
            <p className={styles.brand}>{data.brand}</p>
            <h1 id="product-title" className={styles.title}>
              {data.model}
            </h1>
            <p className={styles.price} data-missing={data.price === null || undefined}>
              {formatPrice(data.price)}
            </p>

            <h2 className={styles.sectionTitle}>Specifications</h2>
            {isProductDetail(data) ? (
              <ProductSpecs specs={data.specs} />
            ) : product.status === 'error' ? (
              <StatusMessage
                tone="error"
                title="We couldn't load the specifications"
                action={<Button onClick={product.retry}>Try again</Button>}
              />
            ) : (
              <LoadingState label="Loading specifications…" isSlow={product.isSlow} />
            )}
          </section>

          {isProductDetail(data) && (
            <section className={styles.purchase} aria-labelledby="purchase-title">
              <h2 id="purchase-title" className={styles.sectionTitle}>
                Choose your phone
              </h2>
              <ProductActions key={data.id} product={data} />
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
