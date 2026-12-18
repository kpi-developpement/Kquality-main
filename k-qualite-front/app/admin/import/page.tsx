'use client';

import { useState } from 'react';
import { purgeData } from '@/services/apiService';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import ConfirmDialog from '@/components/ui/ConfirmDialog/ConfirmDialog';
import BlockingOverlay from '@/components/ui/BlockingOverlay/BlockingOverlay';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import SpotlightCard from '@/components/animations/SpotlightCard/SpotlightCard';
import UploadSourceCard from '@/components/cards/UploadSourceCard/UploadSourceCard';
import DangerZoneCard from '@/components/cards/DangerZoneCard/DangerZoneCard';
import ImportReceiptCard from '@/components/cards/ImportReceiptCard/ImportReceiptCard';
import { currentMonth, currentYear, monthLabel, MONTH_OPTIONS, YEAR_OPTIONS } from '@/lib/format';
import { IMPORT_GROUPS, PURGE_OPTIONS, type ImportSource, type ImportSummary } from './_lib/importSources';
import styles from './ImportPage.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

export default function AdminImportPage() {
  const toast = useToast();
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ title: string; data: ImportSummary } | null>(null);
  const [purgeTarget, setPurgeTarget] = useState('ALL');
  const [purgeDialogOpen, setPurgeDialogOpen] = useState(false);

  const periodLabel = `${monthLabel(month)} ${year}`;
  const purgeLabel = PURGE_OPTIONS.find((o) => o.value === purgeTarget)?.label ?? purgeTarget;

  const runImport = async (source: ImportSource, file: File) => {
    setBusyMessage(`Extraction et distribution : ${source.title} (${file.name})`);
    setReceipt(null);
    try {
      const response = await source.run(file, month, year);
      setReceipt({ title: source.title, data: response.data });
      toast.success('Import terminé', `${source.title} · ${periodLabel}`);
    } catch (error) {
      toast.error(`Import refusé : ${source.title}`, error instanceof Error ? error.message : undefined);
    } finally {
      setBusyMessage(null);
    }
  };

  const runPurge = async () => {
    setPurgeDialogOpen(false);
    setBusyMessage(`Purge des données : ${purgeLabel} (${periodLabel})`);
    setReceipt(null);
    try {
      await purgeData(purgeTarget, month, year);
      toast.success('Données purgées', `${purgeLabel} · ${periodLabel}`);
    } catch (error) {
      toast.error('Purge impossible', error instanceof Error ? error.message : undefined);
    } finally {
      setBusyMessage(null);
    }
  };

  let cardIndex = 0;

  return (
    <PageFrame>
      <BlockingOverlay open={busyMessage !== null} title="Opération en cours" message={busyMessage ?? undefined} />

      <PageHeader
        eyebrow="Data dispatcher"
        title="Moteur d'importation"
        subtitle="Déposez vos rapports Excel ou CSV : chaque ligne est distribuée au bon partenaire grâce au matricule KYN."
      >
        <FilterCluster label="Période cible">
          <GoldSelect value={month} options={MONTH_OPTIONS} onChange={setMonth} width="150px" label="Mois" />
          <GoldSelect value={year} options={YEAR_OPTIONS} onChange={setYear} width="110px" label="Année" />
        </FilterCluster>
      </PageHeader>

      {receipt && (
        <div className={styles.receiptSlot}>
          <ImportReceiptCard
            title={receipt.title}
            subtitle={periodLabel}
            onDismiss={() => setReceipt(null)}
            lines={[
              { label: 'Lignes analysées', value: receipt.data.totalLignes.toLocaleString('fr-FR'), tone: 'ink' },
              { label: 'Insérées et distribuées', value: receipt.data.lignesInserees.toLocaleString('fr-FR'), tone: 'emerald' },
              {
                label: 'Rejetées (matricule KYN introuvable)',
                value: receipt.data.lignesRejetees.toLocaleString('fr-FR'),
                tone: receipt.data.lignesRejetees > 0 ? 'ruby' : 'ink',
              },
            ]}
          />
        </div>
      )}

      {IMPORT_GROUPS.map((group) => (
        <section key={group.key} className={styles.importGroup}>
          <header className={styles.groupHeader}>
            <span className={styles.groupEyebrow}>{group.eyebrow}</span>
            <h2 className={styles.groupTitle}>{typeof group.title === 'string' ? <LivingText text={group.title} /> : group.title}</h2>
            <span className={styles.groupRule} aria-hidden="true" />
          </header>
          <div className={styles.sourceGrid}>
            {group.sources.map((source) => (
              <SpotlightCard key={source.key} delayIndex={++cardIndex} maxTilt={4}>
                <UploadSourceCard
                  icon={source.icon}
                  title={source.title}
                  hint={source.hint}
                  tone={source.tone}
                  accept={source.accept}
                  disabled={busyMessage !== null}
                  onFile={(file) => runImport(source, file)}
                />
              </SpotlightCard>
            ))}
          </div>
        </section>
      ))}

      <DangerZoneCard
        title="Zone de purge"
        description={
          <>
            Supprime définitivement les données importées pour <strong>{periodLabel}</strong>, afin de réimporter un fichier corrigé.
          </>
        }
      >
        <GoldSelect value={purgeTarget} options={PURGE_OPTIONS} onChange={setPurgeTarget} width="240px" label="Données à purger" />
        <LuxeButton variant="danger" icon="trash" onClick={() => setPurgeDialogOpen(true)}>
          Purger
        </LuxeButton>
      </DangerZoneCard>

      <ConfirmDialog
        open={purgeDialogOpen}
        tone="ruby"
        icon="trash"
        title={purgeTarget === 'ALL' ? 'Tout supprimer pour cette période ?' : `Purger « ${purgeLabel} » ?`}
        message={
          purgeTarget === 'ALL' ? (
            <>Toutes les données de <strong>{periodLabel}</strong> seront supprimées définitivement. Cette action est irréversible.</>
          ) : (
            <>Les données <strong>{purgeLabel}</strong> de <strong>{periodLabel}</strong> seront supprimées définitivement.</>
          )
        }
        confirmLabel={purgeTarget === 'ALL' ? 'Tout supprimer' : 'Purger'}
        onConfirm={runPurge}
        onCancel={() => setPurgeDialogOpen(false)}
      />
    </PageFrame>
  );
}
