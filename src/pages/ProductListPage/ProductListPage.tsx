import { useDeferredValue, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../../components/Button/Button';
import { LoadingState } from '../../components/LoadingState/LoadingState';
import { ProductCard } from '../../components/ProductCard/ProductCard';
import { SearchBox } from '../../components/SearchBox/SearchBox';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { buildSearchIndex, filterProducts } from '../../features/products/search';
import { useProducts } from '../../features/products/useProducts';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import styles from './ProductListPage.module.css';

/** Cards in the first row(s) load eagerly; the rest are lazy. */
const EAGER_IMAGES = 4;

export function ProductListPage() {
  useDocumentTitle(null);
  const products = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  // Filtering runs on every change; deferring keeps typing responsive.
  const deferredQuery = useDeferredValue(query);

  const index = useMemo(() => buildSearchIndex(products.data ?? []), [products.data]);
  const results = useMemo(() => filterProducts(index, deferredQuery), [index, deferredQuery]);

  const setQuery = (value: string) =>
    setSearchParams(value ? { q: value } : {}, { replace: true, preventScrollReset: true });

  const listSearch = query ? `?${new URLSearchParams({ q: query }).toString()}` : '';
  const total = products.data?.length ?? 0;

  return (
    <section aria-labelledby="list-title" className={styles.page}>
      <div className={styles.toolbar}>
        <div>
          <h1 id="list-title" className={styles.title}>
            Phones
          </h1>
          {products.status === 'success' && (
            <p className={styles.count} role="status">
              {query
                ? `${results.length} of ${total} ${total === 1 ? 'phone' : 'phones'}`
                : `${total} ${total === 1 ? 'phone' : 'phones'}`}
            </p>
          )}
        </div>
        <SearchBox value={query} onChange={setQuery} />
      </div>

      {products.status === 'loading' && (
        <LoadingState label="Loading phones…" isSlow={products.isSlow} />
      )}

      {products.status === 'error' && (
        <StatusMessage
          tone="error"
          title="We couldn't load the phones"
          action={<Button onClick={products.retry}>Try again</Button>}
        >
          Check your connection and try again.
        </StatusMessage>
      )}

      {products.status === 'success' && results.length === 0 && (
        <StatusMessage
          title={query ? `No phones match “${query}”` : 'No phones available'}
          action={query ? <Button onClick={() => setQuery('')}>Clear search</Button> : undefined}
        >
          {query ? 'Try a brand such as Acer, or part of a model name.' : null}
        </StatusMessage>
      )}

      {results.length > 0 && products.status === 'success' && (
        <ul className={styles.grid} aria-label="Phones">
          {results.map((product, position) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                priority={position < EAGER_IMAGES}
                listSearch={listSearch}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
