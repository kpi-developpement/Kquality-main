'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAllContestations, traiterContestation } from '@/services/apiService';
import type { ContestationResponseDTO } from '@/types/api';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import StatusPill from '@/components/ui/StatusPill/StatusPill';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import ConfirmDialog from '@/components/ui/ConfirmDialog/ConfirmDialog';
import BlockingOverlay from '@/components/ui/BlockingOverlay/BlockingOverlay';
import LuxeTableShell from '@/components/ui/LuxeTable/LuxeTableShell';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import SpotlightCard from '@/components/animations/SpotlightCard/SpotlightCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import FoilRibbonCard from '@/components/cards/FoilRibbonCard/FoilRibbonCard';
import TicketStubCard from '@/components/cards/TicketStubCard/TicketStubCard';
import OnyxSpotlightCard from '@/components/cards/OnyxSpotlightCard/OnyxSpotlightCard';
import { formatEuro, humanize, monogram } from '@/lib/format';
import { usePagedList } from '@/lib/usePagedList';
import { exportArbitrage, readArbitrageDecisions } from './_lib/arbitrageExcel';
import tableStyles from '@/components/ui/LuxeTable/LuxeTable.module.css';
import styles from './ArbitragePage.module.css';

const TYPE_OPTIONS = [
  { value: 'ALL', label: 'Tous les types' },
  { value: 'ERREUR', label: 'Erreurs classiques' },
  { value: 'PENALITE_CQ', label: 'Pénalités CQ' },
];

const STATUT_OPTIONS = [
  { value: 'ALL', label: 'Tous les statuts' },
  { value: 'EN_ATTENTE', label: 'En attente' },
  { value: 'ACCEPTE', label: 'Acceptées' },
  { value: 'REFUSE', label: 'Refusées' },
];

interface PendingDecision {
  contestation: ContestationResponseDTO;
  accepter: boolean;
}

