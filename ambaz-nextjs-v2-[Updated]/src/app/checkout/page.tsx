import '@/features/home/massassi/home.css';
import { QuoteForm } from '@/features/home/massassi/QuoteForm';

export const metadata = { title: 'Validation de commande', robots: { index: false, follow: false } };

export default function CheckoutPage() {
 return <><QuoteForm /><style>{`
 .hm-form { display:grid; grid-template-columns:minmax(0,1fr) minmax(0, 40%); gap:20px 32px; align-items:start; }
 .hm-form > :not(.hm-lines) { grid-column:1; }
 .hm-form > .hm-lines { grid-column:2; grid-row:1 / span 5; align-self:start; }
 @media(max-width:749px) { .hm-form { display:flex; flex-direction:column; } .hm-form > * { width:100%; } }
 `}</style></>;
}
