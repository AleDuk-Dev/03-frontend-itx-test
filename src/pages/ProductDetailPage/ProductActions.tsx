import { useState, type FormEvent } from 'react';
import type { ProductDetail } from '../../api/types';
import { Button } from '../../components/Button/Button';
import { OptionGroup } from '../../components/OptionGroup/OptionGroup';
import { useAddToCart } from '../../features/cart/useAddToCart';
import styles from './ProductDetailPage.module.css';

/** A single option is preselected; with several the shopper must choose. */
const initialCode = (options: { code: number }[]) =>
  options.length === 1 ? (options[0]?.code ?? null) : null;

interface Props {
  product: ProductDetail;
}

export function ProductActions({ product }: Props) {
  const [storageCode, setStorageCode] = useState(() => initialCode(product.storages));
  const [colorCode, setColorCode] = useState(() => initialCode(product.colors));

  const missing = [storageCode === null && 'storage', colorCode === null && 'colour'].filter(
    Boolean,
  );
  const canAdd = missing.length === 0;
  const { state, add } = useAddToCart();
  const isPending = state.status === 'pending';

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (storageCode === null || colorCode === null) return;
    void add({ id: product.id, colorCode, storageCode });
  }

  let message = canAdd ? '' : `Choose a ${missing.join(' and ')} to continue.`;
  if (state.status === 'success')
    message = `Added to your cart. You have ${state.total} ${state.total === 1 ? 'item' : 'items'}.`;

  return (
    <form className={styles.actions} onSubmit={handleSubmit} aria-label="Add to cart">
      <OptionGroup
        legend="Storage"
        name="storage"
        options={product.storages}
        value={storageCode}
        onChange={setStorageCode}
      />
      <OptionGroup
        legend="Colour"
        name="colour"
        options={product.colors}
        value={colorCode}
        onChange={setColorCode}
      />
      <div className={styles.submitRow}>
        <Button
          type="submit"
          variant="primary"
          disabled={!canAdd}
          // Stays enabled while pending so keyboard focus is not lost; the hook
          // ignores repeat submits until the request settles.
          aria-busy={isPending}
          aria-describedby="add-status"
        >
          {isPending ? 'Adding…' : 'Add to cart'}
        </Button>
        {state.status === 'error' ? (
          <p id="add-status" className={styles.error} role="alert">
            We couldn't add this phone to your cart. Please try again.
          </p>
        ) : (
          <p id="add-status" className={styles.hint} role="status">
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
