'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './GoldSelect.module.css';

export interface GoldSelectOption {
  value: string | number;
  label: string;
}

interface GoldSelectProps {
  value: string | number;
  options: GoldSelectOption[];
  onChange: (value: any) => void;
  width?: string;
  label?: string;
}

/** Liste déroulante luxe, accessible au clavier (flèches, Entrée, Échap). */
export default function GoldSelect({ value, options, onChange, width = 'auto', label }: GoldSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [anchor, setAnchor] = useState<{ top: number; left: number; width: number; flip: boolean } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  useEffect(() => setMounted(true), []);

  /* La liste vit dans <body> (portal) : aucune carte, transform ou overflow ne peut la recouvrir. */
  const placeList = useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const flip = window.innerHeight - rect.bottom < 300 && rect.top > 300;
    setAnchor({ top: flip ? rect.top - 8 : rect.bottom + 8, left: rect.left, width: rect.width, flip });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    placeList();
    window.addEventListener('resize', placeList);
    window.addEventListener('scroll', placeList, true);
    return () => {
      window.removeEventListener('resize', placeList);
      window.removeEventListener('scroll', placeList, true);
    };
  }, [isOpen, placeList]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target) || listRef.current?.contains(target)) return;
      setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const selectedIndex = Math.max(0, options.findIndex((opt) => opt.value === value));
  const selectedOption = options[selectedIndex];

  const open = () => {
    setActiveIndex(selectedIndex);
    setIsOpen(true);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        open();
        return;
      }
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((i) => (i + delta + options.length) % options.length);
    }
    if ((e.key === 'Enter' || e.key === ' ') && isOpen) {
      e.preventDefault();
      choose(activeIndex);
    }
  };

  return (
    <div className={styles.goldSelect} ref={containerRef} style={{ width }} onKeyDown={handleKeyDown}>
      <button
        data-no-morph
        type="button"
        className={`${styles.selectTrigger} ${isOpen ? styles.isOpen : ''}`}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-label={label}
      >
        <span className={styles.selectValue}>{selectedOption?.label}</span>
        <svg className={styles.chevron} viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {mounted &&
        createPortal(
          <ul
            id={listId}
            ref={listRef}
            role="listbox"
            className={`${styles.optionList} ${isOpen ? styles.isOpen : ''} ${anchor?.flip ? styles.isFlipped : ''}`}
            style={anchor ? { top: anchor.top, left: anchor.left, minWidth: Math.max(anchor.width, 180) } : undefined}
          >
            {options.map((option, index) => (
              <li
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                className={`${styles.optionItem} ${option.value === value ? styles.isSelected : ''} ${index === activeIndex ? styles.isActive : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(index)}
              >
                {option.label}
                {option.value === value && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                )}
              </li>
            ))}
          </ul>,
          document.body
        )}

    </div>
  );
}
