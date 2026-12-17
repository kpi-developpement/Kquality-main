'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './Sidebar.module.css';

interface DockStop {
  href: string;
  icon: LuxeIconName;
  label: string;
  match: (pathname: string) => boolean;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const exact = (path: string) => (pathname: string) => pathname === path;

const PARTNER_STOPS: DockStop[] = [
  { href: '/dashboard', icon: 'target', label: "Vue d'ensemble", match: (p) => p === '/dashboard' || p.startsWith('/dashboard/') },
  { href: '/erreurs', icon: 'alert', label: 'Anomalies', match: (p) => p.startsWith('/erreurs') },
  { href: '/cq-penalites', icon: 'money', label: 'CQ & Pénalités', match: exact('/cq-penalites') },
  { href: '/cq-details', icon: 'file', label: 'Détails CQ', match: exact('/cq-details') },
  { href: '/cq-partenaire', icon: 'pulse', label: 'Indicateurs CQ', match: exact('/cq-partenaire') },
];

const PILOT_STOPS: DockStop[] = [{ href: '/admin', icon: 'scale', label: 'Gestion des contestations', match: exact('/admin') }];

const ADMIN_STOPS: DockStop[] = [
  { href: '/admin/vue-globale', icon: 'pulse', label: 'Supervision globale', match: exact('/admin/vue-globale') },
  { href: '/admin/cq-data', icon: 'file', label: 'Penality', match: exact('/admin/cq-data') },
  { href: '/admin/cq-partenaire', icon: 'target', label: 'ContratQuality partenaire', match: exact('/admin/cq-partenaire') },
  { href: '/admin/erreurs', icon: 'alert', label: 'Anomalies', match: (p) => p === '/admin/erreurs' || p.startsWith('/erreurs/') },
  { href: '/admin', icon: 'scale', label: 'Contestations', match: exact('/admin') },
  { href: '/admin/blog', icon: 'message', label: 'Actualités & blog', match: exact('/admin/blog') },
  { href: '/admin/utilisateurs', icon: 'users', label: 'Contrôle des accès', match: exact('/admin/utilisateurs') },
  { href: '/admin/import', icon: 'upload', label: 'Data Dispatcher', match: exact('/admin/import') },
];

const LOGOUT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

/**
 * « Dock en laque saphir » : capsule flottante, fil d'or vertical et perle dorée
 * qui glisse jusqu'à la page active. Les libellés sortent en étiquettes gravées
 * (chiffres romains) au survol ou au focus : le contenu n'est jamais poussé.
 */
export default function Sidebar() {
  const pathname = usePathname();
  const { user, logoutUser, isAuthenticated } = useAuth();

  if (!isAuthenticated || pathname === '/login') return null;

  const stops = user?.mustChangePassword
    ? []
    : user?.role === 'ADMIN'
      ? ADMIN_STOPS
      : user?.role === 'PILOTE'
        ? PILOT_STOPS
        : user?.role === 'PARTENAIRE'
          ? PARTNER_STOPS
          : [];
  const activeIndex = stops.findIndex((s) => s.match(pathname));
  const homeHref = stops[0]?.href ?? '/';
  const initial = user?.email.charAt(0).toUpperCase() ?? '?';

  return (
    <div className={styles.dockRail}>
      <nav className={styles.lacquerDock} aria-label="Navigation principale">
        <span className={styles.lacquerTexture} aria-hidden="true" />

        <Link href={homeHref} className={styles.monogramSeal} data-no-morph aria-label="K-Qualité, accueil">
          <span className={styles.sealEngraving} aria-hidden="true" />
          <span className={styles.sealLetter}>K</span>
        </Link>

        <span className={styles.diamondDivider} aria-hidden="true" />

        {stops.length > 0 && (
          <ul
            className={styles.stopTrack}
            style={{ '--stop-count': stops.length, '--active-index': Math.max(activeIndex, 0) } as React.CSSProperties}
            data-has-active={activeIndex >= 0}
          >
            <span className={styles.goldThread} aria-hidden="true" />
            <span className={styles.goldBead} aria-hidden="true" />
            {stops.map((stop, index) => {
              const isActive = index === activeIndex;
              return (
                <li key={stop.href} className={styles.stopItem}>
                  <Link
                    href={stop.href}
                    data-no-morph
                    className={`${styles.dockStop} ${isActive ? styles.isActive : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={stop.label}
                  >
                    <LuxeIcon name={stop.icon} size={20} />
                    <span className={styles.stopTag} aria-hidden="true">
                      <span className={styles.tagNumeral}>{ROMAN[index]}</span>
                      <span className={styles.tagLabel}>{stop.label}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <div className={styles.dockFooter}>
          <span className={styles.diamondDivider} aria-hidden="true" />
          <div className={styles.userMedallion} tabIndex={0} aria-label={`${user?.email}, ${user?.role}`}>
            <span className={styles.medallionInitial}>{initial}</span>
            <span className={`${styles.stopTag} ${styles.profileTag}`} aria-hidden="true">
              <span className={styles.tagLabel}>{user?.email}</span>
              <span className={styles.tagRole}>{user?.role.replace('_', ' ')}</span>
            </span>
          </div>
          <button type="button" data-no-morph className={`${styles.dockStop} ${styles.logoutStop}`} onClick={logoutUser} aria-label="Déconnexion sécurisée">
            {LOGOUT_ICON}
            <span className={styles.stopTag} aria-hidden="true">
              <span className={styles.tagLabel}>Déconnexion sécurisée</span>
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
