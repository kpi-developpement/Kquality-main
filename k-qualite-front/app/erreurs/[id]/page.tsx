'use client';

import { use, useCallback, useEffect, useState } from 'react';
import { getErreurById, getServerUrl } from '@/services/apiService';
import type { ErreurResponseDTO } from '@/types/api';
import { useAuth } from '@/context/AuthContext';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import EmptyState from '@/components/ui/EmptyState/EmptyState';
import GlassPanelCard from '@/components/cards/GlassPanelCard/GlassPanelCard';
import DossierHeroCard from '@/components/cards/DossierHeroCard/DossierHeroCard';
import FactSheetCard, { type FactSheetItem } from '@/components/cards/FactSheetCard/FactSheetCard';
import LifecycleTimeline, { type LifecycleStep } from '@/components/ui/LifecycleTimeline/LifecycleTimeline';
import { formatDate, formatDateTime, formatPenalty, humanize } from '@/lib/format';
import ContestationComposer from './_components/ContestationComposer/ContestationComposer';
import styles from './ErreurDetailPage.module.css';

function lifecycleOf(erreur: ErreurResponseDTO): LifecycleStep[] {
  const steps: LifecycleStep[] = [
    {
      key: 'detection',
      tone: 'gold',
      icon: 'zap',
      date: formatDateTime(erreur.dateDetection),
      title: 'Anomalie détectée (injection Kyntus)',
      body: <>Impact estimé : <strong>{formatPenalty(erreur.impactEstime)}</strong></>,
    },
  ];
  if (erreur.dateContestation) {
    steps.push({
      key: 'contestation',
      tone: 'amber',
      icon: 'send',
      date: formatDateTime(erreur.dateContestation),
      title: 'Contestation soumise par le partenaire',
      body: (
        <>
          Motif : <strong>{humanize(erreur.motifContestation)}</strong>
          <br />« {erreur.commentaireContestation || 'Aucun commentaire fourni.'} »
        </>
      ),
    });
  }
  if (erreur.statut === 'ANNULE' || erreur.statut === 'CONFIRME') {
    const accepted = erreur.statut === 'ANNULE';
    steps.push({
      key: 'decision',
      tone: accepted ? 'emerald' : 'ruby',
      icon: accepted ? 'checkCircle' : 'octagonX',
      date: "Décision du centre d'arbitrage",
      title: accepted ? 'Contestation acceptée · pénalité annulée' : 'Contestation refusée · pénalité maintenue',
      body: erreur.reponseAdmin ? `« ${erreur.reponseAdmin} »` : "Aucun commentaire de l'arbitre.",
    });
  }
  return steps;
}

export default function ErreurDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [erreur, setErreur] = useState<ErreurResponseDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const fetchErreur = useCallback(async () => {
    if (!user) return;
    try {
      setErreur(await getErreurById(Number(id)));
      setNotFound(false);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [user, id]);

  useEffect(() => {
    fetchErreur();
  }, [fetchErreur]);

  const backHref = user?.role === 'ADMIN' ? '/admin/erreurs' : '/erreurs';

  if (loading) {
    return (
      <PageFrame width="reading">
        <div className={styles.loadingHero} aria-busy="true" />
      </PageFrame>
    );
  }

  if (notFound || !erreur) {
    return (
      <PageFrame width="reading">
        <div className={styles.notFoundPanel}>
          <EmptyState icon="lock" title="Dossier introuvable" hint="Ce dossier n'existe pas ou vous n'y avez pas accès." action={<LuxeButton href={backHref} icon="arrowLeft">Retour au registre</LuxeButton>} />
        </div>
      </PageFrame>
    );
  }

  const isExpired = Date.now() > new Date(erreur.echeanceContestation).getTime();
  const isPartner = user?.role === 'PARTENAIRE';
  const canContest = isPartner && !isExpired && (erreur.statut === 'NOUVEAU' || erreur.statut === 'A_ANALYSER');
  const proofUrl = erreur.preuveUrl ? (erreur.preuveUrl.startsWith('http') ? erreur.preuveUrl : `${getServerUrl()}${erreur.preuveUrl}`) : null;

  const facts: FactSheetItem[] = [
    ...(user?.role === 'ADMIN' ? [{ label: 'Partenaire', value: erreur.partenaireNom, emphasis: 'gold' as const }] : []),
    { label: 'Technicien', value: `${erreur.technicienNomComplet} (${erreur.technicienMatricule})` },
    { label: 'Catégorie', value: erreur.categorie || 'N/A' },
    { label: "Date d'intervention", value: formatDate(erreur.dossierDateIntervention, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) },
    { label: 'Détection (audit)', value: formatDateTime(erreur.dateDetection) },
    { label: 'Échéance de contestation', value: formatDateTime(erreur.echeanceContestation), emphasis: isExpired ? 'ruby' : 'emerald' },
  ];

  return (
    <PageFrame width="reading">
      <LuxeButton href={backHref} variant="quiet" icon="arrowLeft" className={styles.backLink}>
        Retour au registre
      </LuxeButton>

      <div className={styles.heroSlot}>
        <DossierHeroCard
          eyebrow="Dossier d'anomalie"
          reference={erreur.dossierReference}
          category={erreur.categorie || 'Catégorie non spécifiée'}
          rule={erreur.regleDescription}
          status={erreur.statut}
          impact={formatPenalty(erreur.impactEstime)}
          impactCaption={isExpired ? 'Délai de contestation écoulé' : `Contestable jusqu'au ${formatDate(erreur.echeanceContestation)}`}
        />
      </div>

      <div className={styles.detailGrid}>
        <FactSheetCard title="Intervention" icon="file" items={facts} />
        <GlassPanelCard eyebrow="Pièce" title="Preuve photographique" icon={<LuxeIcon name="image" />}>
          {proofUrl ? (
            <a href={proofUrl} target="_blank" rel="noopener noreferrer" className={styles.proofFrame}>
              {/* eslint-disable-next-line @next/next/no-img-element -- image servie par le backend */}
              <img src={proofUrl} alt={`Preuve du dossier ${erreur.dossierReference}`} className={styles.proofImage} />
              <span className={styles.proofZoom}>
                <LuxeIcon name="eye" size={15} /> Ouvrir en grand
              </span>
            </a>
          ) : (
            <EmptyState compact icon="image" title="Aucune preuve jointe" hint="Le système n'a attaché aucune image à ce dossier." />
          )}
        </GlassPanelCard>
      </div>

      <div className={styles.timelineSlot}>
        <GlassPanelCard eyebrow="Historique" title="Cycle de vie de l'anomalie" icon={<LuxeIcon name="clock" />}>
          <LifecycleTimeline steps={lifecycleOf(erreur)} />
        </GlassPanelCard>
      </div>

      {canContest ? (
        <ContestationComposer erreurId={erreur.id} deadlineLabel={formatDateTime(erreur.echeanceContestation)} onSuccess={fetchErreur} />
      ) : isPartner ? (
        <div className={`${styles.lockedNotice} ${isExpired ? styles.lockedExpired : ''}`}>
          <LuxeIcon name="lock" size={20} />
          {isExpired
            ? 'Le délai de 15 jours pour contester cette erreur est dépassé : la contestation est verrouillée.'
            : `Dossier verrouillé. Statut actuel : ${humanize(erreur.statut)}.`}
        </div>
      ) : null}
    </PageFrame>
  );
}
