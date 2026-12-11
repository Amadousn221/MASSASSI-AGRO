import Image from 'next/image';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactNode } from 'react';

const diagrams = {
  role: {file:'notre-role.webp', alt:'Fournisseurs grossistes, MASSASSI-AGRO et acheteurs professionnels. Enlèvement organisé par le client.'},
  commitments: {file:'nos-engagements.webp', alt:'MASSASSI-AGRO accompagne les grossistes revendeurs, détaillants, restaurants et hôtels.'},
} as const;

export function EditorialDiagram({kind,children}: {kind:keyof typeof diagrams;children?:ReactNode}) {
  const {file,alt}=diagrams[kind];
  // The provided illustrations can be installed without changing page code.
  // Keep the accessible existing illustration when the asset is absent.
  if (!existsSync(join(process.cwd(),'public','massassi',file))) return <>{children}</>;
  return <figure className="home-editorial-figure"><Image src={'/massassi/'+file} alt={alt} width={1672} height={941} sizes="(max-width: 940px) 92vw, 50vw"/></figure>;
}
