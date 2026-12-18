"use client";
import { Activity, CircleAlert, DollarSign, ListChecks, Wrench } from 'lucide-react';

import { useEffect, useMemo, useState } from 'react';
import { getKpiGlobalAdmin, getAdminCqData, getContestationsCount } from '@/services/apiService';
import type { KpiArchiveDTO } from '@/types/api';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import SegmentedControl from '@/components/ui/SegmentedControl/SegmentedControl';
import SpotlightCard from '@/components/animations/SpotlightCard/SpotlightCard';
import FoilRibbonCard from '@/components/cards/FoilRibbonCard/FoilRibbonCard';
import PorcelainSapphireCard from '@/components/cards/PorcelainSapphireCard/PorcelainSapphireCard';
import OnyxSpotlightCard from '@/components/cards/OnyxSpotlightCard/OnyxSpotlightCard';
import NetworkScoreHero from './_components/NetworkScoreHero/NetworkScoreHero';
import CqTrendChart from './_components/CqTrendChart/CqTrendChart';
import PenaltyLedgerCard from './_components/PenaltyLedgerCard/PenaltyLedgerCard';
import KpiChapterLedger from './_components/KpiChapterLedger/KpiChapterLedger';
import { buildDomainRows, domainScore } from './_lib/kpiProcessus';
import styles from './VueGlobale.module.css';

const CQ_TABS = ['Audits tech', 'Check-voisinage', 'Expertises SAV', 'Taux de coupures'];
type VisionMode = 'ADMIN' | 'PARTENAIRE';

const ICON_RACC = <Activity strokeWidth={2.2} />;
const ICON_SAV = <Wrench strokeWidth={2.2} />;
const ICON_ALERT = <CircleAlert strokeWidth={2.2} />;
const ICON_MONEY = <DollarSign strokeWidth={2.2} />;
const ICON_LIST = <ListChecks strokeWidth={2.2} />;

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

        <section className={styles.commandBento} aria-label="Synthèse du mois">
          <div className={styles.bentoHero}>
            <SpotlightCard delayIndex={1} maxTilt={2}>
              <NetworkScoreHero
                racc={{ score: racc.score, bonus: racc.bonus, trend: trend.racc }}
                sav={{ score: sav.score, bonus: sav.bonus, trend: trend.sav }}
                periodLabel={periodLabel}
                scopeLabel={selectedDept === 'GLOBAL' ? 'Tous les départements' : `Département ${selectedDept}`}
              />
            </SpotlightCard>
          </div>
          <div className={styles.bentoPenalty}>
            <SpotlightCard delayIndex={2}>
              <OnyxSpotlightCard
                label={visionMode === 'ADMIN' ? 'Pénalités estimées' : 'Pénalités MT SST'}
                value={`${totalCqPenalties.toLocaleString('fr-FR')} €`}
                caption={`Total CQ · ${periodLabel}`}
                icon={ICON_MONEY}
              />
            </SpotlightCard>
          </div>
          <div className={styles.bentoContest}>
            <SpotlightCard delayIndex={3}>
              <PorcelainSapphireCard label="Contestations" value={contestationsCount.toLocaleString('fr-FR')} icon={ICON_ALERT} tone="amber" footnote={periodLabel} />
            </SpotlightCard>
          </div>
          <div className={styles.bentoTracked}>
            <SpotlightCard delayIndex={4}>
              <FoilRibbonCard
                label="Indicateurs suivis"
                value={(raccRows.length + savRows.length).toLocaleString('fr-FR')}
                icon={ICON_LIST}
                tone="gold"
                footnote={`${raccRows.length} RACC · ${savRows.length} SAV`}
              />
            </SpotlightCard>
          </div>
        </section>

        <section className={styles.insightGrid} aria-label="Tendance et registre">
          <SpotlightCard delayIndex={5} maxTilt={2}>
            <CqTrendChart dataRacc={trend.racc} dataSav={trend.sav} labels={trend.labels} isLoading={trendLoading} />
          </SpotlightCard>
          <SpotlightCard delayIndex={6} maxTilt={3}>
            <PenaltyLedgerCard
              detectees={totalCqPenalties}
              contestees={Math.floor(totalCqPenalties * 0.4)}
              validees={Math.floor(totalCqPenalties * 0.25)}
              vision={visionMode}
            />
          </SpotlightCard>
        </section>

        <div className={styles.chapterDivider} aria-hidden="true">
          <span className={styles.dividerLine} />
          <span className={styles.dividerSeal}>Détail des indicateurs</span>
          <span className={styles.dividerLine} />
        </div>

        {loading ? (
          <div className={styles.tableSkeleton} aria-busy="true">
            <span className={styles.skeletonSheen} />
            <p>Chargement des indicateurs de {periodLabel}…</p>
          </div>
        ) : (
          <>
            <KpiChapterLedger domaine="RACC" title="Déploiement & raccordement" icon={ICON_RACC} rows={raccRows} />
            <KpiChapterLedger domaine="SAV" title="Service après-vente" icon={ICON_SAV} rows={savRows} />
          </>
        )}
      </div>
    </div>
  );
}
