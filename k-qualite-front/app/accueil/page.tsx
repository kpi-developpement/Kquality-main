import HomeCommandDeck from './_components/HomeCommandDeck/HomeCommandDeck';

export const metadata = { title: 'Accueil · K-Qualité' };

/** Accueil après connexion : salle des commandes de K-Qualité (tous rôles). */
export default function AccueilPage() {
  return <HomeCommandDeck />;
}
