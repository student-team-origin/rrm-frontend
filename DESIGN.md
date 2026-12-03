# Design RRM

[Prototipul ResLab USV · Prototype 2](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=119-2)

| Ecran                  | Referință Figma                                                                                                   | Implementare                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Autentificare          | [01 · Autentificare](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-2)   | `LoginPage` și `LoginBrandPanel`                                                       |
| Verificare în doi pași | [02 · Verificare 2FA](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-41) | Cardul folosește stilul prototipului. Introducerea și validarea codului aparțin TO-77. |
| Meniu și antet         | [03 · Dashboard](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-67)      | `AppLayout`                                                                            |

## Stiluri MUI

Culorile și dimensiunile comune sunt definite în `src/theme.ts`. Inter este servit local prin pachetul Fontsource.

| Rol                             | Valoare                |
| ------------------------------- | ---------------------- |
| Acțiune principală              | `#1d5fd8`              |
| Meniu și gradient de identitate | `#11213c`              |
| Fundal aplicație                | `#f3f4f6`              |
| Suprafață                       | `#ffffff`              |
| Text principal și secundar      | `#12213c` și `#5d687b` |
| Separator și contur de câmp     | `#dcdfe5` și `#d0d5dd` |
| Rază implicită                  | 10 px                  |

## Comportament adaptiv

De la breakpointul MUI `md`, autentificarea folosește panoul de identitate și formularul alăturat. Pe ecrane înguste, identitatea ResLab USV apare într-un antet compact, urmat de formular. Meniul de 248 px devine un drawer deschis din antet, care se închide la selectarea unei destinații.

Antetul caută în catalog prin parametrul URL `q`. Meniul afișează rutele active în aplicație și respectă rolurile utilizatorului. SSO aparține TO-35, administrarea și rapoartele au tichete proprii, iar notificările sunt planificate în TO-47. Acțiunile SSO și recuperare parolă sunt vizibile în formular ca opțiuni indisponibile.

SVG-urile preluate din Figma sunt în `public/figma/`.

Emblema ResLab din `public/favicon.svg` reprezintă o resursă de laborator printr-un cub izometric și folosește paleta ResLab. Aceeași emblemă apare în favicon, autentificare și meniul lateral. Pictograma Catalogului rămâne un simbol de navigare distinct.
