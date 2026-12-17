"use client";

import { useEffect, useMemo, useState } from 'react';
import { getKpiGlobalAdmin, getAdminCqData, getContestationsCount } from '@/services/apiService';
import type { KpiArchiveDTO } from '@/types/api';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import SegmentedControl from '@/components/ui/SegmentedControl/SegmentedControl';
import TiltHoverCard from '@/components/animations/TiltHoverCard/TiltHoverCard';
import ProgressRingCard from '@/components/cards/ProgressRingCard/ProgressRingCard';
import PorcelainSapphireCard from '@/components/cards/PorcelainSapphireCard/PorcelainSapphireCard';
import OnyxSpotlightCard from '@/components/cards/OnyxSpotlightCard/OnyxSpotlightCard';
import CqTrendChart from './_components/CqTrendChart/CqTrendChart';
import PenaltyLedgerCard from './_components/PenaltyLedgerCard/PenaltyLedgerCard';
import KpiDomainTable from './_components/KpiDomainTable/KpiDomainTable';
import { buildDomainRows, domainScore } from './_lib/kpiProcessus';
import styles from './VueGlobale.module.css';

const CQ_TABS = ['Audits tech', 'Check-voisinage', 'Expertises SAV', 'Taux de coupures'];
type VisionMode = 'ADMIN' | 'PARTENAIRE';

const ICON_RACC = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>;
const ICON_SAV = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>;
const ICON_ALERT = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>;
const ICON_MONEY = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>;

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: new Date(2000, i).toLocaleString('fr-FR', { month: 'long' }).replace(/^./, (c) => c.toUpperCase()),
}));
const YEAR_OPTIONS = [2024, 2025, 2026, 2027].map((y) => ({ value: y, label: String(y) }));

