import { Link } from 'react-router';
import { Breadcrumbs } from '../Breadcrumbs/Breadcrumbs';
import { CartBadge } from '../CartBadge/CartBadge';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <svg className={styles.logo} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
            <rect x="8" y="2" width="16" height="28" rx="3" fill="currentColor" />
            <rect x="10.5" y="5.5" width="11" height="18" rx="1" fill="var(--color-accent)" />
            <circle cx="16" cy="26.5" r="1.3" fill="var(--color-surface)" />
          </svg>
          <span>Phone Shop</span>
        </Link>
        <Breadcrumbs />
        <div className={styles.end}>
          <CartBadge />
        </div>
      </div>
    </header>
  );
}
