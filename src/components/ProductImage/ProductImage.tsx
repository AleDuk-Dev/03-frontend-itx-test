import { useState } from 'react';
import styles from './ProductImage.module.css';

interface Props {
  src: string;
  alt: string;
  /** Eager-load images likely to be above the fold. */
  priority?: boolean;
  size?: 'card' | 'detail';
}

/** Product photo with reserved space and a neutral fallback if it fails to load. */
export function ProductImage({ src, alt, priority = false, size = 'card' }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !src || failedSrc === src;

  return (
    <div className={styles.frame} data-size={size}>
      {failed ? (
        <svg className={styles.fallback} viewBox="0 0 32 32" role="img" aria-label={alt}>
          <title>{`${alt} (image unavailable)`}</title>
          <rect x="9" y="3" width="14" height="26" rx="2.5" fill="none" stroke="currentColor" />
          <circle cx="16" cy="25.5" r="1" fill="currentColor" />
        </svg>
      ) : (
        <img
          className={styles.image}
          src={src}
          alt={alt}
          width={160}
          height={212}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  );
}
