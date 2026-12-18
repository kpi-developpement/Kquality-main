'use client';

import { useEffect, useMemo, useState } from 'react';
import type { PenaltyPeriod } from '@/types/penalites';
import { getPenaltyPeriod } from '@/services/apiService';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import SearchField from '@/components/ui/SearchField/SearchField';
import SegmentedControl from '@/components/ui/SegmentedControl/SegmentedControl';
import EmptyState from '@/components/ui/EmptyState/EmptyState';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import TiltHoverCard from '@/components/animations/TiltHoverCard/TiltHoverCard';
import ImpactBreakdownCard from '@/components/cards/ImpactBreakdownCard/ImpactBreakdownCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import FoilRibbonCard from '@/components/cards/FoilRibbonCard/FoilRibbonCard';
import TicketStubCard from '@/components/cards/TicketStubCard/TicketStubCard';
import SheetSelectorCard, { SHEET_FINISHES } from '@/components/cards/SheetSelectorCard/SheetSelectorCard';
import PenaltyPartnerBoard from '@/components/tables/PenaltyPartnerBoard/PenaltyPartnerBoard';
import PenaltyRegisterTable from '@/components/tables/PenaltyRegisterTable/PenaltyRegisterTable';
import { companyName, formatAmount, partnerTotals, sheetMeta, summarize } from '@/lib/penalties';
import { periodLabel } from '@/lib/contratQuality';
import { exportSheet } from '@/lib/excel';
import styles from './PenaltyWorkspace.module.css';

type LineScope = 'PENALISEES' | 'TOUTES';

const SCOPE_OPTIONS: { value: LineScope; label: string }[] = [
  { value: 'PENALISEES', label: 'Pénalisées' },
  { value: 'TOUTES', label: 'Toutes les lignes' },
];

/**
 * Pénalités par intervention (API externe des pénalités).
 * - admin   : toutes les entreprises, classement cliquable pour filtrer.
 * - partner : uniquement l'entreprise du compte (périmètre imposé par le backend).
 */
