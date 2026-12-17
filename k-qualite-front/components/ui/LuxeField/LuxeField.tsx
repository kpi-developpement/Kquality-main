import styles from './LuxeField.module.css';

interface LuxeFieldProps {
  label: string;
  hint?: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
  /** Utiliser un <div> quand l'enfant contient plusieurs contrôles (cases à cocher). */
  as?: 'label' | 'div';
}

/** Champ de formulaire : libellé visible, contrôle, aide. Les classes de contrôle sont exportées par le module CSS. */
export default function LuxeField({ label, hint, required = false, children, as = 'label' }: LuxeFieldProps) {
  const Wrapper = as;
  return (
    <Wrapper className={styles.luxeField}>
      <span className={styles.fieldLabel}>
        {label}
        {required && <span className={styles.requiredMark}> *</span>}
      </span>
      {children}
      {hint && <span className={styles.fieldHint}>{hint}</span>}
    </Wrapper>
  );
}
