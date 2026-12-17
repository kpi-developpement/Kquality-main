'use client';

import { useEffect, useMemo, useState } from 'react';
import { getActivePartenairesForCq, getAdminCqData } from '@/services/apiService';
import type { CqDataDTO, PartenaireDTO } from '@/types/api';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import SearchField from '@/components/ui/SearchField/SearchField';
import SegmentedControl from '@/components/ui/SegmentedControl/SegmentedControl';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import LuxeTableShell from '@/components/ui/LuxeTable/LuxeTableShell';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import TiltHoverCard from '@/components/animations/TiltHoverCard/TiltHoverCard';
import ImpactBreakdownCard from '@/components/cards/ImpactBreakdownCard/ImpactBreakdownCard';
import SheetSelectorCard, { SHEET_FINISHES } from '@/components/cards/SheetSelectorCard/SheetSelectorCard';
import { CQ_SHEETS, findSheet, type CqSheetId } from '@/lib/cqSheets';
import { currentMonth, currentYear, formatPenalty, monogram, monthLabel, MONTH_OPTIONS, YEAR_OPTIONS } from '@/lib/format';
import { usePagedList } from '@/lib/usePagedList';
import tableStyles from '@/components/ui/LuxeTable/LuxeTable.module.css';
import styles from './AdminCqDataPage.module.css';

type VisionMode = 'ADMIN' | 'PARTENAIRE';

const VISION_OPTIONS: { value: VisionMode; label: string }[] = [
  { value: 'ADMIN', label: 'Vision admin · Montant' },
  { value: 'PARTENAIRE', label: 'Vision partenaire · MT SST' },
];

const EMPTY_SHEETS: Record<CqSheetId, CqDataDTO[]> = {
  'Audits tech': [],
  'Check-voisinage': [],
  'Expertises SAV': [],
  'Taux de coupures': [],
};

