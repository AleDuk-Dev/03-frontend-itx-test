import { Outlet, ScrollRestoration } from 'react-router';
import { Header } from '../components/Header/Header';
import styles from './AppLayout.module.css';

export function AppLayout() {
  return (
    <>
      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  );
}
