'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { deposerContestation, getErreurs, validerErreur } from '@/services/apiService';
import type { ErreurResponseDTO } from '@/types/api';
import { useAuth } from '@/context/AuthContext';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import SearchField from '@/components/ui/SearchField/SearchField';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import StatusPill from '@/components/ui/StatusPill/StatusPill';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import BlockingOverlay from '@/components/ui/BlockingOverlay/BlockingOverlay';
import LuxeTableShell from '@/components/ui/LuxeTable/LuxeTableShell';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import SpotlightCard from '@/components/animations/SpotlightCard/SpotlightCard';
import FoilRibbonCard from '@/components/cards/FoilRibbonCard/FoilRibbonCard';
import PorcelainSapphireCard from '@/components/cards/PorcelainSapphireCard/PorcelainSapphireCard';
import OnyxSpotlightCard from '@/components/cards/OnyxSpotlightCard/OnyxSpotlightCard';
import { currentMonth, currentYear, formatDate, formatPenalty, MONTH_OPTIONS_WITH_ALL, YEAR_OPTIONS_WITH_ALL } from '@/lib/format';
import { usePagedList } from '@/lib/usePagedList';
import { exportErreurs, parseDecisionsFile, type ContestQueueItem } from './_lib/erreursExcel';
import ExportColumnsDialog from './_components/ExportColumnsDialog/ExportColumnsDialog';
import ProofWizardDialog from './_components/ProofWizardDialog/ProofWizardDialog';
import tableStyles from '@/components/ui/LuxeTable/LuxeTable.module.css';
import styles from './ErreursPage.module.css';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tous les statuts' },
  { value: 'A_TRAITER', label: 'À traiter' },
  { value: 'CONTESTE', label: "En cours d'arbitrage" },
  { value: 'VALIDE', label: 'Validées par vos soins' },
  { value: 'ACCEPTE', label: 'Contestation acceptée' },
  { value: 'REFUSE', label: 'Contestation refusée' },
];

const isOpen = (e: ErreurResponseDTO) => e.statut === 'NOUVEAU' || e.statut === 'A_ANALYSER';
const DAY = 86_400_000;

