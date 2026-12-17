'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { contesterCqData, getCqDataByPartenaire } from '@/services/apiService';
import type { CqDataDTO } from '@/types/api';
import { useAuth } from '@/context/AuthContext';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeDialog from '@/components/ui/LuxeDialog/LuxeDialog';
import LuxeField from '@/components/ui/LuxeField/LuxeField';
import StatusPill from '@/components/ui/StatusPill/StatusPill';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import LuxeTableShell from '@/components/ui/LuxeTable/LuxeTableShell';
import LifecycleTimeline, { type LifecycleStep } from '@/components/ui/LifecycleTimeline/LifecycleTimeline';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import SheetSelectorCard, { SHEET_FINISHES } from '@/components/cards/SheetSelectorCard/SheetSelectorCard';
import { CQ_SHEETS, findSheet, type CqSheetId } from '@/lib/cqSheets';
import { currentMonth, currentYear, formatDateTime, formatPenalty, monthLabel, MONTH_OPTIONS, YEAR_OPTIONS } from '@/lib/format';
import { usePagedList } from '@/lib/usePagedList';
import fieldStyles from '@/components/ui/LuxeField/LuxeField.module.css';
import tableStyles from '@/components/ui/LuxeTable/LuxeTable.module.css';
import styles from './CqDetailsPage.module.css';

const isContestable = (row: CqDataDTO) => !row.statutContestation || row.statutContestation === 'NON_CONTESTE';

function lifecycleOf(row: CqDataDTO, sheetTitle: string, fallbackPeriod: string): LifecycleStep[] {
  const steps: LifecycleStep[] = [
    {
      key: 'detection',
      tone: 'gold',
      icon: 'zap',
      date: `Facturation ${row.anMois || fallbackPeriod}`,
      title: `Anomalie détectée · ${sheetTitle}`,
      body: <>Impact estimé : <strong>{formatPenalty(row.mtSst)}</strong></>,
    },
  ];
  if (row.statutContestation && row.statutContestation !== 'NON_CONTESTE') {
    steps.push({
      key: 'contestation',
      tone: 'amber',
      icon: 'send',
      date: row.dateContestation ? formatDateTime(row.dateContestation) : 'Date inconnue',
      title: 'Contestation soumise',
      body: row.motifContestation ? `« ${row.motifContestation} »` : undefined,
    });
  }
  if (row.statutContestation === 'ACCEPTE' || row.statutContestation === 'REFUSE') {
    const accepted = row.statutContestation === 'ACCEPTE';
    steps.push({
      key: 'decision',
      tone: accepted ? 'emerald' : 'ruby',
      icon: accepted ? 'checkCircle' : 'octagonX',
      date: "Décision du centre d'arbitrage",
      title: accepted ? 'Contestation acceptée · pénalité annulée' : 'Contestation refusée · pénalité maintenue',
      body: row.reponseAdmin ? `« ${row.reponseAdmin} »` : "Aucun commentaire de l'arbitre.",
    });
  }
  return steps;
}

