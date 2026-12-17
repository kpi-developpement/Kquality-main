'use client';

import { useEffect, useMemo, useState } from 'react';
import { getAdminErreurs, getAdminPartenaires } from '@/services/apiService';
import type { ErreurResponseDTO, PartenaireDTO } from '@/types/api';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import FilterCluster from '@/components/ui/FilterCluster/FilterCluster';
import GoldSelect from '@/components/ui/GoldSelect/GoldSelect';
import SearchField from '@/components/ui/SearchField/SearchField';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import StatusPill from '@/components/ui/StatusPill/StatusPill';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import LuxeTableShell from '@/components/ui/LuxeTable/LuxeTableShell';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import TiltHoverCard from '@/components/animations/TiltHoverCard/TiltHoverCard';
import PorcelainSapphireCard from '@/components/cards/PorcelainSapphireCard/PorcelainSapphireCard';
import TicketStubCard from '@/components/cards/TicketStubCard/TicketStubCard';
import OnyxSpotlightCard from '@/components/cards/OnyxSpotlightCard/OnyxSpotlightCard';
import ProgressRingCard from '@/components/cards/ProgressRingCard/ProgressRingCard';
import {
  currentMonth,
  currentYear,
  formatDate,
  formatPenalty,
  monogram,
  MONTH_OPTIONS_WITH_ALL,
  YEAR_OPTIONS_WITH_ALL,
} from '@/lib/format';
import { usePagedList } from '@/lib/usePagedList';
import tableStyles from '@/components/ui/LuxeTable/LuxeTable.module.css';
import styles from './AdminErreursPage.module.css';

export default function AdminErreursPage() {
  const toast = useToast();
  const [erreurs, setErreurs] = useState<ErreurResponseDTO[]>([]);
  const [partenaires, setPartenaires] = useState<PartenaireDTO[]>([]);
  const [selectedPartenaire, setSelectedPartenaire] = useState('ALL');
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminPartenaires().then(setPartenaires).catch(() => toast.error('Partenaires indisponibles'));
  }, [toast]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAdminErreurs(month, year, selectedPartenaire)
      .then((data) => !cancelled && setErreurs(data))
      .catch(() => !cancelled && toast.error('Registre indisponible', "Les erreurs n'ont pas pu être chargées."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [selectedPartenaire, month, year, toast]);

  const filtered = useMemo(() => {
    const terms = search.toLowerCase().split(/[\s,]+/).filter(Boolean);
    if (terms.length === 0) return erreurs;
    return erreurs.filter((e) => {
      const haystack = `${e.dossierReference} ${e.technicienNomComplet} ${e.partenaireNom}`.toLowerCase();
      return terms.some((term) => haystack.includes(term));
    });
  }, [erreurs, search]);

  const { page, setPage, pageSize, setPageSize, pageItems, totalItems } = usePagedList(
    filtered,
    10,
    `${selectedPartenaire}|${month}|${year}|${search}`
  );

  const stats = useMemo(() => {
    const impact = erreurs.reduce((sum, e) => sum + Math.abs(e.impactEstime || 0), 0);
    const contested = erreurs.filter((e) => e.statut === 'CONTESTE').length;
    const treated = erreurs.filter((e) => !['NOUVEAU', 'A_ANALYSER'].includes(e.statut)).length;
    return { impact, contested, treatedRate: erreurs.length ? Math.round((treated / erreurs.length) * 100) : 0 };
  }, [erreurs]);

  const partenaireOptions = [
    { value: 'ALL', label: 'Tous les partenaires' },
    ...partenaires.map((p) => ({ value: p.id.toString(), label: p.nomEntreprise })),
  ];

  return (
    <PageFrame>
      <PageHeader eyebrow="Centre de contrôle" title="Suivi des erreurs" subtitle="Anomalies détectées sur le réseau et leur impact financier.">
        <FilterCluster>
          <GoldSelect value={month} options={MONTH_OPTIONS_WITH_ALL} onChange={setMonth} width="150px" label="Mois" />
          <GoldSelect value={year} options={YEAR_OPTIONS_WITH_ALL} onChange={setYear} width="150px" label="Année" />
          <GoldSelect value={selectedPartenaire} options={partenaireOptions} onChange={setSelectedPartenaire} width="240px" label="Partenaire" />
        </FilterCluster>
      </PageHeader>

      <div className={styles.kpiGrid}>
        <TiltHoverCard delayIndex={1}>
          <OnyxSpotlightCard label="Impact financier estimé" value={formatPenalty(stats.impact)} caption={`${erreurs.length} erreur(s) sur la période`} icon={<LuxeIcon name="money" />} />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={2}>
          <TicketStubCard label="Erreurs détectées" value={erreurs.length.toLocaleString('fr-FR')} icon={<LuxeIcon name="alert" />} footnote="Toutes catégories" />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={3}>
          <PorcelainSapphireCard label="En arbitrage" value={String(stats.contested)} icon={<LuxeIcon name="scale" />} tone="amber" footnote="Contestées par les partenaires" />
        </TiltHoverCard>
        <TiltHoverCard delayIndex={4}>
          <ProgressRingCard label="Taux de traitement" percent={stats.treatedRate} caption="Dossiers sortis du statut nouveau" tone={stats.treatedRate >= 80 ? 'emerald' : 'gold'} />
        </TiltHoverCard>
      </div>

      <LuxeTableShell
        loading={loading}
        isEmpty={filtered.length === 0}
        emptyIcon="checkShield"
        emptyTitle="Registre vide"
        emptyHint="Aucune erreur ne correspond à ces filtres."
        toolbar={
          <>
            <p className={styles.toolbarTitle}>Registre des erreurs</p>
            <SearchField value={search} onChange={setSearch} label="Rechercher" placeholder="EPS, technicien, partenaire…" width="320px" />
          </>
        }
        footer={
          <PaginationBar
            page={page}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={setPage}
            pageSizeOptions={[10, 25, 50]}
            onPageSizeChange={setPageSize}
          />
        }
      >
        <table className={tableStyles.luxeTable}>
          <thead>
            <tr>
              <th>Partenaire</th>
              <th>Dossier</th>
              <th>Détection</th>
              <th>Technicien</th>
              <th>Catégorie</th>
              <th>Règle</th>
              <th>Impact</th>
              <th>Statut</th>
              <th className={tableStyles.alignRight}>Fiche</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((erreur) => (
              <tr key={erreur.id}>
                <td>
                  <span className={tableStyles.partnerCell}>
                    <span className={tableStyles.partnerMonogram}>{monogram(erreur.partenaireNom)}</span>
                    {erreur.partenaireNom}
                  </span>
                </td>
                <td><span className={tableStyles.cellReference}>{erreur.dossierReference}</span></td>
                <td className={tableStyles.cellMuted}>{formatDate(erreur.dateDetection)}</td>
                <td className={tableStyles.cellStrong}>{erreur.technicienNomComplet}</td>
                <td><span className={tableStyles.tagChip}>{erreur.categorie || 'Non catégorisée'}</span></td>
                <td className={`${tableStyles.cellMuted} ${tableStyles.cellClamp}`} title={erreur.regleDescription}>{erreur.regleDescription}</td>
                <td className={tableStyles.cellAmount}>{formatPenalty(erreur.impactEstime)}</td>
                <td><StatusPill status={erreur.statut} /></td>
                <td>
                  <div className={tableStyles.actionGroup}>
                    <LuxeButton size="sm" variant="quiet" iconRight="arrowRight" href={`/erreurs/${erreur.id}`}>
                      Ouvrir
                    </LuxeButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </LuxeTableShell>
    </PageFrame>
  );
}
