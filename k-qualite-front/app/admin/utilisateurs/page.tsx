'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createAdminUser, deleteAdminUser, getAdminPartenaires, getAdminUsers, updateUser } from '@/services/apiService';
import type { PartenaireDTO, UtilisateurDTO } from '@/types/api';
import PageFrame from '@/components/ui/PageFrame/PageFrame';
import PageHeader from '@/components/ui/PageHeader/PageHeader';
import SearchField from '@/components/ui/SearchField/SearchField';
import LuxeButton from '@/components/ui/LuxeButton/LuxeButton';
import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import StatusPill from '@/components/ui/StatusPill/StatusPill';
import PaginationBar from '@/components/ui/PaginationBar/PaginationBar';
import ConfirmDialog from '@/components/ui/ConfirmDialog/ConfirmDialog';
import LuxeTableShell from '@/components/ui/LuxeTable/LuxeTableShell';
import { useToast } from '@/components/ui/ToastProvider/ToastProvider';
import SpotlightCard from '@/components/animations/SpotlightCard/SpotlightCard';
import EngravedMedallionCard from '@/components/cards/EngravedMedallionCard/EngravedMedallionCard';
import KpiStatCard from '@/components/cards/KpiStatCard/KpiStatCard';
import PorcelainSapphireCard from '@/components/cards/PorcelainSapphireCard/PorcelainSapphireCard';
import TicketStubCard from '@/components/cards/TicketStubCard/TicketStubCard';
import { monogram } from '@/lib/format';
import { usePagedList } from '@/lib/usePagedList';
import UserAccessDialog from './_components/UserAccessDialog/UserAccessDialog';
import tableStyles from '@/components/ui/LuxeTable/LuxeTable.module.css';
import styles from './UtilisateursPage.module.css';

const ROLE_TAG: Record<string, string> = {
  ADMIN: tableStyles.tagChipInk,
  PILOTE: tableStyles.tagChipGold,
};

