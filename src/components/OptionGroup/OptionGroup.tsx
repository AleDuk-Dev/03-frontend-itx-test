import type { ProductOption } from '../../api/types';
import styles from './OptionGroup.module.css';

interface Props {
  legend: string;
  name: string;
  options: ProductOption[];
  value: number | null;
  onChange: (code: number) => void;
}

/** A radio group rendered as selectable chips. */
export function OptionGroup({ legend, name, options, value, onChange }: Props) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.code} className={styles.chip}>
            <input
              type="radio"
              className={styles.input}
              name={name}
              value={option.code}
              checked={value === option.code}
              onChange={() => onChange(option.code)}
            />
            <span>{option.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
