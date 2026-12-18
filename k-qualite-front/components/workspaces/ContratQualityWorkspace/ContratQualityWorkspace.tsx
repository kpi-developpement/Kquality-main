'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CqPartnerScorecard, CqPeriodScorecards, CqTechnicianScore } from '@/types/contratQuality';
import {
  downloadContratQualityExport,
  getContratQualityPeriods,
  getContratQualityScorecards,
  getContratQualityTechnicians,
} from '@/services/apiService';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import SegmentedControl from '@/components/ui/SegmentedControl/SegmentedControl';
import EmptyState from '@/components/ui/EmptyState/EmptyState';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import SpotlightCard from '@/components/animations/SpotlightCard/SpotlightCard';
import NetBalanceCard from '@/components/cards/NetBalanceCard/NetBalanceCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import TicketStubCard from '@/components/cards/TicketStubCard/TicketStubCard';
import PartnerLeaderboardTable from '@/components/tables/PartnerLeaderboardTable/PartnerLeaderboardTable';
import IndicatorLedgerTable from '@/components/tables/IndicatorLedgerTable/IndicatorLedgerTable';
import TechnicianRosterTable from '@/components/tables/TechnicianRosterTable/TechnicianRosterTable';
import { balanceOf, filterIndicators, formatCount, INDICATOR_FILTER_ALL, indicatorFilterOptions, periodLabel } from '@/lib/contratQuality';
import styles from './ContratQualityWorkspace.module.css';

type WorkspaceView = 'classement' | 'indicateurs' | 'techniciens';
const GLOBAL_KEY = '__GLOBAL__';

/**
 * Espace ContratQuality Partenaire, alimenté par l'API d'intégration ContratQuality.
 * - admin   : classement de tous les partenaires, fiche détaillée au choix, techniciens, export complet.
 * - partner : fiche du partenaire connecté uniquement (le backend impose le périmètre).
 */
