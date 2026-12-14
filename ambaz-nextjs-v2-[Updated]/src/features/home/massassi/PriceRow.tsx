import { formatFcfa } from '@/lib/massassi/format';

/* Ligne de mercuriale : « Oignons, sac 25 kg ........ 12 500 FCFA » */
export function PriceRow({ name, pack, price }: { name: string; pack: string; price: number }) {
  return (
    <li className="hm-price-row">
      <span className="hm-price-name">
        {name}
        <span className="hm-price-pack">, {pack}</span>
      </span>
      <span className="hm-dots" aria-hidden="true" />
      <span className="hm-price-val">{formatFcfa(price)}</span>
    </li>
  );
}
