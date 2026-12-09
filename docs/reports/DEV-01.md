# DEV-01 — Rapport initial
2026-12-09 | Exécutant : ChatGPT | Statut : EN COURS, non validé.

GO PO reçu pour DEV-01 ; le socle technique est autorisé. L'audit Windows reste une réserve et DEV-00 n'est pas artificiellement clôturé.
Scaffold Next.js/TypeScript, page provisoire, route /api/health, scripts qualité et tests natifs Node ; Vitest/Playwright reportés aux tests métier. Aucun service cloud ni secret.
Versions : Node 24.24.0, pnpm 12.23.0, Next 16.5.1, React 19.3.1. Sources : https://nodejs.org/en/blog/release/v24.24.0 ; https://www.npmjs.com/package/next?activeTab=versions ; https://www.npmjs.com/package/react ; https://www.npmjs.com/package/pnpm?activeTab=versions . Compatibilité effective et audit à vérifier.
Environnement disponible : Node 22.16.0, npm 10.9.2, Git 2.47.3, pnpm absent ; npm view next échoue EAI_AGAIN. Aucun accès Windows. Aucun lockfile fabriqué. CI bootstrap produit le lockfile ; une installation frozen est requise ensuite. Le dernier contrôle CI exige un lockfile versionné.
Rollback : revert des modifications DEV-01. Verdict : NO GO DEV-02 avant preuves qualité, build, lockfile et validation PO.

## Premier contrôle réel
- Commit e429b0d4b79e3490baab434109ed5a6a9612b76b, CI run 48319332453 : Node/pnpm et installation des 343 packages PASS ; lockfile généré dans l'artefact 16294215633 ; format FAIL (README module et smoke) ; lint/typecheck/build/smoke/audit non exécutés.
- Deux tests natifs exécutés sur copies dont les SHA blobs correspondent au dépôt, Node 22.16.0 avec --experimental-strip-types : 2 PASS, 0 FAIL. Cela ne remplace pas la CI Node 24.
- Correction de formatage et export temporaire du lockfile public pour intégration sans permission d'écriture CI.

- Artefact original récupéré et inspecté : pnpm-lock.yaml, 137624 octets, SHA-256 7b394fdcedf6ed40178e55fbecd0adb360f28f5bbe70375e8a2406211a89414b. Le fichier n'est pas encore commité ; le transfert direct de l'artefact vers GitHub n'est pas disponible via les actions utilisées.
- Correctifs de format commis dans 8a014a20764946fa1f01cacee2e8673686a59d4e ; aucun résultat CI de ce commit disponible au dernier contrôle. Ne pas déclarer le format PASS avant nouvelle CI.

## DEV-01B — Corrections autorisées le 2026-12-09
- CI 48319992418 : installation et format PASS ; ESLint FAIL (44 erreurs et 31 avertissements dans 39 fichiers de la référence Ambaz) ; autres contrôles non exécutés.
- Isolation du périmètre applicatif ESLint et TypeScript. Aucun fichier Ambaz modifié. Le template n'est pas considéré comme audité ni prêt à intégrer.
- Lockfile récupéré intégralement depuis l'export base64 du job 148359573435 (commit ce55906223809b2f1389b79f57489d30c97060d1), blob Git 20c44f9964ab8bce0256f55c1959ce4e4fdf39c4. Installation frozen exigée désormais ; suppression de l'export temporaire.
- CI découpée en étapes pour permettre une lecture précise des résultats. Nouvelle CI requise avant verdict.
