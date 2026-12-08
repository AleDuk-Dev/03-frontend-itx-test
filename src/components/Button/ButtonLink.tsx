import { Link, type LinkProps } from 'react-router';
import styles from './Button.module.css';

interface Props extends LinkProps {
  variant?: 'primary' | 'secondary';
}

/** A router link styled as a button, for navigation actions. */
export function ButtonLink({ variant = 'secondary', className, ...rest }: Props) {
  return (
    <Link
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
