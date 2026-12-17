import Link from 'next/link';
import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './LuxeButton.module.css';

type LuxeButtonVariant = 'gold' | 'onyx' | 'outline' | 'danger' | 'success' | 'quiet';
type LuxeButtonSize = 'sm' | 'md' | 'lg';

interface LuxeButtonBaseProps {
  variant?: LuxeButtonVariant;
  size?: LuxeButtonSize;
  icon?: LuxeIconName;
  iconRight?: LuxeIconName;
  loading?: boolean;
  block?: boolean;
  children?: React.ReactNode;
  className?: string;
}

type LuxeButtonAsButton = LuxeButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined };

type LuxeButtonAsLink = LuxeButtonBaseProps & { href: string; onClick?: never; type?: never; disabled?: never };

/**
 * Bouton maison : 6 variantes, icône optionnelle, état de chargement.
 * Au survol, la forme passe de "coussin" à "pilule" et un reflet d'or traverse le bouton.
 */
export default function LuxeButton(props: LuxeButtonAsButton | LuxeButtonAsLink) {
  const { variant = 'gold', size = 'md', icon, iconRight, loading = false, block = false, children, className = '' } = props;
  const classes = [styles.luxeButton, styles[variant], styles[size], block ? styles.block : '', className].join(' ');
  const iconSize = size === 'sm' ? 15 : 17;

  const content = (
    <>
      <span className={styles.sheen} aria-hidden="true" />
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : icon && <LuxeIcon name={icon} size={iconSize} />}
      {children && <span className={styles.label}>{children}</span>}
      {iconRight && !loading && <LuxeIcon name={iconRight} size={iconSize} className={styles.trailingIcon} />}
    </>
  );

  if ('href' in props && props.href) {
    return (
      <Link href={props.href} className={classes} data-no-morph>
        {content}
      </Link>
    );
  }

  const { variant: _v, size: _s, icon: _i, iconRight: _ir, loading: _l, block: _b, children: _c, className: _cn, ...buttonProps } =
    props as LuxeButtonAsButton;

  return (
    <button
      type="button"
      {...buttonProps}
      className={classes}
      disabled={buttonProps.disabled || loading}
      aria-busy={loading || undefined}
      data-no-morph
    >
      {content}
    </button>
  );
}
