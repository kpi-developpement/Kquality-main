import { redirect } from 'next/navigation';

/** La racine n'a pas de contenu propre : l'entrée de l'application est l'écran de connexion. */
export default function RootPage() {
  redirect('/login');
}
