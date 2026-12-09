import { redirect } from 'next/navigation';

// Le composant CheckoutPageContent reste disponible pour le futur lot commande.
// Aucun formulaire de facturation ne doit collecter de données dans l'aperçu.
export default function CheckoutPage() {
  redirect('/cart');
}