export default function ContratQualityWorkspace({ mode }: { mode: 'admin' | 'partner' }) {
  const toast = useToast();
  const isAdmin = mode === 'admin';

  const [periods, setPeriods] = useState<string[]>([]);
  const [period, setPeriod] = useState<string | null>(null);
  const [data, setData] = useState<CqPeriodScorecards | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [view, setView] = useState<WorkspaceView>(isAdmin ? 'classement' : 'indicateurs');
  const [selected, setSelected] = useState<string>(GLOBAL_KEY);
  const [indicatorFilter, setIndicatorFilter] = useState<string>(INDICATOR_FILTER_ALL);

  const [technicians, setTechnicians] = useState<CqTechnicianScore[]>([]);
  const [techLoading, setTechLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Périodes disponibles : la plus récente est choisie par défaut.
  useEffect(() => {
    let cancelled = false;
    getContratQualityPeriods()
      .then((list) => {
        if (cancelled) return;
        const sorted = [...new Set(list)].sort().reverse();
        setPeriods(sorted);
        setPeriod((current) => current ?? sorted[0] ?? null);
        if (sorted.length === 0) setLoading(false);
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setError(e.message);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!period) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    getContratQualityScorecards(period)
      .then((result) => !cancelled && setData(result))
      .catch((e: Error) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [period, reloadKey]);

  const card: CqPartnerScorecard | null = useMemo(() => {
    if (!data) return null;
    if (!isAdmin) return data.partners[0] ?? null;
    if (selected === GLOBAL_KEY) return data.global;
    return data.partners.find((p) => p.partenaire === selected) ?? data.global;
  }, [data, isAdmin, selected]);

  const partnerScoped = card !== null && card.kind !== 'GLOBAL';

  // Filtre d'indicateurs appliqué avant le tableau ; le bilan du pied suit la sélection.
  const indicatorOptions = useMemo(() => (card ? indicatorFilterOptions(card.indicators) : []), [card]);
  const activeIndicatorFilter = indicatorOptions.some((o) => o.value === indicatorFilter) ? indicatorFilter : INDICATOR_FILTER_ALL;
  const visibleIndicators = useMemo(
    () => (card ? filterIndicators(card.indicators, activeIndicatorFilter) : []),
    [card, activeIndicatorFilter],
  );
  const visibleTotal = useMemo(
    () => (card && activeIndicatorFilter === INDICATOR_FILTER_ALL ? card.total : balanceOf(visibleIndicators)),
    [card, activeIndicatorFilter, visibleIndicators],
  );

  useEffect(() => {
    if (view !== 'techniciens' || !period || !card || !partnerScoped) return;
    let cancelled = false;
    setTechLoading(true);
    getContratQualityTechnicians(period, isAdmin ? card.partenaire : undefined)
      .then((rows) => !cancelled && setTechnicians(rows))
      .catch((e: Error) => {
        if (cancelled) return;
        setTechnicians([]);
        toast.error('Techniciens indisponibles', e.message);
      })
      .finally(() => !cancelled && setTechLoading(false));
    return () => {
      cancelled = true;
    };
  }, [view, period, card, partnerScoped, isAdmin, toast]);

  const selectPartner = useCallback((name: string) => {
    setSelected(name);
    setView('indicateurs');
  }, []);

  const handleExport = async () => {
    if (!period) return;
    setExporting(true);
    try {
      const scope = isAdmin && partnerScoped && card ? card.partenaire : undefined;
      const filename = await downloadContratQualityExport(period, scope);
      toast.success('Export prêt', filename);
    } catch (e) {
      toast.error('Export impossible', (e as Error).message);
    } finally {
      setExporting(false);
    }
  };

  const periodOptions = periods.map((p) => ({ value: p, label: periodLabel(p) }));
  const entityOptions = [
    { value: GLOBAL_KEY, label: 'Réseau global (tous)' },
    ...(data?.partners ?? []).map((p) => ({ value: p.partenaire, label: p.kind === 'INCONNU' ? 'Non attribué' : p.partenaire })),
  ];

  const viewOptions: { value: WorkspaceView; label: string }[] = isAdmin
    ? [
        { value: 'classement', label: 'Classement' },
        { value: 'indicateurs', label: 'Indicateurs' },
        { value: 'techniciens', label: 'Techniciens' },
      ]
    : [
        { value: 'indicateurs', label: 'Indicateurs' },
        { value: 'techniciens', label: 'Techniciens' },
      ];

  const entityName = card ? (card.kind === 'GLOBAL' ? 'Réseau global' : card.kind === 'INCONNU' ? 'Non attribué' : card.partenaire) : '—';
  const exportLabel = isAdmin && !partnerScoped ? 'Export complet' : 'Exporter la fiche';

  return (
    <PageFrame>
      <PageHeader
        eyebrow="ContratQuality Partenaire"
        title={isAdmin ? 'Contrat qualité du réseau' : 'Mon contrat qualité'}
        subtitle="Indicateurs RACC et SAV, bonus et malus calculés par le moteur ContratQuality."
      >
        <FilterCluster>
          <GoldSelect value={period ?? ''} options={periodOptions} onChange={(v: string) => setPeriod(v)} width="190px" label="Période" />
          <LuxeButton icon="download" onClick={handleExport} loading={exporting} disabled={!period || !data}>
            {exportLabel}
          </LuxeButton>
        </FilterCluster>
      </PageHeader>

      {error ? (
        <div className={styles.stateBlock}>
          <EmptyState
            icon="warning"
            title="Service ContratQuality injoignable"
            hint={error}
            action={
              <LuxeButton variant="outline" icon="pulse" onClick={() => setReloadKey((k) => k + 1)}>
                Réessayer
              </LuxeButton>
            }
          />
        </div>
      ) : loading && !data ? (
        <div className={styles.skeletonDeck} aria-busy="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span className={styles.skeletonWide} />
        </div>
      ) : !period ? (
        <div className={styles.stateBlock}>
          <EmptyState icon="calendar" title="Aucune période disponible" hint="Aucun rapport mensuel n'a encore été importé dans ContratQuality." />
        </div>
      ) : !card ? (
        <div className={styles.stateBlock}>
          <EmptyState icon="file" title="Aucune donnée pour cette période" hint={`Aucune fiche ContratQuality pour ${periodLabel(period)}.`} />
        </div>
      ) : (
        <div className={`${styles.workspaceBody} ${loading ? styles.isRefreshing : ''}`}>
          <div className={styles.metaLine}>
            <span className={styles.metaPeriod}>{periodLabel(data?.period)}</span>
            <span>Calculé le {data?.generatedAt}</span>
            <span className={styles.metaDot} />
            <span>{data?.config.customized ? 'Barème personnalisé' : 'Barème par défaut'}</span>
          </div>

          <div className={styles.statDeck}>
            <SpotlightCard delayIndex={1}>
              <NetBalanceCard label="Raccordement" balance={card.racc} />
            </SpotlightCard>
            <SpotlightCard delayIndex={2}>
              <NetBalanceCard label="SAV" balance={card.sav} />
            </SpotlightCard>
            <SpotlightCard delayIndex={3}>
              <NetBalanceCard label="Net total" balance={card.total} variant="lacquer" />
            </SpotlightCard>
            <SpotlightCard delayIndex={4}>
              {card.kind === 'GLOBAL' ? (
                <EngravedMedallionCard
                  label="Partenaires classés"
                  value={formatCount(data?.partnerCount)}
                  icon={<LuxeIcon name="users" />}
                  footnote="Classés par net total"
                />
              ) : (
                <EngravedMedallionCard
                  label="Rang réseau"
                  value={card.rank ? `#${card.rank}` : '—'}
                  icon={<LuxeIcon name="star" />}
                  tone={card.rank && card.rank <= 3 ? 'gold' : 'ink'}
                  footnote={card.rank ? `sur ${formatCount(data?.partnerCount)} partenaires` : 'Hors classement'}
                />
              )}
            </SpotlightCard>
            <SpotlightCard delayIndex={5}>
              <TicketStubCard
                label="Volume RDV"
                value={formatCount(card.rdvVolume)}
                icon={<LuxeIcon name="calendar" />}
                tone="ink"
                chip={`${formatCount(card.savVolume)} SAV`}
                footnote="Rendez-vous raccordement"
              />
            </SpotlightCard>
          </div>

          <div className={styles.viewBar}>
            <SegmentedControl value={view} options={viewOptions} onChange={setView} label="Vue ContratQuality" />
            <div className={styles.viewFilters}>
              {isAdmin && view !== 'classement' && (
                <GoldSelect value={selected} options={entityOptions} onChange={(v: string) => setSelected(v)} width="250px" label="Global ou partenaire" />
              )}
              {view === 'indicateurs' && (
                <GoldSelect
                  value={activeIndicatorFilter}
                  options={indicatorOptions}
                  onChange={(v: string) => setIndicatorFilter(v)}
                  width="270px"
                  label="Filtrer les indicateurs"
                />
              )}
            </div>
          </div>

          {view === 'classement' && isAdmin && data && (
            data.partners.length > 0 ? (
              <PartnerLeaderboardTable partners={data.partners} selected={selected === GLOBAL_KEY ? null : selected} onSelect={selectPartner} />
            ) : (
              <div className={styles.stateBlock}>
                <EmptyState icon="users" title="Aucun partenaire classé" hint="Aucun partenaire n'a de données sur cette période." />
              </div>
            )
          )}

          {view === 'indicateurs' && (
            visibleIndicators.length === 0 ? (
              <div className={styles.stateBlock}>
                <EmptyState icon="filter" title="Aucun indicateur pour ce filtre" hint="Choisissez un autre filtre ou revenez à « Tous les indicateurs »." />
              </div>
            ) : (
              <IndicatorLedgerTable
                indicators={visibleIndicators}
                total={visibleTotal}
                entityName={entityName}
                caption={
                  card.kind === 'GLOBAL'
                    ? 'Agrégat de tous les partenaires sur la période.'
                    : `${formatCount(card.rdvVolume)} RDV · ${formatCount(card.savVolume)} interventions SAV`
                }
              />
            )
          )}

          {view === 'techniciens' &&
            (!partnerScoped ? (
              <div className={styles.stateBlock}>
                <EmptyState icon="users" title="Choisissez un partenaire" hint="Le registre des techniciens s'affiche pour une fiche partenaire." />
              </div>
            ) : techLoading ? (
              <div className={styles.skeletonDeck} aria-busy="true">
                <span className={styles.skeletonWide} />
              </div>
            ) : (
              <TechnicianRosterTable technicians={technicians} partnerName={entityName} />
            ))}
        </div>
      )}
    </PageFrame>
  );
}
