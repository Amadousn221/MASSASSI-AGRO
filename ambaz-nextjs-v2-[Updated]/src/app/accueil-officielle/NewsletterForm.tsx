'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

/* Aucun service d'abonnement n'est branché sur le site (pas de route, pas de fournisseur d'e-mailing).
   Le formulaire n'affiche donc jamais « inscrit » : il prépare un e-mail adressé à MASSASSI-AGRO,
   que la personne envoie elle-même depuis sa messagerie. À remplacer par un appel API une fois le service choisi. */
const CONTACT = 'contact@massassiagro.com';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'invalid' | 'prepared'>('idle');

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setStatus('invalid');
      return;
    }
    const subject = encodeURIComponent('Inscription aux informations MASSASSI-AGRO');
    const body = encodeURIComponent(`Bonjour,\n\nJe souhaite recevoir les prix de la semaine, les disponibilités et les nouveautés.\n\nMon adresse : ${value}`);
    setStatus('prepared');
    window.location.href = `mailto:${CONTACT}?subject=${subject}&body=${body}`;
  }

  return (
    <form className="ho-news-form" onSubmit={onSubmit} noValidate>
      <label htmlFor="ho-news-email">Adresse e-mail professionnelle</label>
      <div className="ho-news-row">
        <input
          id="ho-news-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="nom@entreprise.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (status !== 'idle') setStatus('idle'); }}
          aria-invalid={status === 'invalid'}
          aria-describedby="ho-news-msg"
        />
        <button type="submit">S’abonner <ArrowRight size={14} aria-hidden="true" /></button>
      </div>
      <p id="ho-news-msg" className="ho-news-msg" role="status" aria-live="polite" data-state={status}>
        {status === 'invalid' && 'Saisissez une adresse e-mail valide.'}
        {status === 'prepared' && 'Votre messagerie s’ouvre avec un message prêt à envoyer. Votre inscription sera prise en compte une fois ce message envoyé.'}
      </p>
    </form>
  );
}