export default function AdminCqDataPage() {
  const toast = useToast();
  const [activeSheet, setActiveSheet] = useState<CqSheetId>(CQ_SHEETS[0].id);
  const [rowsBySheet, setRowsBySheet] = useState<Record<CqSheetId, CqDataDTO[]>>(EMPTY_SHEETS);
  const [partenaires, setPartenaires] = useState<PartenaireDTO[]>([]);
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [selectedPartenaire, setSelectedPartenaire] = useState('ALL');
  const [visionMode, setVisionMode] = useState<VisionMode>('ADMIN');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Partenaires actifs sur la période ; la sélection est réinitialisée si le partenaire n'y figure plus
  useEffect(() => {
    getActivePartenairesForCq(month, year)
      .then((list) => {
        setPartenaires(list);
        setSelectedPartenaire((current) => (current === 'ALL' || list.some((p) => p.id.toString() === current) ? current : 'ALL'));
      })
      .catch(() => toast.error('Partenaires indisponibles'));
  }, [month, year, toast]);

  // Une seule vague de requêtes par filtre : les 4 feuilles en parallèle (le changement d'onglet ne recharge rien)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const partnerId = selectedPartenaire === 'ALL' ? undefined : selectedPartenaire;
    Promise.all(CQ_SHEETS.map((sheet) => getAdminCqData(sheet.id, month, year, partnerId)))
      .then((results) => {
        if (cancelled) return;
        const next = { ...EMPTY_SHEETS };
        CQ_SHEETS.forEach((sheet, index) => {
          next[sheet.id] = results[index];
        });
        setRowsBySheet(next);
      })
      .catch(() => !cancelled && toast.error('Données CQ indisponibles'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [month, year, selectedPartenaire, toast]);

  const amountOf = (row: CqDataDTO) => Math.abs(visionMode === 'ADMIN' ? row.montant || 0 : row.mtSst || 0);

  const sheetTotals = useMemo(
    () => Object.fromEntries(CQ_SHEETS.map((sheet) => [sheet.id, rowsBySheet[sheet.id].reduce((sum, row) => sum + amountOf(row), 0)])) as Record<CqSheetId, number>,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rowsBySheet, visionMode]
  );
  const grandTotal = Object.values(sheetTotals).reduce((a, b) => a + b, 0);

  const filteredRows = useMemo(() => {
    const rows = rowsBySheet[activeSheet];
    const terms = search.toLowerCase().split(/[\s,]+/).filter(Boolean);
    if (terms.length === 0) return rows;
    return rows.filter((row) => row.reference && terms.some((term) => row.reference.toLowerCase().includes(term)));
  }, [rowsBySheet, activeSheet, search]);

  const { page, setPage, pageSize, setPageSize, pageItems, totalItems } = usePagedList(
    filteredRows,
    10,
    `${activeSheet}|${month}|${year}|${selectedPartenaire}|${search}`
  );

  const sheet = findSheet(activeSheet);
  const partenaireOptions = [
    { value: 'ALL', label: `Tous les partenaires (${partenaires.length})` },
    ...partenaires.map((p) => ({ value: p.id.toString(), label: p.nomEntreprise })),
  ];

  return (
    <PageFrame>
      <PageHeader eyebrow="Dispatcher center" title="Données CQ" subtitle="Analyse ligne à ligne des fichiers de contrôle qualité importés.">
        <FilterCluster>
          <GoldSelect value={month} options={MONTH_OPTIONS} onChange={setMonth} width="150px" label="Mois" />
          <GoldSelect value={year} options={YEAR_OPTIONS} onChange={setYear} width="110px" label="Année" />
          <GoldSelect value={selectedPartenaire} options={partenaireOptions} onChange={setSelectedPartenaire} width="250px" label="Partenaire" />
        </FilterCluster>
      </PageHeader>

      <div className={styles.overviewGrid}>
        <TiltHoverCard delayIndex={1} maxTilt={3}>
          <ImpactBreakdownCard
            eyebrow="Impact financier"
            total={formatPenalty(grandTotal)}
            caption={`Estimation à la clôture · ${monthLabel(month)} ${year}`}
            rows={CQ_SHEETS.map((s) => ({
              label: s.title,
              value: formatPenalty(sheetTotals[s.id]),
              share: grandTotal > 0 ? sheetTotals[s.id] / grandTotal : 0,
            }))}
          />
        </TiltHoverCard>

        <div className={styles.sheetGrid} role="tablist" aria-label="Feuilles CQ">
          {CQ_SHEETS.map((s, sheetIndex) => (
            <SheetSelectorCard
              key={s.id}
              finish={SHEET_FINISHES[sheetIndex % SHEET_FINISHES.length]}
              icon={s.icon}
              title={s.title}
              tone={s.tone}
              value={formatPenalty(sheetTotals[s.id])}
              caption={`${rowsBySheet[s.id].length} ligne(s)`}
              share={grandTotal > 0 ? sheetTotals[s.id] / grandTotal : 0}
              active={s.id === activeSheet}
              onSelect={() => setActiveSheet(s.id)}
            />
          ))}
        </div>
      </div>

      <LuxeTableShell
        loading={loading}
        isEmpty={filteredRows.length === 0}
        emptyIcon="checkShield"
        emptyTitle="Aucune anomalie"
        emptyHint={search ? 'Aucune référence ne correspond à votre recherche.' : 'Cette feuille ne contient aucune ligne pour la période.'}
        toolbar={
          <>
            <SegmentedControl value={visionMode} options={VISION_OPTIONS} onChange={setVisionMode} label="Montant affiché" />
            <SearchField value={search} onChange={setSearch} label="Rechercher une référence" placeholder="Références (séparées par des virgules)" width="340px" />
          </>
        }
        footer={
          <PaginationBar
            page={page}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={setPage}
            pageSizeOptions={[10, 25, 50]}
            onPageSizeChange={setPageSize}
          />
        }
      >
        <table className={tableStyles.luxeTable}>
          <thead>
            <tr>
              <th>Partenaire</th>
              <th>{sheet.referenceLabel}</th>
              {sheet.metricLabel && <th>{sheet.metricLabel}</th>}
              {sheet.showDepartement && <th>Département</th>}
              <th>Impact ({visionMode === 'ADMIN' ? 'montant' : 'MT SST'})</th>
              <th>KYN</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((row) => (
              <tr key={row.id}>
                <td>
                  <span className={tableStyles.partnerCell}>
                    <span className={tableStyles.partnerMonogram}>{monogram(row.partenaireNom)}</span>
                    {row.partenaireNom ?? '—'}
                  </span>
                </td>
                <td><span className={tableStyles.cellReference}>{row.reference}</span></td>
                {sheet.metricLabel && <td className={tableStyles.cellNumber}>{row.valeurMetrique}</td>}
                {sheet.showDepartement && <td className={tableStyles.cellMuted}>DPT {row.departement}</td>}
                <td className={tableStyles.cellAmount}>{formatPenalty(amountOf(row))}</td>
                <td><span className={`${tableStyles.tagChip} ${tableStyles.tagChipInk}`}>{row.kyn}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </LuxeTableShell>
    </PageFrame>
  );
}
