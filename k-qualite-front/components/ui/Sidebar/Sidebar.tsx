"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './Sidebar.module.css';

const LOGOUT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

interface NavItemProps {
  href: string;
  icon: LuxeIconName;
  text: string;
  isActive: boolean;
}

/** Entrée de navigation : icône dédiée par destination + libellé révélé à l'ouverture. */
function NavItem({ href, icon, text, isActive }: NavItemProps) {
  return (
    <Link href={href} className={`${styles.navItem} ${isActive ? styles.active : ''}`} aria-current={isActive ? 'page' : undefined}>
      <div className={styles.iconBox}>
        <LuxeIcon name={icon} size={20} />
      </div>
      <span className={styles.navText}>{text}</span>
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logoutUser, isAuthenticated } = useAuth();
  
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isAuthenticated || pathname === '/login') return null;

  return (
    <div className={styles.sidebarRail}>
    <aside
      className={`${styles.sidebar} ${isExpanded ? styles.expanded : ''}`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      onFocus={() => setIsExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsExpanded(false);
      }}
    >
      {/* Fond du panneau : s'élargit en scaleX (GPU) au lieu d'animer la largeur */}
      <span className={styles.sidebarSurface} aria-hidden="true" />
      <div className={styles.logoSection}>
        <div className={styles.logoBadge}>K</div>
        <div className={styles.logoTextWrapper}>
          <span className={styles.logoText}>K-Qualité</span>
          <span className={styles.logoSubtext}>Portail Sécurisé</span>
        </div>
      </div>

      <div className={styles.navLinks}>
        <span className={styles.sectionLabel}>Navigation</span>
        {/* Menu PARTENAIRE */}
        {!user?.mustChangePassword && user?.role === 'PARTENAIRE' && (
          <>
            <NavItem href="/dashboard" icon="target" text="Vue d'ensemble" isActive={pathname === '/dashboard'} />
            <NavItem href="/erreurs" icon="alert" text="Anomalie" isActive={pathname.startsWith('/erreurs')} />
            <NavItem href="/cq-penalites" icon="money" text="CQ & Pénalités" isActive={pathname === '/cq-penalites'} />
            <NavItem href="/cq-details" icon="file" text="Penality" isActive={pathname === '/cq-details'} />
            <NavItem href="/cq-partenaire" icon="pulse" text="Indicateurs CQ" isActive={pathname === '/cq-partenaire'} />
          </>
        )}

        {/* Menu PILOTE */}
        {!user?.mustChangePassword && user?.role === 'PILOTE' && (
          <NavItem href="/admin" icon="scale" text="Gestion Contestations" isActive={pathname === '/admin'} />
        )}

        {/* Menu ADMIN */}
        {!user?.mustChangePassword && user?.role === 'ADMIN' && (
          <>
            <NavItem href="/admin/vue-globale" icon="pulse" text="Supervision Globale" isActive={pathname === '/admin/vue-globale'} />
            <NavItem href="/admin/cq-data" icon="file" text="Penality" isActive={pathname === '/admin/cq-data'} />
            <NavItem href="/admin/cq-partenaire" icon="target" text="ContratQuality Partenaire" isActive={pathname === '/admin/cq-partenaire'} />
            <NavItem href="/admin/erreurs" icon="alert" text="Anomalie" isActive={pathname === '/admin/erreurs' || (user?.role === 'ADMIN' && pathname.startsWith('/erreurs/'))} />
            <NavItem href="/admin" icon="scale" text="Contestation" isActive={pathname === '/admin'} />
            <NavItem href="/admin/blog" icon="message" text="Actualités & Blog" isActive={pathname === '/admin/blog'} />
            <NavItem href="/admin/utilisateurs" icon="users" text="Contrôle des Accès" isActive={pathname === '/admin/utilisateurs'} />
            <NavItem href="/admin/import" icon="upload" text="Data Dispatcher" isActive={pathname === '/admin/import'} />
          </>
        )}
      </div>

      <div className={styles.footerSection}>
        <div className={styles.userProfile}>
          <div className={styles.userAvatar}>
            {user?.email.charAt(0).toUpperCase()}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.partnerName}>{user?.email.split('@')[0]}</span>
            <span className={styles.roleBadge}>{user?.role.replace('_', ' ')}</span>
          </div>
        </div>
        
        <button className={styles.logoutBtn} onClick={logoutUser}>
          <div className={styles.iconBox}>{LOGOUT_ICON}</div>
          <span className={styles.navText}>Déconnexion sécurisée</span>
        </button>
      </div>
    </aside>
    </div>
  );
}