export default function CqDetailsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [activeSheet, setActiveSheet] = useState<CqSheetId>(CQ_SHEETS[0].id);
  const [rows, setRows] = useState<CqDataDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [rowToContest, setRowToContest] = useState<CqDataDTO | null>(null);
  const [rowToInspect, setRowToInspect] = useState<CqDataDTO | null>(null);
  const [motif, setMotif] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRows = useCallback(() => {
    if (!user) return () => {};
    if (!user.partenaireId) {
      setLoading(false);
      return () => {};
    }
    let cancelled = false;
    setLoading(true);
    getCqDataByPartenaire(user.partenaireId, activeSheet, month, year)
      .then((data) => !cancelled && setRows(data))
      .catch(() => !cancelled && toast.error('Données indisponibles'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [user, activeSheet, month, year, toast]);

  useEffect(() => fetchRows(), [fetchRows]);

  const { page, setPage, pageSize, pageItems, totalItems } = usePagedList(rows, 10, `${activeSheet}|${month}|${year}`);

  const totalMtSst = useMemo(() => rows.reduce((sum, row) => sum + (row.mtSst || 0), 0), [rows]);
  const sheet = findSheet(activeSheet);
  const showMonthColumn = activeSheet === 'Audits tech' || activeSheet === 'Check-voisinage';
  const periodLabel = `${monthLabel(month)} ${year}`;

  const submitContestation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rowToContest) return;
    setSubmitting(true);
    try {
      await contesterCqData(rowToContest.id, motif);
      toast.success('Contestation envoyée', `Référence ${rowToContest.reference}`);
      setRowToContest(null);
      setMotif('');
      fetchRows();
    } catch (error) {
      toast.error('Envoi impossible', error instanceof Error ? error.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageFrame>
      <PageHeader eyebrow="Portail qualité" title="Détails CQ" subtitle="Historique ligne à ligne des anomalies qui impactent votre MT SST.">
        <FilterCluster label="Période">
          <GoldSelect value={month} options={MONTH_OPTIONS} onChange={setMonth} width="150px" label="Mois" />
          <GoldSelect value={year} options={YEAR_OPTIONS} onChange={setYear} width="110px" label="Année" />
        </FilterCluster>
      </PageHeader>

      <div className={styles.sheetGrid} role="tablist" aria-label="Feuilles CQ">
        {CQ_SHEETS.map((s, sheetIndex) => (
          <SheetSelectorCard
            key={s.id}
            finish={SHEET_FINISHES[sheetIndex % SHEET_FINISHES.length]}
            icon={s.icon}
            title={s.title}
            tone={s.tone}
            caption={s.id === activeSheet ? (loading ? 'Chargement…' : `${rows.length} ligne(s) · ${formatPenalty(totalMtSst)}`) : 'Afficher cette feuille'}
            active={s.id === activeSheet}
            onSelect={() => setActiveSheet(s.id)}
          />
        ))}
      </div>

      <LuxeTableShell
        loading={loading}
        isEmpty={rows.length === 0}
        emptyIcon="checkShield"
        emptyTitle="Aucune anomalie"
        emptyHint={`Rien à signaler sur « ${sheet.title} » pour ${periodLabel}.`}
        toolbar={
          <>
            <p className={styles.toolbarTitle}>{sheet.title} · {periodLabel}</p>
            {totalMtSst > 0 && <span className={styles.totalChip}>Total : {formatPenalty(totalMtSst)}</span>}
          </>
        }
        footer={<PaginationBar page={page} pageSize={pageSize} totalItems={totalItems} onPageChange={setPage} />}
      >
        <table className={tableStyles.luxeTable}>
          <thead>
            <tr>
              {showMonthColumn && <th>Mois</th>}
              <th>{sheet.referenceLabel}</th>
              {sheet.metricLabel && <th>{sheet.metricLabel}</th>}
              {sheet.showDepartement && <th>Département</th>}
              <th>Impact (MT SST)</th>
              <th>KYN</th>
              <th>Statut</th>
              <th className={tableStyles.alignRight}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((row) => (
              <tr key={row.id}>
                {showMonthColumn && <td className={tableStyles.cellMuted}>{row.anMois}</td>}
                <td><span className={tableStyles.cellReference}>{row.reference}</span></td>
                {sheet.metricLabel && <td className={tableStyles.cellNumber}>{row.valeurMetrique}</td>}
                {sheet.showDepartement && <td className={tableStyles.cellMuted}>DPT {row.departement}</td>}
                <td className={tableStyles.cellAmount}>{formatPenalty(row.mtSst)}</td>
                <td><span className={`${tableStyles.tagChip} ${tableStyles.tagChipInk}`}>{row.kyn}</span></td>
                <td><StatusPill status={row.statutContestation || 'NON_CONTESTE'} /></td>
                <td>
                  <div className={tableStyles.actionGroup}>
                    {isContestable(row) && (
                      <LuxeButton
                        size="sm"
                        variant="gold"
                        icon="scale"
                        onClick={() => {
                          setMotif('');
                          setRowToContest(row);
                        }}
                      >
                        Contester
                      </LuxeButton>
                    )}
                    <LuxeButton size="sm" variant="outline" icon="clock" onClick={() => setRowToInspect(row)}>
                      Historique
                    </LuxeButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </LuxeTableShell>

      <LuxeDialog
        open={rowToContest !== null}
        onClose={() => setRowToContest(null)}
        dismissible={!submitting}
        icon="scale"
        eyebrow="Contestation"
        title="Contester la pénalité"
        description={rowToContest && <>Référence <strong>{rowToContest.reference}</strong> · {formatPenalty(rowToContest.mtSst)}</>}
        footer={
          <>
            <LuxeButton variant="outline" onClick={() => setRowToContest(null)} disabled={submitting}>Annuler</LuxeButton>
            <LuxeButton type="submit" form="cq-contest-form" icon="send" loading={submitting} disabled={!motif.trim()}>
              Envoyer la contestation
            </LuxeButton>
          </>
        }
      >
        <form id="cq-contest-form" onSubmit={submitContestation}>
          <LuxeField label="Motif de la contestation" required hint="Expliquez précisément pourquoi cette pénalité n'est pas justifiée.">
            <textarea className={fieldStyles.fieldTextarea} required rows={5} value={motif} onChange={(e) => setMotif(e.target.value)} />
          </LuxeField>
        </form>
      </LuxeDialog>

      <LuxeDialog
        open={rowToInspect !== null}
        onClose={() => setRowToInspect(null)}
        icon="clock"
        eyebrow={rowToInspect?.reference}
        title="Cycle de vie de l'anomalie"
        footer={<LuxeButton variant="outline" onClick={() => setRowToInspect(null)}>Fermer</LuxeButton>}
      >
        {rowToInspect && <LifecycleTimeline steps={lifecycleOf(rowToInspect, sheet.title, `${month}/${year}`)} />}
      </LuxeDialog>
    </PageFrame>
  );
}