function monthLabel(m: number, y: number) {
  const label = new Date(y, m - 1).toLocaleString('fr-FR', { month: 'short' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export default function VueGlobalePage() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [selectedDept, setSelectedDept] = useState('GLOBAL');
  const [visionMode, setVisionMode] = useState<VisionMode>('ADMIN');

  const [data, setData] = useState<KpiArchiveDTO[]>([]);
  const [departments, setDepartments] = useState<string[]>(['GLOBAL']);
  const [loading, setLoading] = useState(false);

  const [trend, setTrend] = useState<{ racc: number[]; sav: number[]; labels: string[] }>({ racc: [], sav: [], labels: [] });
  const [trendLoading, setTrendLoading] = useState(true);

  const [totalCqPenalties, setTotalCqPenalties] = useState(0);
  const [contestationsCount, setContestationsCount] = useState(0);

  /* Tendance sur 6 mois glissants (périmètre GLOBAL) */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setTrendLoading(true);
      try {
        const periods = Array.from({ length: 6 }, (_, k) => {
          let m = month - (5 - k);
          let y = year;
          if (m <= 0) { m += 12; y -= 1; }
          return { m, y };
        });
        const results = await Promise.all(periods.map(({ m, y }) => getKpiGlobalAdmin(m, y)));
        const racc: number[] = [];
        const sav: number[] = [];
        results.forEach((monthData) => {
          const globalRows = (monthData ?? []).filter((i) => i.departement === 'GLOBAL');
          if (!monthData?.length) { racc.push(0); sav.push(0); return; }
          racc.push(domainScore(globalRows, 'RACC').score);
          sav.push(domainScore(globalRows, 'SAV').score);
        });
        if (!cancelled) setTrend({ racc, sav, labels: periods.map(({ m, y }) => monthLabel(m, y)) });
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setTrendLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [month, year]);

  /* Données du mois, pénalités et contestations */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const result = await getKpiGlobalAdmin(month, year);
        if (cancelled) return;
        setData(result);

        const depts = Array.from(new Set(result.map((i) => i.departement)))
          .sort((a, b) => (a === 'GLOBAL' ? -1 : b === 'GLOBAL' ? 1 : a.localeCompare(b)));
        setDepartments(depts.length ? depts : ['GLOBAL']);
        setSelectedDept((current) => (depts.includes(current) ? current : 'GLOBAL'));

        const cqResults = await Promise.all(CQ_TABS.map((tab) => getAdminCqData(tab, month, year)));
        const total = cqResults.flat().reduce((sum, row) => sum + (visionMode === 'ADMIN' ? row.montant || 0 : row.mtSst || 0), 0);
        const count = await getContestationsCount(month, year);
        if (cancelled) return;
        setTotalCqPenalties(total);
        setContestationsCount(count);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [month, year, visionMode]);

  const filteredData = useMemo(() => data.filter((i) => i.departement === selectedDept), [data, selectedDept]);
  const racc = useMemo(() => domainScore(filteredData, 'RACC'), [filteredData]);
  const sav = useMemo(() => domainScore(filteredData, 'SAV'), [filteredData]);
  const raccRows = useMemo(() => buildDomainRows(filteredData, 'RACC'), [filteredData]);
  const savRows = useMemo(() => buildDomainRows(filteredData, 'SAV'), [filteredData]);

  const deptOptions = departments.map((d) => ({ value: d, label: d === 'GLOBAL' ? 'Tous les départements' : `Département ${d}` }));
  const periodLabel = `${MONTH_OPTIONS[month - 1].label} ${year}`;

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <PageHeader eyebrow="Administration · Supervision" title="Supervision globale" subtitle="Performances du réseau et suivi des pénalités, mois par mois.">
          <SegmentedControl
            label="Mode de vision"
            value={visionMode}
            onChange={setVisionMode}
            options={[
              { value: 'ADMIN', label: 'Vision admin · Montant' },
              { value: 'PARTENAIRE', label: 'Vision partenaire · MT SST' },
            ]}
          />
          <div className={styles.filterRow}>
            <GoldSelect label="Mois" value={month} options={MONTH_OPTIONS} onChange={setMonth} width="160px" />
            <GoldSelect label="Année" value={year} options={YEAR_OPTIONS} onChange={setYear} width="110px" />
            <GoldSelect label="Département" value={selectedDept} options={deptOptions} onChange={setSelectedDept} width="230px" />
          </div>
        </PageHeader>

        <div className={styles.kpiGrid}>
          <TiltHoverCard delayIndex={1}>
            <ProgressRingCard label="Résultat CQ RACC" percent={racc.score} caption={`Bonus cumulé +${racc.bonus.toFixed(2)} %`} tone="gold" />
          </TiltHoverCard>
          <TiltHoverCard delayIndex={2}>
            <ProgressRingCard label="Résultat CQ SAV" percent={sav.score} caption={`Bonus cumulé +${sav.bonus.toFixed(2)} %`} tone="ink" />
          </TiltHoverCard>
          <TiltHoverCard delayIndex={3}>
            <PorcelainSapphireCard label="Contestations" value={contestationsCount.toLocaleString('fr-FR')} icon={ICON_ALERT} tone="amber" footnote={periodLabel} />
          </TiltHoverCard>
          <TiltHoverCard delayIndex={4}>
            <OnyxSpotlightCard
              label={visionMode === 'ADMIN' ? 'Pénalités estimées' : 'Pénalités MT SST'}
              value={`${totalCqPenalties.toLocaleString('fr-FR')} €`}
              caption={`Total CQ · ${periodLabel}`}
              icon={ICON_MONEY}
            />
          </TiltHoverCard>
        </div>

        <div className={styles.insightGrid}>
          <TiltHoverCard delayIndex={5} maxTilt={2}>
            <CqTrendChart dataRacc={trend.racc} dataSav={trend.sav} labels={trend.labels} isLoading={trendLoading} />
          </TiltHoverCard>
          <TiltHoverCard delayIndex={6} maxTilt={3}>
            <PenaltyLedgerCard
              detectees={totalCqPenalties}
              contestees={Math.floor(totalCqPenalties * 0.4)}
              validees={Math.floor(totalCqPenalties * 0.25)}
              vision={visionMode}
            />
          </TiltHoverCard>
        </div>

        {loading ? (
          <div className={styles.tableSkeleton} aria-busy="true">
            <span className={styles.skeletonSheen} />
            <p>Chargement des indicateurs de {periodLabel}…</p>
          </div>
        ) : (
          <>
            <KpiDomainTable domaine="RACC" title="Déploiement & raccordement" icon={ICON_RACC} rows={raccRows} />
            <KpiDomainTable domaine="SAV" title="Service après-vente" icon={ICON_SAV} rows={savRows} />
          </>
        )}
      </div>
    </div>
  );
}