export default function UtilisateursPage() {
  const toast = useToast();
  const [users, setUsers] = useState<UtilisateurDTO[]>([]);
  const [partenaires, setPartenaires] = useState<PartenaireDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState<{ open: boolean; user: UtilisateurDTO | null }>({ open: false, user: null });
  const [saving, setSaving] = useState(false);
  const [userToRevoke, setUserToRevoke] = useState<UtilisateurDTO | null>(null);
  const [revoking, setRevoking] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [usersData, partenairesData] = await Promise.all([getAdminUsers(), getAdminPartenaires()]);
      setUsers(usersData);
      setPartenaires(partenairesData);
    } catch {
      toast.error('Chargement impossible', "La liste des accès n'a pas pu être récupérée.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;
    return users.filter((u) => `${u.email} ${u.role} ${u.partenaireNom ?? ''}`.toLowerCase().includes(term));
  }, [users, search]);

  const { page, setPage, pageSize, pageItems, totalItems } = usePagedList(filtered, 8, search);

  const stats = useMemo(
    () => ({
      active: users.filter((u) => u.actif).length,
      admins: users.filter((u) => u.role === 'ADMIN').length,
      partners: users.filter((u) => u.role === 'PARTENAIRE').length,
    }),
    [users]
  );

  const handleSubmit = async (data: UtilisateurDTO) => {
    setSaving(true);
    try {
      if (editor.user?.id) {
        await updateUser(editor.user.id, data);
        toast.success('Accès mis à jour', data.email);
      } else {
        await createAdminUser(data);
        toast.success('Accès créé', data.email);
      }
      setEditor({ open: false, user: null });
      fetchData();
    } catch (error) {
      toast.error('Enregistrement refusé', error instanceof Error ? error.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleRevoke = async () => {
    if (!userToRevoke?.id) return;
    setRevoking(true);
    try {
      await deleteAdminUser(userToRevoke.id);
      toast.success('Accès révoqué', userToRevoke.email);
      setUserToRevoke(null);
      fetchData();
    } catch {
      toast.error('Révocation impossible');
    } finally {
      setRevoking(false);
    }
  };

  return (
    <PageFrame>
      <PageHeader eyebrow="IAM · Sécurité" title="Contrôle des accès" subtitle="Créez des profils, attribuez rôles et permissions.">
        <LuxeButton icon="plus" size="lg" onClick={() => setEditor({ open: true, user: null })}>
          Nouvel accès
        </LuxeButton>
      </PageHeader>

      <div className={styles.kpiGrid}>
        <SpotlightCard delayIndex={1}>
          <KpiStatCard label="Comptes" value={String(users.length)} icon={<LuxeIcon name="users" />} footnote="Tous rôles confondus" />
        </SpotlightCard>
        <SpotlightCard delayIndex={2}>
          <EngravedMedallionCard label="Actifs" value={String(stats.active)} icon={<LuxeIcon name="checkShield" />} tone="emerald" footnote={`${users.length - stats.active} désactivé(s)`} />
        </SpotlightCard>
        <SpotlightCard delayIndex={3}>
          <PorcelainSapphireCard label="Administrateurs" value={String(stats.admins)} icon={<LuxeIcon name="key" />} tone="ink" footnote="Contrôle total" />
        </SpotlightCard>
        <SpotlightCard delayIndex={4}>
          <TicketStubCard label="Partenaires" value={String(stats.partners)} icon={<LuxeIcon name="target" />} tone="amber" footnote="Comptes externes" />
        </SpotlightCard>
      </div>

      <LuxeTableShell
        loading={loading}
        isEmpty={filtered.length === 0}
        emptyIcon="users"
        emptyTitle={search ? 'Aucun résultat' : 'Aucun accès configuré'}
        emptyHint={search ? 'Essayez un autre email, rôle ou partenaire.' : 'Créez le premier accès avec le bouton « Nouvel accès ».'}
        toolbar={
          <>
            <p className={styles.toolbarTitle}>Annuaire des accès</p>
            <SearchField value={search} onChange={setSearch} label="Rechercher un accès" placeholder="Email, rôle, partenaire…" width="300px" />
          </>
        }
        footer={<PaginationBar page={page} pageSize={pageSize} totalItems={totalItems} onPageChange={setPage} />}
      >
        <table className={tableStyles.luxeTable}>
          <thead>
            <tr>
              <th>Identité</th>
              <th>Rôle</th>
              <th>Affiliation</th>
              <th>Statut</th>
              <th>Permissions</th>
              <th className={tableStyles.alignRight}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((u) => (
              <tr key={u.id}>
                <td>
                  <span className={tableStyles.partnerCell}>
                    <span className={tableStyles.partnerMonogram}>{monogram(u.email.split('@')[0])}</span>
                    {u.email}
                  </span>
                </td>
                <td><span className={`${tableStyles.tagChip} ${ROLE_TAG[u.role] ?? ''}`}>{u.role.replace('_', ' ')}</span></td>
                <td className={tableStyles.cellMuted}>{u.partenaireNom || 'Interne'}</td>
                <td>{u.actif ? <StatusPill tone="emerald" label="Actif" /> : <StatusPill tone="ruby" label="Désactivé" />}</td>
                <td>
                  <div className={styles.permissionList}>
                    {u.permissions.slice(0, 3).map((p) => (
                      <span key={p} className={styles.permissionChip}>{p.replace(/_/g, ' ').toLowerCase()}</span>
                    ))}
                    {u.permissions.length > 3 && (
                      <span className={styles.permissionMore} title={u.permissions.join(', ')}>+{u.permissions.length - 3}</span>
                    )}
                    {u.permissions.length === 0 && <span className={tableStyles.cellMuted}>—</span>}
                  </div>
                </td>
                <td>
                  <div className={tableStyles.actionGroup}>
                    <LuxeButton size="sm" variant="outline" icon="edit" onClick={() => setEditor({ open: true, user: u })}>
                      Modifier
                    </LuxeButton>
                    <LuxeButton size="sm" variant="quiet" icon="trash" onClick={() => setUserToRevoke(u)} aria-label={`Révoquer ${u.email}`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </LuxeTableShell>

      <UserAccessDialog
        open={editor.open}
        user={editor.user}
        partenaires={partenaires}
        saving={saving}
        onClose={() => setEditor({ open: false, user: null })}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={userToRevoke !== null}
        tone="ruby"
        icon="trash"
        title="Révoquer cet accès ?"
        message={
          <>
            Le compte <strong>{userToRevoke?.email}</strong> sera supprimé définitivement.
          </>
        }
        confirmLabel="Révoquer"
        busy={revoking}
        onConfirm={handleRevoke}
        onCancel={() => setUserToRevoke(null)}
      />
    </PageFrame>
  );
}