export default function PenaltyWorkspace({ mode }: { mode: 'admin' | 'partner' }) {
  const toast = useToast();
  const isAdmin = mode === 'admin';

  const [period, setPeriod] = useState<string | null>(null);
  const [data, setData] = useState<PenaltyPeriod | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [partner, setPartner] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string>('ALL');
  const [scope, setScope] = useState<LineScope>('PENALISEES');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getPenaltyPeriod(period ?? undefined)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        if (!period && result.mois) setPeriod(result.mois);
      })
      .catch((e: Error) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [period, reloadKey]);

  const allLines = useMemo(() => data?.lignes ?? [], [data]);
  const partners = useMemo(() => (isAdmin ? partnerTotals(allLines) : []), [allLines, isAdmin]);
  const scopedLines = useMemo(() => (partner ? allLines.filter((l) => l.entreprise === partner) : allLines), [allLines, partner]);
  const summary = useMemo(() => summarize(scopedLines), [scopedLines]);
  const allSheets = useMemo(() => summarize(allLines).sheets.map((s) => s.meta), [allLines]);

  const registerLines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedLines.filter(
      (l) =>
        (sheet === 'ALL' || sheetMeta(l.feuille).key === sheet) &&
        (scope === 'TOUTES' || l.montant > 0) &&
        (!q || `${l.idIntervention} ${l.kyn ?? ''} ${l.entreprise}`.toLowerCase().includes(q)),
    );
  }, [scopedLines, sheet, scope, query]);

  const resetKey = `${period}|${partner}|${sheet}|${scope}|${query}`;
  const entityName = partner ? companyName(partner) : isAdmin ? 'Toutes les entreprises' : companyName(data?.entreprise ?? '—');

  const handleExport = async () => {
    if (registerLines.length === 0) {
      toast.info('Rien à exporter', 'Aucune ligne ne correspond aux filtres.');
      return;
    }
    const rows = registerLines.map((l) => ({
      Entreprise: l.entreprise,
      Mois: l.mois,
      Feuille: sheetMeta(l.feuille).label,
      'ID intervention': l.idIntervention,
      KYN: l.kyn ?? '',
      'Montant (€)': l.montant,
    }));
    const safeName = entityName.replace(/[^\p{L}\p{N}_-]+/gu, '_');
    await exportSheet(rows, 'Pénalités', `Penalites_${safeName}_${period ?? ''}.xlsx`);
    toast.success('Export prêt', `${registerLines.length} ligne(s) exportée(s).`);
  };

  const periodOptions = (data?.moisDisponibles ?? []).map((m) => ({ value: m, label: periodLabel(m) }));

  return (
    <PageFrame>
      <PageHeader
        eyebrow={isAdmin ? 'Penality · réseau' : 'Portail qualité'}
        title={isAdmin ? 'Pénalités par intervention' : 'Mes pénalités'}
        subtitle="Montants appliqués intervention par intervention, par feuille de contrôle, pour le mois sélectionné."
      >
        <FilterCluster label="Période">
          <GoldSelect value={period ?? ''} options={periodOptions} onChange={(v: string) => setPeriod(v)} width="190px" label="Mois" />
          <LuxeButton icon="download" onClick={handleExport} disabled={!data || loading}>
            Exporter
          </LuxeButton>
        </FilterCluster>
      </PageHeader>

      {error ? (
        <div className={styles.stateBlock}>
          <EmptyState
            icon="warning"
            title="Service des pénalités injoignable"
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
          <span className={styles.skeletonTall} />
          <span />
          <span />
          <span />
          <span className={styles.skeletonWide} />
        </div>
      ) : !data?.mois ? (
        <div className={styles.stateBlock}>
          <EmptyState icon="calendar" title="Aucune pénalité disponible" hint="Le service des pénalités ne renvoie encore aucune période." />
        </div>
      ) : (
        <div className={`${styles.workspaceBody} ${loading ? styles.isRefreshing : ''}`}>
          <div className={styles.overviewGrid}>
            <TiltHoverCard delayIndex={1} maxTilt={3}>
              <ImpactBreakdownCard
                eyebrow={`Montant total · ${entityName}`}
                total={formatAmount(summary.amount)}
                caption={`${summary.penalized} pénalité(s) · ${periodLabel(data.mois)}`}
                rows={summary.sheets.map((s) => ({
                  label: s.meta.label,
                  value: formatAmount(s.amount),
                  share: summary.amount > 0 ? s.amount / summary.amount : 0,
                }))}
                action={
                  <LuxeButton variant="gold" icon="download" block onClick={handleExport}>
                    Télécharger le registre Excel
                  </LuxeButton>
                }
              />
            </TiltHoverCard>
            <div className={styles.kpiStack}>
              <TiltHoverCard delayIndex={2}>
                <EngravedMedallionCard
                  label="Interventions pénalisées"
                  value={summary.penalized.toLocaleString('fr-FR')}
                  icon={<LuxeIcon name="alert" />}
                  tone="ruby"
                  footnote={`sur ${summary.lines.toLocaleString('fr-FR')} contrôlée(s) · ${summary.lines > 0 ? Math.round((summary.penalized / summary.lines) * 100) : 0} %`}
                />
              </TiltHoverCard>
              <TiltHoverCard delayIndex={3}>
                <FoilRibbonCard
                  label="Montant moyen"
                  value={formatAmount(Math.round(summary.average * 100) / 100)}
                  icon={<LuxeIcon name="scale" />}
                  tone="amber"
                  footnote="Par intervention pénalisée"
                />
              </TiltHoverCard>
              <TiltHoverCard delayIndex={4}>
                <TicketStubCard
                  label="Pénalité maximale"
                  value={formatAmount(summary.maxAmount)}
                  icon={<LuxeIcon name="money" />}
                  tone="ink"
                  chip={`${summary.sheets.length} feuille(s)`}
                  footnote="Montant le plus élevé du mois"
                />
              </TiltHoverCard>
            </div>
          </div>

          {isAdmin && partners.length > 0 && (
            <PenaltyPartnerBoard partners={partners} sheets={allSheets} selected={partner} onSelect={setPartner} />
          )}

          <div className={styles.sheetRow}>
            <SheetSelectorCard
              finish="enamel"
              icon="layers"
              title="Toutes les feuilles"
              value={formatAmount(summary.amount)}
              caption={`${summary.lines} ligne(s)`}
              share={1}
              active={sheet === 'ALL'}
              onSelect={() => setSheet('ALL')}
            />
            {summary.sheets.map((s, i) => (
              <SheetSelectorCard
                key={s.meta.key}
                finish={SHEET_FINISHES[i % SHEET_FINISHES.length]}
                icon={s.meta.icon}
                title={s.meta.label}
                value={formatAmount(s.amount)}
                caption={`${s.penalized} pénalisée(s) / ${s.count}`}
                share={summary.amount > 0 ? s.amount / summary.amount : 0}
                active={sheet === s.meta.key}
                onSelect={() => setSheet(s.meta.key)}
              />
            ))}
          </div>

          <div className={styles.registerToolbar}>
            <div>
              <p className={styles.toolbarEyebrow}>Registre · {periodLabel(data.mois)}</p>
              <h2 className={styles.toolbarTitle}>
                {entityName}
                {partner && (
                  <button type="button" className={styles.clearPartner} onClick={() => setPartner(null)}>
                    Retirer le filtre ×
                  </button>
                )}
              </h2>
              <p className={styles.toolbarCount}>{registerLines.length.toLocaleString('fr-FR')} ligne(s) affichée(s)</p>
            </div>
            <div className={styles.toolbarControls}>
              <SegmentedControl value={scope} options={SCOPE_OPTIONS} onChange={setScope} label="Lignes affichées" />
              <SearchField value={query} onChange={setQuery} label="Rechercher une intervention" placeholder="ID intervention ou KYN" width="260px" />
            </div>
          </div>

          {registerLines.length === 0 ? (
            <div className={styles.stateBlock}>
              <EmptyState
                compact
                icon="checkShield"
                title={query ? 'Aucun résultat' : 'Aucune pénalité'}
                hint={query ? 'Aucune intervention ne correspond à cette recherche.' : 'Rien n’impacte la facturation pour ces filtres.'}
              />
            </div>
          ) : (
            <PenaltyRegisterTable lines={registerLines} maxAmount={summary.maxAmount} showPartner={isAdmin && !partner} resetKey={resetKey} />
          )}
        </div>
      )}
    </PageFrame>
  );
}
