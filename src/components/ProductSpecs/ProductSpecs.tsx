import type { ProductSpecs as Specs } from '../../api/types';
import styles from './ProductSpecs.module.css';

const ROWS: { key: keyof Specs; label: string }[] = [
  { key: 'cpu', label: 'CPU' },
  { key: 'ram', label: 'RAM' },
  { key: 'os', label: 'Operating system' },
  { key: 'screenResolution', label: 'Screen resolution' },
  { key: 'screenSize', label: 'Screen size' },
  { key: 'battery', label: 'Battery' },
  { key: 'primaryCamera', label: 'Main camera' },
  { key: 'secondaryCamera', label: 'Selfie camera' },
  { key: 'dimensions', label: 'Dimensions' },
  { key: 'weight', label: 'Weight' },
];

export function ProductSpecs({ specs }: { specs: Specs }) {
  return (
    <dl className={styles.list}>
      {ROWS.map(({ key, label }) => (
        <div key={key} className={styles.row}>
          <dt className={styles.term}>{label}</dt>
          <dd className={styles.value} data-missing={specs[key] === null || undefined}>
            {specs[key] ?? 'Not specified'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
