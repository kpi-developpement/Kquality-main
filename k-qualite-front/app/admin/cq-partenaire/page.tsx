'use client';

import { useEffect, useMemo, useState } from 'react';
import { getAdminCqPartenaire, getAdminPartenaires } from '@/services/apiService';
import type { CqPartenaireKpiDTO, PartenaireDTO } from '@/types/api';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import TiltHoverCard from '@/components/animations/TiltHoverCard/TiltHoverCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import FoilRibbonCard from '@/components/cards/FoilRibbonCard/FoilRibbonCard';
import PorcelainSapphireCard from '@/components/cards/PorcelainSapphireCard/PorcelainSapphireCard';
import ProgressRingCard from '@/components/cards/ProgressRingCard/ProgressRingCard';
import CqScorecardTable from '@/components/tables/CqScorecardTable/CqScorecardTable';
import {
  aggregateAllPartners,
  applyTauxPlainte,
  averageResult,
  buildScorecardRows,
  recomputeResults,
} from '@/lib/cqScorecard';
import { currentMonth, currentYear, MONTH_OPTIONS, YEAR_OPTIONS } from '@/lib/format';
import styles from './AdminScorecardPage.module.css';

export default function AdminCqPartenairePage() {
  const toast = useToast();
  const [data, setData] = useState<CqPartenaireKpiDTO[]>([]);
  const [partenaires, setPartenaires] = useState<PartenaireDTO[]>([]);
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [selectedPartenaire, setSelectedPartenaire] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminPartenaires().then(setPartenaires).catch(() => toast.error('Partenaires indisponibles'));
  }, [toast]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAdminCqPartenaire(month, year, selectedPartenaire === 'ALL' ? undefined : selectedPartenaire)
      .then((rows) => !cancelled && setData(rows))
      .catch(() => !cancelled && toast.error('Scorecard indisponible'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [month, year, selectedPartenaire, toast]);

  const { displayRows, raccRows, savRows } = useMemo(() => {
    const base = selectedPartenaire === 'ALL' ? aggregateAllPartners(data) : recomputeResults(data);
    const withPlainte = applyTauxPlainte(base);
    return {
      displayRows: withPlainte,
      raccRows: buildScorecardRows(withPlainte, 'RACC'),
      savRows: buildScorecardRows(withPlainte, 'SAV'),
    };
  }, [data, selectedPartenaire]);

  const average = averageResult(displayRows);
  const lockedCount = displayRows.filter((r) => r.isLocked).length;
  const targetName =
    selectedPartenaire === 'ALL' ? 'Tout le réseau' : partenaires.find((p) => p.id.toString() === selectedPartenaire)?.nomEntreprise ?? '—';

  const partenaireOptions = [
    { value: 'ALL', label: 'Vue globale (tous)' },
    ...partenaires.map((p) => ({ value: p.id.toString(), label: p.nomEntreprise })),
  ];

  return (
    <PageFrame>
      <PageHeader eyebrow="Moteur d'agrégation" title="Scorecard qualité" subtitle="Performances réseau hiérarchisées par catégorie, niveau et indicateur.">
        <FilterCluster>
          <GoldSelect value={month} options={MONTH_OPTIONS} onChange={setMonth} width="150px" label="Mois" />
          <GoldSelect value={year} options={YEAR_OPTIONS} onChange={setYear} width="110px" label="Année" />
          <GoldSelect value={selectedPartenaire} options={partenaireOptions} onChange={setSelectedPartenaire} width="240px" label="Partenaire" />
        </FilterCluster>
      </PageHeader>

      <div className={styles.kpiGrid}>
        <TiltHoverCard delayIndex={1}>
          <ProgressRingCard label="Moyenne de réussite" percent={Number(average.toFixed(1))} caption="Tous indicateurs confondus" tone={average >= 90 ? 'emerald' : average >= 75 ? 'gold' : 'ruby'} />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={2}>
          <EngravedMedallionCard label="Métriques traitées" value={displayRows.length.toLocaleString('fr-FR')} icon={<LuxeIcon name="layers" />} footnote="Indicateur × zone" />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={3}>
          <PorcelainSapphireCard label="En attente du fichier 2" value={String(lockedCount)} icon={<LuxeIcon name="lock" />} tone={lockedCount > 0 ? 'amber' : 'emerald'} footnote="Taux de plainte non calculable" />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={4}>
          <FoilRibbonCard label="Entité cible" value={targetName} icon={<LuxeIcon name="target" />} tone="ink" footnote={selectedPartenaire === 'ALL' ? 'Agrégation de tous les partenaires' : 'Partenaire sélectionné'} />
        </TiltHoverCard>
      </div>

      {loading ? (
        <div className={styles.loadingBlock} aria-busy="true">
          <span />
          <span />
          <span />
        </div>
      ) : (
        <>
          <CqScorecardTable domaine="RACC" rows={raccRows} showPartner />
          <CqScorecardTable domaine="SAV" rows={savRows} showPartner />
        </>
      )}
    </PageFrame>
  );
}
