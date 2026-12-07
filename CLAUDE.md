# EON Life · Human Performance

App del centre EON Life: valoració funcional, sessions de 6 blocs (Mobilitat, Activació, Potència, Força principal,
Accessoris, Tornada a la calma), seguiment mensual, informes, base de dades de tests, biblioteca d'exercicis amb dibuixos
i NOE (assistent d'IA). Repositori: `humanperformanceeonlife/eonlife`. Web: https://humanperformanceeonlife.github.io/eonlife/
(prova amb clients ficticis: …/demo/).

## Normes
- La interfície de l'app és en **català**.
- **Mai cap dada de pacients al repositori.** Les dades són a l'Excel «EON Life · Base de dades» de la carpeta compartida
  (Microsoft 365) o al full de Google; els vídeos i informes, a la carpeta de cada client.
- Cap correu, contrasenya ni clau al codi. La clau de l'API de NOE no va mai al repositori (vegeu `docs/NOE.md`).

## Treballar
- Codi a `app/src/js/` (un fitxer per tema; es concatenen per ordre de nom), estils a `app/src/styles.css`.
- Exercicis de la biblioteca: `app/src/js/03-library.js`. Indicacions (`cues`) de 200 caràcters com a màxim; les famílies
  de progressió han de tenir nivells seguits. Dibuixos: `app/src/js/15-pics*.js` (comprova'ls visualment).
- Construir: `npm run build` → `dist/` (`eonlife.html`, versió Microsoft 365 i fitxers de Google).
- Proves: `npm test` i `npm run test:e2e` (Playwright + Chromium). Han de passar abans de pujar res.
- Actualitza `docs/GUIA-US.md` quan afegeixis funcions o exercicis.
- Instal·lació: `docs/INSTALLACIO-M365.md` (Microsoft 365) i `docs/INSTALLACIO.md` (Google).
