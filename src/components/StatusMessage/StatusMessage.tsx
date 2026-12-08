import type { ReactNode } from 'react';
import styles from './StatusMessage.module.css';

interface Props {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  tone?: 'neutral' | 'error';
}

/** Full-width message for loading, empty, error and not-found states. */
export function StatusMessage({ title, children, action, tone = 'neutral' }: Props) {
  return (
    <div className={styles.box} data-tone={tone} role={tone === 'error' ? 'alert' : undefined}>
      <p className={styles.title}>{title}</p>
      {children && <div className={styles.body}>{children}</div>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