export default function ErreursPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [erreurs, setErreurs] = useState<ErreurResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [batch, setBatch] = useState<{ contest: ContestQueueItem[]; validate: number[] } | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchErreurs = useCallback(async () => {
    if (!user) return;
    if (!user.partenaireId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setErreurs(await getErreurs(user.partenaireId, month, year));
    } catch {
      toast.error('Registre indisponible');
    } finally {
      setLoading(false);
    }
  }, [user, month, year, toast]);

  useEffect(() => {
    fetchErreurs();
  }, [fetchErreurs]);

  const filtered = useMemo(() => {
    const terms = search.toLowerCase().split(/[\s,]+/).filter(Boolean);
    return erreurs.filter((row) => {
      if (terms.length > 0 && !terms.some((term) => row.dossierReference?.toLowerCase().includes(term))) return false;
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'A_TRAITER') return isOpen(row);
      if (statusFilter === 'VALIDE') return row.statut === 'CONFIRME';
      return row.statut === statusFilter;
    });
  }, [erreurs, search, statusFilter]);

  const { page, setPage, pageSize, setPageSize, pageItems, totalItems } = usePagedList(filtered, 10, `${month}|${year}|${statusFilter}|${search}`);

  const stats = useMemo(() => {
    const now = Date.now();
    const open = filtered.filter(isOpen);
    return {
      impact: filtered.reduce((sum, e) => sum + Math.abs(e.impactEstime || 0), 0),
      open: open.length,
      urgent: open.filter((e) => {
        const left = new Date(e.echeanceContestation).getTime() - now;
        return left > 0 && left < 2 * DAY;
      }).length,
    };
  }, [filtered]);

  const submitBatch = async (contest: ContestQueueItem[], validate: number[]) => {
    const total = contest.length + validate.length;
    let done = 0;
    let failed = 0;
    setProgress({ done, total });
    for (const id of validate) {
      try {
        await validerErreur(id);
      } catch {
        failed++;
      }
      setProgress({ done: ++done, total });
    }
    for (const item of contest) {
      try {
        await deposerContestation(item.erreurId, 'AUTRE', item.analyse, item.photoFile);
      } catch {
        failed++;
      }
      setProgress({ done: ++done, total });
    }
    setProgress(null);
    if (failed === 0) toast.success('Traitement terminé', `${contest.length} contestation(s) et ${validate.length} validation(s) enregistrées.`);
    else toast.error('Traitement partiel', `${total - failed} opération(s) réussie(s), ${failed} en échec.`);
    fetchErreurs();
  };

  const handleImport = async (file: File) => {
    const parsed = await parseDecisionsFile(file, erreurs).catch(() => null);
    if (!parsed) {
      toast.error('Fichier illisible', "Utilisez le fichier généré par « Exporter l'analyse ».");
      return;
    }
    const { contestQueue, validateQueue } = parsed;
    if (contestQueue.length === 0 && validateQueue.length === 0) {
      toast.info('Aucune action trouvée', 'Indiquez CONTESTER ou VALIDER pour des dossiers encore ouverts.');
      return;
    }
    if (contestQueue.some((item) => item.needsPhoto)) setBatch({ contest: contestQueue, validate: validateQueue });
    else submitBatch(contestQueue, validateQueue);
  };

  const proofItems = batch?.contest.filter((item) => item.needsPhoto) ?? [];

  return (
    <PageFrame>
      <BlockingOverlay open={progress !== null} title="Traitement par lot" message="Contestations et validations sont transmises une à une." progress={progress ?? undefined} />

      <PageHeader eyebrow="Portail qualité" title="Registre des erreurs" subtitle="Consultez, validez ou contestez les écarts détectés sur vos interventions.">
        <div className={styles.headerActions}>
          <LuxeButton variant="outline" icon="download" onClick={() => setExportOpen(true)} disabled={filtered.length === 0}>
            Exporter l&apos;analyse
          </LuxeButton>
          <LuxeButton variant="onyx" icon="upload" onClick={() => fileInputRef.current?.click()}>
            Importer mes réponses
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
          <OnyxSpotlightCard label="Impact financier" value={formatPenalty(stats.impact)} caption={`${filtered.length} erreur(s) dans la sélection`} icon={<LuxeIcon name="money" />} />
        </SpotlightCard>
        <SpotlightCard delayIndex={2}>
          <FoilRibbonCard label="À traiter" value={String(stats.open)} icon={<LuxeIcon name="clock" />} tone="amber" footnote="À valider ou contester" />
        </SpotlightCard>
        <SpotlightCard delayIndex={3}>
          <PorcelainSapphireCard
            label="Échéance < 48 h"
            value={String(stats.urgent)}
            icon={<LuxeIcon name="alert" />}
            tone={stats.urgent > 0 ? 'ruby' : 'emerald'}
            chip={stats.urgent > 0 ? 'Urgent' : undefined}
            footnote="Délai de contestation bientôt écoulé"
          />
        </SpotlightCard>
      </div>

      <LuxeTableShell
        loading={loading}
        isEmpty={filtered.length === 0}
        emptyIcon="checkShield"
        emptyTitle="Aucune erreur"
        emptyHint="Aucune anomalie ne correspond à ces filtres."
        toolbar={
          <>
            <SearchField value={search} onChange={setSearch} label="Rechercher un dossier" placeholder="EPS-001, EPS-002…" width="300px" />
            <FilterCluster>
              <GoldSelect value={statusFilter} options={STATUS_OPTIONS} onChange={setStatusFilter} width="200px" label="Statut" />
              <GoldSelect value={month} options={MONTH_OPTIONS_WITH_ALL} onChange={setMonth} width="150px" label="Mois" />
              <GoldSelect value={year} options={YEAR_OPTIONS_WITH_ALL} onChange={setYear} width="150px" label="Année" />
            </FilterCluster>
          </>
        }
        footer={
          <PaginationBar page={page} pageSize={pageSize} totalItems={totalItems} onPageChange={setPage} pageSizeOptions={[10, 25, 50]} onPageSizeChange={setPageSize} />
        }
      >
        <table className={tableStyles.luxeTable}>
          <thead>
            <tr>
              <th>Dossier</th>
              <th>Détection</th>
              <th>Technicien</th>
              <th>Erreur</th>
              <th>Impact</th>
              <th>Échéance</th>
              <th>Statut</th>
              <th className={tableStyles.alignRight}>Fiche</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((erreur) => {
              const expired = Date.now() > new Date(erreur.echeanceContestation).getTime();
              return (
                <tr key={erreur.id}>
                  <td><span className={tableStyles.cellReference}>{erreur.dossierReference}</span></td>
                  <td className={tableStyles.cellMuted}>{formatDate(erreur.dateDetection)}</td>
                  <td className={tableStyles.cellStrong}>{erreur.technicienNomComplet}</td>
                  <td className={`${tableStyles.cellMuted} ${tableStyles.cellClamp}`} title={erreur.regleDescription}>{erreur.regleDescription}</td>
                  <td className={tableStyles.cellAmount}>{formatPenalty(erreur.impactEstime)}</td>
                  <td>
                    <span className={`${styles.deadline} ${expired ? styles.deadlineExpired : ''}`}>
                      <LuxeIcon name={expired ? 'lock' : 'clock'} size={13} />
                      {formatDate(erreur.echeanceContestation)}
                    </span>
                  </td>
                  <td><StatusPill status={erreur.statut} /></td>
                  <td>
                    <div className={tableStyles.actionGroup}>
                      <LuxeButton size="sm" variant="quiet" iconRight="arrowRight" href={`/erreurs/${erreur.id}`}>
                        Ouvrir
                      </LuxeButton>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </LuxeTableShell>

      <ExportColumnsDialog
        open={exportOpen}
        rowCount={filtered.length}
        onClose={() => setExportOpen(false)}
        onExport={(columns) => {
          exportErreurs(filtered, columns, month, year);
          setExportOpen(false);
        }}
      />

      <ProofWizardDialog
        open={batch !== null}
        items={proofItems}
        onCancel={() => setBatch(null)}
        onComplete={(photos) => {
          if (!batch) return;
          const contest = batch.contest.map((item) => ({ ...item, photoFile: photos.get(item.erreurId) ?? null }));
          const validate = batch.validate;
          setBatch(null);
          submitBatch(contest, validate);
        }}
      />
    </PageFrame>
  );
}
