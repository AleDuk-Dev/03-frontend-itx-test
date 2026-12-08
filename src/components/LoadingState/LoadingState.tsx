import styles from './LoadingState.module.css';

interface Props {
  label: string;
  isSlow: boolean;
}

/** Announces loading, and explains the delay when the API is waking up. */
export function LoadingState({ label, isSlow }: Props) {
  return (
    <div className={styles.status} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span>
        {label}
        {isSlow && (
          <span className={styles.hint}>
            The product service is waking up after being idle. This can take up to a minute the
            first time.
          </span>
        )}
      </span>
    </div>
  );
}
