import { GroceryShopFAQ } from '@/features/grocery-shop/components/GroceryShopFAQ';
export const metadata = {
  title: 'Questions fréquentes',
  description:
    'Réponses aux questions des acheteurs et fournisseurs sur les volumes, les tarifs, le paiement et l’enlèvement.',
};
export default function FAQ() {
  return (
    <div className="field guide">
      <header>
        <div className="field-wrap">
          <h1>Questions fréquentes</h1>
        </div>
      </header>
      <GroceryShopFAQ />
    </div>
  );
}
