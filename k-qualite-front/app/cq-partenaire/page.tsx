'use client';

import { useEffect, useMemo, useState } from 'react';
import { getPartenaireCqKpis } from '@/services/apiService';
import type { CqPartenaireKpiDTO } from '@/types/api';
import { useAuth } from '@/context/AuthContext';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import TiltHoverCard from '@/components/animations/TiltHoverCard/TiltHoverCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import FoilRibbonCard from '@/components/cards/FoilRibbonCard/FoilRibbonCard';
import TicketStubCard from '@/components/cards/TicketStubCard/TicketStubCard';
import ProgressRingCard from '@/components/cards/ProgressRingCard/ProgressRingCard';
import CqScorecardTable from '@/components/tables/CqScorecardTable/CqScorecardTable';
import { applyTauxPlainte, averageResult, buildScorecardRows } from '@/lib/cqScorecard';
import { currentMonth, currentYear, monthLabel, MONTH_OPTIONS, YEAR_OPTIONS } from '@/lib/format';
import styles from './PartnerScorecardPage.module.css';

export default function CqPartenairePage() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<CqPartenaireKpiDTO[]>([]);
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (!user.partenaireId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getPartenaireCqKpis(user.partenaireId, month, year)
      .then((rows) => !cancelled && setData(rows))
      .catch(() => !cancelled && toast.error('Indicateurs indisponibles'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [user, month, year, toast]);

  const { displayRows, raccRows, savRows } = useMemo(() => {
    const withPlainte = applyTauxPlainte(data);
    return {
      displayRows: withPlainte,
      raccRows: buildScorecardRows(withPlainte, 'RACC'),
      savRows: buildScorecardRows(withPlainte, 'SAV'),
    };
  }, [data]);

  const average = averageResult(displayRows);
  const belowTarget = displayRows.filter((r) => !r.isLocked && r.resultat < 75).length;

  return (
    <PageFrame>
      <PageHeader eyebrow="Portail qualité" title="Indicateurs CQ" subtitle="Vos performances consolidées : fichier 2, SACLI, SARCLI, conformité et SAV.">
        <FilterCluster label="Période">
          <GoldSelect value={month} options={MONTH_OPTIONS} onChange={setMonth} width="150px" label="Mois" />
          <GoldSelect value={year} options={YEAR_OPTIONS} onChange={setYear} width="110px" label="Année" />
        </FilterCluster>
      </PageHeader>

      <div className={styles.kpiGrid}>
        <TiltHoverCard delayIndex={1}>
          <ProgressRingCard label="Moyenne de réussite" percent={Number(average.toFixed(1))} caption={`${monthLabel(month)} ${year}`} tone={average >= 90 ? 'emerald' : average >= 75 ? 'gold' : 'ruby'} />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={2}>
          <FoilRibbonCard label="Métriques suivies" value={displayRows.length.toLocaleString('fr-FR')} icon={<LuxeIcon name="layers" />} footnote="Indicateur × zone" />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={3}>
          <TicketStubCard label="Sous 75 %" value={String(belowTarget)} icon={<LuxeIcon name="warning" />} tone={belowTarget > 0 ? 'ruby' : 'emerald'} footnote="Indicateurs à surveiller" />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={4}>
          <EngravedMedallionCard label="Entité" value={user?.email.split('@')[0].toUpperCase() ?? '—'} icon={<LuxeIcon name="target" />} tone="ink" footnote="Compte partenaire" />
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
          <CqScorecardTable domaine="RACC" rows={raccRows} />
          <CqScorecardTable domaine="SAV" rows={savRows} />
        </>
      )}
    </PageFrame>
  );
}
