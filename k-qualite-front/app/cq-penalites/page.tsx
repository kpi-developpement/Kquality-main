'use client';

import { useEffect, useMemo, useState } from 'react';
import { getCqDataByPartenaire, getErreurs } from '@/services/apiService';
import { useAuth } from '@/context/AuthContext';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import StatusPill from '@/components/ui/StatusPill/StatusPill';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import LuxeTableShell from '@/components/ui/LuxeTable/LuxeTableShell';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import TiltHoverCard from '@/components/animations/TiltHoverCard/TiltHoverCard';
import ImpactBreakdownCard from '@/components/cards/ImpactBreakdownCard/ImpactBreakdownCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import FoilRibbonCard from '@/components/cards/FoilRibbonCard/FoilRibbonCard';
import PorcelainSapphireCard from '@/components/cards/PorcelainSapphireCard/PorcelainSapphireCard';
import { CQ_SHEETS } from '@/lib/cqSheets';
import { currentMonth, currentYear, formatPenalty, monthLabel, MONTH_OPTIONS, YEAR_OPTIONS } from '@/lib/format';
import { usePagedList } from '@/lib/usePagedList';
import { buildUnifiedPenalties, exportBilan, type UnifiedPenalty } from './_lib/unifiedPenalties';
import tableStyles from '@/components/ui/LuxeTable/LuxeTable.module.css';
import styles from './CqPenalitesPage.module.css';

export default function CqPenalitesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [penalties, setPenalties] = useState<UnifiedPenalty[]>([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());

  useEffect(() => {
    if (!user) return;
    if (!user.partenaireId) {
      setLoading(false);
      return;
    }
    const partnerId = user.partenaireId;
    let cancelled = false;
    setLoading(true);
    Promise.all([getErreurs(partnerId, month, year), ...CQ_SHEETS.map((sheet) => getCqDataByPartenaire(partnerId, sheet.id, month, year))])
      .then(([erreurs, ...cqBySheet]) => {
        if (!cancelled) setPenalties(buildUnifiedPenalties(erreurs, cqBySheet));
      })
      .catch(() => !cancelled && toast.error('Bilan indisponible', 'Les pénalités du mois n’ont pas pu être calculées.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [user, month, year, toast]);

  const { page, setPage, pageSize, pageItems, totalItems } = usePagedList(penalties, 10, `${month}|${year}`);

  const summary = useMemo(() => {
    const total = penalties.reduce((sum, p) => sum + p.impact, 0);
    const byType = new Map<string, number>();
    penalties.forEach((p) => byType.set(p.type, (byType.get(p.type) ?? 0) + p.impact));
    return {
      total,
      byType: [...byType.entries()].sort((a, b) => b[1] - a[1]),
      pending: penalties.filter((p) => p.statut === 'EN_ATTENTE').length,
      accepted: penalties.filter((p) => p.statut === 'ACCEPTE'),
      uncontested: penalties.filter((p) => p.statut === 'NON_CONTESTE').length,
    };
  }, [penalties]);

  const handleExport = () => {
    if (penalties.length === 0) {
      toast.info('Rien à exporter', 'Aucune pénalité pour ce mois.');
      return;
    }
    const partnerName = user?.email.split('@')[0].toUpperCase() || 'PARTENAIRE';
    exportBilan(penalties, summary.total, month, year, partnerName);
  };

  const periodLabel = `${monthLabel(month)} ${year}`;

  return (
    <PageFrame>
      <PageHeader eyebrow="Portail qualité" title="Bilan financier" subtitle="Registre unifié de vos pénalités (erreurs et contrôles qualité) pour le mois sélectionné.">
        <FilterCluster label="Période">
          <GoldSelect value={month} options={MONTH_OPTIONS} onChange={setMonth} width="150px" label="Mois" />
          <GoldSelect value={year} options={YEAR_OPTIONS} onChange={setYear} width="110px" label="Année" />
        </FilterCluster>
      </PageHeader>

      <div className={styles.overviewGrid}>
        <TiltHoverCard delayIndex={1} maxTilt={3}>
          <ImpactBreakdownCard
            eyebrow="Impact total"
            total={formatPenalty(summary.total)}
            caption={`${penalties.length} pénalité(s) · ${periodLabel}`}
            rows={summary.byType.map(([label, value]) => ({
              label,
              value: formatPenalty(value),
              share: summary.total > 0 ? value / summary.total : 0,
            }))}
            action={
              <LuxeButton variant="gold" icon="download" block onClick={handleExport}>
                Télécharger le bilan Excel
              </LuxeButton>
            }
          />
        </TiltHoverCard>
        <div className={styles.kpiStack}>
          <TiltHoverCard delayIndex={2}>
            <EngravedMedallionCard label="Non contestées" value={String(summary.uncontested)} icon={<LuxeIcon name="file" />} footnote="Contestables jusqu'à l'échéance" />
          </TiltHoverCard>
          <TiltHoverCard delayIndex={3}>
            <FoilRibbonCard label="En arbitrage" value={String(summary.pending)} icon={<LuxeIcon name="scale" />} tone="amber" footnote="Décision en attente" />
          </TiltHoverCard>
          <TiltHoverCard delayIndex={4}>
            <PorcelainSapphireCard
              label="Annulées"
              value={String(summary.accepted.length)}
              icon={<LuxeIcon name="checkCircle" />}
              tone="emerald"
              footnote={`${formatPenalty(summary.accepted.reduce((sum, p) => sum + p.impact, 0))} récupérés`}
            />
          </TiltHoverCard>
        </div>
      </div>

      <LuxeTableShell
        loading={loading}
        isEmpty={penalties.length === 0}
        emptyIcon="checkShield"
        emptyTitle="Aucune pénalité ce mois-ci"
        emptyHint="Excellent travail : rien n'impacte votre facturation sur cette période."
        toolbar={<p className={styles.toolbarTitle}>Registre unifié · {periodLabel}</p>}
        footer={<PaginationBar page={page} pageSize={pageSize} totalItems={totalItems} onPageChange={setPage} />}
      >
        <table className={tableStyles.luxeTable}>
          <thead>
            <tr>
              <th>Type</th>
              <th>Dossier</th>
              <th>Motif / règle</th>
              <th>Impact</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((item) => (
              <tr key={item.id}>
                <td>
                  <span className={`${tableStyles.tagChip} ${item.source === 'ERREUR' ? tableStyles.tagChipGold : tableStyles.tagChipInk}`}>{item.type}</span>
                </td>
                <td><span className={tableStyles.cellReference}>{item.reference}</span></td>
                <td className={`${tableStyles.cellMuted} ${tableStyles.cellClamp}`} title={item.description}>{item.description}</td>
                <td className={tableStyles.cellAmount}>{formatPenalty(item.impact)}</td>
                <td><StatusPill status={item.statut} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </LuxeTableShell>
    </PageFrame>
  );
}