export default function AdminArbitragePage() {
  const toast = useToast();
  const [contestations, setContestations] = useState<ContestationResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatut, setFilterStatut] = useState('EN_ATTENTE');
  const [pendingDecision, setPendingDecision] = useState<PendingDecision | null>(null);
  const [deciding, setDeciding] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchContestations = useCallback(async () => {
    try {
      setContestations(await getAllContestations());
    } catch {
      toast.error('Chargement impossible', "La liste des contestations n'a pas pu être récupérée.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchContestations();
  }, [fetchContestations]);

  const filtered = useMemo(
    () =>
      contestations.filter(
        (c) => (filterType === 'ALL' || c.type === filterType) && (filterStatut === 'ALL' || c.statut === filterStatut)
      ),
    [contestations, filterType, filterStatut]
  );

  const { page, setPage, pageSize, pageItems, totalItems } = usePagedList(filtered, 8, `${filterType}|${filterStatut}`);

  const stats = useMemo(() => {
    const pending = contestations.filter((c) => c.statut === 'EN_ATTENTE');
    return {
      pending: pending.length,
      blocked: pending.reduce((sum, c) => sum + (c.impactEstime || 0), 0),
      accepted: contestations.filter((c) => c.statut === 'ACCEPTE').length,
      refused: contestations.filter((c) => c.statut === 'REFUSE').length,
    };
  }, [contestations]);

  const confirmDecision = async (commentaire: string) => {
    if (!pendingDecision) return;
    const { contestation, accepter } = pendingDecision;
    setDeciding(true);
    try {
      await traiterContestation(contestation.type, contestation.id, accepter, commentaire);
      toast.success(accepter ? 'Contestation acceptée' : 'Contestation refusée', `Dossier ${contestation.dossierReference}`);
      setPendingDecision(null);
      fetchContestations();
    } catch {
      toast.error('Traitement impossible', 'Réessayez dans un instant.');
    } finally {
      setDeciding(false);
    }
  };

  const handleImport = async (file: File) => {
    const decisions = await readArbitrageDecisions(file).catch(() => null);
    if (!decisions) {
      toast.error('Fichier illisible', 'Utilisez un fichier exporté depuis cette page.');
      return;
    }
    if (decisions.length === 0) {
      toast.info('Aucune décision trouvée', 'Renseignez ACCEPTER ou REFUSER dans la colonne Décision.');
      return;
    }

    let success = 0;
    setBatchProgress({ done: 0, total: decisions.length });
    for (const [index, decision] of decisions.entries()) {
      try {
        await traiterContestation(decision.type, decision.id, decision.accepter, decision.commentaire);
        success++;
      } catch {
        /* comptabilisé comme échec */
      }
      setBatchProgress({ done: index + 1, total: decisions.length });
    }
    setBatchProgress(null);

    const failed = decisions.length - success;
    if (failed === 0) toast.success('Arbitrage par lot terminé', `${success} décision(s) enregistrée(s).`);
    else toast.error('Arbitrage partiel', `${success} enregistrée(s), ${failed} en échec.`);
    fetchContestations();
  };

  return (
    <PageFrame>
      <BlockingOverlay
        open={batchProgress !== null}
        title="Arbitrage par lot"
        message="Vos décisions sont enregistrées une à une."
        progress={batchProgress ?? undefined}
      />

      <PageHeader eyebrow="Centre d'arbitrage" title="Contestations" subtitle="Tranchez les réclamations des partenaires avant la clôture mensuelle.">
        <div className={styles.headerActions}>
          <LuxeButton variant="outline" icon="download" onClick={() => exportArbitrage(filtered)} disabled={filtered.length === 0}>
            Exporter la sélection
          </LuxeButton>
          <LuxeButton variant="onyx" icon="upload" onClick={() => fileInputRef.current?.click()}>
            Importer des décisions
          </LuxeButton>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImport(file);
              e.target.value = '';
            }}
          />
        </div>
      </PageHeader>

      <div className={styles.kpiGrid}>
        <SpotlightCard delayIndex={1}>
          <OnyxSpotlightCard label="Impact financier bloqué" value={formatEuro(stats.blocked)} caption="Montant des dossiers en attente" icon={<LuxeIcon name="lock" />} />
        </SpotlightCard>
        <SpotlightCard delayIndex={2}>
          <TicketStubCard label="En attente" value={String(stats.pending)} icon={<LuxeIcon name="clock" />} tone="amber" chip={stats.pending > 0 ? 'À traiter' : undefined} footnote="Dossiers à arbitrer" />
        </SpotlightCard>
        <SpotlightCard delayIndex={3}>
          <EngravedMedallionCard label="Acceptées" value={String(stats.accepted)} icon={<LuxeIcon name="checkCircle" />} tone="emerald" footnote="Pénalités annulées" />
        </SpotlightCard>
        <SpotlightCard delayIndex={4}>
          <FoilRibbonCard label="Refusées" value={String(stats.refused)} icon={<LuxeIcon name="octagonX" />} tone="ruby" footnote="Pénalités maintenues" />
        </SpotlightCard>
      </div>

      <LuxeTableShell
        loading={loading}
        isEmpty={filtered.length === 0}
        emptyIcon="scale"
        emptyTitle="Aucune contestation"
        emptyHint="Rien ne correspond à ces filtres. Changez le type ou le statut."
        toolbar={
          <>
            <p className={styles.toolbarTitle}>
              Registre d&apos;arbitrage <span>{filtered.length}</span>
            </p>
            <FilterCluster>
              <GoldSelect value={filterType} options={TYPE_OPTIONS} onChange={setFilterType} width="190px" label="Type" />
              <GoldSelect value={filterStatut} options={STATUT_OPTIONS} onChange={setFilterStatut} width="170px" label="Statut" />
            </FilterCluster>
          </>
        }
        footer={<PaginationBar page={page} pageSize={pageSize} totalItems={totalItems} onPageChange={setPage} />}
      >
        <table className={tableStyles.luxeTable}>
          <thead>
            <tr>
              <th>Partenaire</th>
              <th>Type</th>
              <th>Dossier</th>
              <th>Motif</th>
              <th>Argumentaire</th>
              <th>Impact</th>
              <th>Statut</th>
              <th className={tableStyles.alignRight}>Arbitrage</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((c) => (
              <tr key={`${c.type}-${c.id}`}>
                <td>
                  <span className={tableStyles.partnerCell}>
                    <span className={tableStyles.partnerMonogram}>{monogram(c.partenaireNom)}</span>
                    {c.partenaireNom}
                  </span>
                </td>
                <td>
                  <span className={`${tableStyles.tagChip} ${c.type === 'ERREUR' ? tableStyles.tagChipGold : tableStyles.tagChipInk}`}>
                    {c.type === 'ERREUR' ? 'Erreur' : 'Pénalité CQ'}
                  </span>
                </td>
                <td><span className={tableStyles.cellReference}>{c.dossierReference}</span></td>
                <td className={tableStyles.cellMuted}>{humanize(c.motif)}</td>
                <td className={`${tableStyles.cellMuted} ${tableStyles.cellClamp}`} title={c.commentaire}>{c.commentaire || '—'}</td>
                <td className={tableStyles.cellAmount}>{formatEuro(c.impactEstime)}</td>
                <td><StatusPill status={c.statut} /></td>
                <td>
                  {c.statut === 'EN_ATTENTE' ? (
                    <div className={tableStyles.actionGroup}>
                      <LuxeButton size="sm" variant="success" icon="check" onClick={() => setPendingDecision({ contestation: c, accepter: true })}>
                        Accepter
                      </LuxeButton>
                      <LuxeButton size="sm" variant="outline" icon="close" onClick={() => setPendingDecision({ contestation: c, accepter: false })}>
                        Refuser
                      </LuxeButton>
                    </div>
                  ) : (
                    <p className={styles.adminReply} title={c.reponseAdmin}>{c.reponseAdmin ? `« ${c.reponseAdmin} »` : '—'}</p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </LuxeTableShell>

      <ConfirmDialog
        open={pendingDecision !== null}
        tone={pendingDecision?.accepter ? 'emerald' : 'ruby'}
        icon={pendingDecision?.accepter ? 'checkShield' : 'octagonX'}
        title={pendingDecision?.accepter ? 'Accepter la contestation' : 'Refuser la contestation'}
        message={
          pendingDecision && (
            <>
              Dossier <strong>{pendingDecision.contestation.dossierReference}</strong> · {pendingDecision.contestation.partenaireNom} ·{' '}
              {formatEuro(pendingDecision.contestation.impactEstime)}.{' '}
              {pendingDecision.accepter ? 'La pénalité sera annulée.' : 'La pénalité sera maintenue.'}
            </>
          )
        }
        commentLabel="Commentaire pour le partenaire"
        confirmLabel={pendingDecision?.accepter ? 'Accepter' : 'Refuser'}
        busy={deciding}
        onConfirm={confirmDecision}
        onCancel={() => setPendingDecision(null)}
      />
    </PageFrame>
  );
}
