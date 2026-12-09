import Link from "next/link";
import { PageHeading } from "@/components/ui/primitives";

const modules = [
  "Commandes",
  "Catalogue",
  "Achats",
  "Tournées",
  "Clients",
  "Règlements",
];

export default function AdminPreview() {
  return (
    <div className="admin-shell">
      <aside className="admin-nav">
        <Link className="brand" href="/">
          MASSASSI<span className="brand-accent">AGRO</span>
        </Link>
        <p className="eyebrow">Administration</p>
        <span className="admin-current">Vue d’ensemble</span>
        {modules.map((item) => (
          <span key={item}>{item}</span>
        ))}
        <Link href="/">Retour au site</Link>
      </aside>
      <main className="admin-main">
        <div className="preview-note">
          Maquette publique · Aucun accès métier ni donnée réelle
        </div>
        <PageHeading
          eyebrow="Pilotage"
          title="Vue d’ensemble"
          description="Structure indicative du futur back-office opérationnel."
        />
        <div className="kpi-grid">
          {[
            "Commandes à traiter",
            "Achats à confirmer",
            "Livraisons planifiées",
            "Règlements à rapprocher",
          ].map((item) => (
            <section className="kpi" key={item}>
              <p>{item}</p>
              <strong>—</strong>
              <span className="small muted">Données non connectées</span>
            </section>
          ))}
        </div>
        <section className="section-block">
          <h2>Activité récente</h2>
          <div className="empty-state">
            <p>
              Aucune activité réelle. Les modules seront développés dans les
              lots métier.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
