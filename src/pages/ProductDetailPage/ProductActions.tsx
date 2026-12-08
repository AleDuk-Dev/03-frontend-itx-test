import { useState, type FormEvent } from 'react';
import type { ProductDetail } from '../../api/types';
import { Button } from '../../components/Button/Button';
import { OptionGroup } from '../../components/OptionGroup/OptionGroup';
import styles from './ProductDetailPage.module.css';

/** A single option is preselected; with several the shopper must choose. */
const initialCode = (options: { code: number }[]) =>
  options.length === 1 ? (options[0]?.code ?? null) : null;

export interface AddToCartSelection {
  id: string;
  colorCode: number;
  storageCode: number;
}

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

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
  }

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
        <Button type="submit" variant="primary" disabled={!canAdd} aria-describedby="add-hint">
          Add to cart
        </Button>
        <p id="add-hint" className={styles.hint}>
          {canAdd ? '' : `Choose a ${missing.join(' and ')} to continue.`}
        </p>
      </div>
    </form>
  );
}
