import Link from 'next/link';
import { FieldIcon } from '@/features/grocery-shop/components/FieldIcon';
type Row = [string, string, string?];
type Props = {
  label: string;
  title: string;
  lead: string;
  rows: Row[];
  action?: [string, string];
  legal?: boolean;
  children?: React.ReactNode;
  variant?: 'supplier' | 'buyers' | 'kitchen' | 'journal';
};
export function Guide({ label, title, lead, rows, action, legal, children, variant }: Props) {
  return (
    <article
      className={'field guide' + (legal ? ' legal-guide' : '') + (variant ? ' guide-' + variant : '')}
    >
      <header>
        <div className="field-wrap">
          <p className="field-label">{label}</p>
          <h1>{title}</h1>
          <p>{lead}</p>
        </div>
      </header>
      <div className="field-wrap guide-body">
        {rows.length > 0 && (
          <>
            <aside>
              {children ??
                (legal ? (
                  'Projet de texte à valider avant publication'
                ) : variant === 'supplier' ? null : variant === 'buyers' ? (
                  <nav aria-label="Votre activité">
                    {rows.map(([heading, , id]) => (
                      <Link className="field-link" key={id} href={'/grocery/professionnels#' + id}>
                        {heading}
                      </Link>
                    ))}
                  </nav>
                ) : (
                  label
                ))}
              {action && (
                <Link className="field-btn" href={action[1]}>
                  {action[0]} <FieldIcon name="arrow" />
                </Link>
              )}
            </aside>
            <div>
              {rows.map(([heading, body, id], i) => (
                <section key={heading} id={id}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h2>{heading}</h2>
                    <p>{body}</p>
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </article>
  );
}
