import type { ReactNode } from 'react';
import { Link, useMatches, type UIMatch } from 'react-router';
import styles from './Breadcrumbs.module.css';

export interface CrumbHandle {
  /** Renders the label for this route; may use hooks (it is a component). */
  Crumb: (props: { params: UIMatch['params'] }) => ReactNode;
}

function hasCrumb(match: UIMatch): match is UIMatch<unknown, CrumbHandle> {
  const handle = match.handle as Partial<CrumbHandle> | undefined;
  return typeof handle?.Crumb === 'function';
}

export function Breadcrumbs() {
  const crumbs = useMatches().filter(hasCrumb);
  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={styles.nav}>
      <ol className={styles.list}>
        {crumbs.map((match, index) => {
          const { Crumb } = match.handle;
          const isCurrent = index === crumbs.length - 1;
          return (
            <li key={match.id} className={styles.item}>
              {isCurrent ? (
                <span aria-current="page" className={styles.current}>
                  <Crumb params={match.params} />
                </span>
              ) : (
                <Link to={match.pathname} className={styles.link}>
                  <Crumb params={match.params} />
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
