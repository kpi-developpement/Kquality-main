'use client';

import { ChevronDown } from 'lucide-react';
import styles from './ChapterFoldToggle.module.css';

/**
 * Bouton de repli d'un chapitre de tableau : bascule `data-collapsed` sur le <tbody>
 * parent directement dans le DOM. Aucun état React, le tableau n'est jamais re-rendu ;
 * le repli lui-même est une transition CSS grid-template-rows 1fr → 0fr.
 */
export default function ChapterFoldToggle({ label }: { label: string }) {
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const group = button.closest('tbody');
    if (!group) return;
    const collapsed = group.toggleAttribute('data-collapsed');
    button.setAttribute('aria-expanded', String(!collapsed));
  };

  return (
    <button
      type="button"
      data-no-morph
      className={styles.chapterFoldToggle}
      aria-expanded="true"
      aria-label={`Replier ou déplier : ${label}`}
      onClick={toggle}
    >
      <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
