# Design RRM

[Prototipul ResLab USV · Prototype 2](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=119-2)

| Ecran                  | Referință Figma                                                                                                   | Implementare                                                                                                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Autentificare          | [01 · Autentificare](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-2)   | `LoginPage` și `LoginBrandPanel`                                                                                                                             |
| Verificare în doi pași | [02 · Verificare 2FA](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-41) | Cardul adaptiv din `TwoFactorVerification` păstrează ierarhia, pictograma și acțiunile din frame. Câmpul numeric unic permite lipire și completare automată. |
| Meniu și antet         | [03 · Dashboard](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-67)      | `AppLayout`                                                                                                                                                  |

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

Antetul caută în catalog prin parametrul URL `q`. Meniul afișează rutele active în aplicație și respectă rolurile utilizatorului. Butonul SSO este disponibil când demo-ul TO-35 este activ, iar administrarea și rapoartele au tichete proprii. Recuperarea parolei este vizibilă în formular ca opțiune indisponibilă.

SVG-urile preluate din Figma sunt în `public/figma/`.

Emblema ResLab din `public/favicon.svg` folosește un microscop stilizat, alb și albastru-deschis pe fundal bleumarin. Aceeași emblemă apare în favicon, autentificare și meniul lateral. Pictograma Catalogului rămâne un simbol de navigare distinct.

Clopoțelul din antet deschide panoul personal de notificări. Insigna indică numărul mesajelor necitite, iar acestea au fundal evidențiat și acțiune individuală. Panoul își limitează lățimea la spațiul disponibil pe mobil.

## Catalog, calendar, rezervări și aprobări

| Ecran                        | Frame Figma                                                                                                                                                                                                                       |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog                      | [Listă desktop](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-2234) · [Mobil](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-1457)             |
| Detaliu resursă și calendar  | [Detaliu](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-613) · [Rezervare pe mobil](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-1300)       |
| Rezervările mele și formular | [Rezervările mele](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-1852) · [Rezervare nouă](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-2057) |
| Aprobări                     | [Desktop](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-443) · [Mobil](https://www.figma.com/design/3s2Txk44HuZu78LNQMWSP2/ResearchResourceManager?node-id=120-1559)                    |

Catalogul folosește rânduri pe desktop, cu opțiune de grilă, și carduri compacte pe mobil. Detaliul resursei afișează starea, specificațiile și un calendar navigabil. Formularul de rezervare apare într-un card în dreapta detaliilor resursei pe desktop și sub detalii pe ecrane înguste. Afișează rezumatul intervalului și grantului. Selectarea unui interval în calendar completează datele din formular și mută focusul la card. Aprobările folosesc taburi segmentate, identitatea solicitantului și acțiuni contrastante.

În Catalog, lista afișează pictograma albastră pe fundal sur lângă denumire. Grila și detaliul folosesc ilustrația preinstalată asociată pictogramei, centrată pe o suprafață deschisă. Formularul de administrare afișează selectorul în stânga titlului, ca grilă de pictograme cu denumiri accesibile. Selecția explicită este păstrată în browser. Resursele existente primesc o ilustrație după denumire sau categorie, cu echipament generic ca opțiune implicită.

## Administrare utilizatori

Pagina Utilizatori (TO-79) nu are încă un frame dedicat în Figma. Refolosește tiparul din Catalog: titlul cu numărul de rezultate și butonul principal în dreapta, bara de filtre pe fundal alb, tabelul în suprafața cu `design.surfaceRadius` și dialogurile de formular (ecran complet pe mobil). Rolurile apar ca chip-uri conturate, cu scopul după „·”, iar starea contului ca chip `success` (Activ) sau neutru (Inactiv). Pictograma din meniu este `PeopleAltOutlined` din MUI.

## Granturi

Pagina Granturi (TO-81) nu are încă un frame dedicat în Figma. Fiecare grant este un card (`Paper` conturat, cu `design.surfaceRadius`) pus într-o grilă: o coloană pe mobil, două pe tabletă și desktop, trei pe ecrane foarte late. Cardul arată codul, coordonatorul, perioada și soldul de ore, cu o bară de progres `primary`, care devine `warning` de la 75% și `error` de la 90% din orele alocate. Acțiunile (Membri, Editează) apar doar pentru cine are dreptul. Pictograma din meniu este `AccountBalanceWalletOutlined` din MUI.

## Rapoarte

Pagina Rapoarte (TO-49) nu are încă un frame dedicat în Figma. Filtrele (perioadă, laborator, grant, Resetează) stau pe un singur rând deasupra graficelor. Indicatorii sunt plăci `Paper` conturate, cu valoarea mare și o explicație scurtă. Graficele Recharts au o singură serie fiecare, deci o singură culoare (`primary`) și nicio legendă: bare cu colțurile de date rotunjite la 4px, grilă și axe discrete (`divider`, `text.secondary`), tooltip la hover și eticheta valorii doar la capătul barelor orizontale. Fiecare grafic are și un tabel cu aceleași date, ascuns vizual, pentru cititoarele de ecran. Pictograma din meniu este `InsertChartOutlined` din MUI.

Câmpurile de tarif și cost din prototip nu sunt disponibile în contractul curent. Filtrul „Disponibil la” din Catalog folosește un selector de dată. Afișează resursele active libere pe durata întregii zile în fusul Europe/Bucharest. Calendarul resursei folosește disponibilitatea furnizată deja de API.

## Dashboard personal

Pagina `/dashboard` urmează frame-ul **03 · Dashboard**. Antetul personal și acțiunea „Rezervare nouă” preced indicatorii. Bannerul de check-in apare în fereastra permisă. Rezervările oferă acces la detalii și anulare, iar coloana laterală afișează notificările recente și soldul grantului selectat. Panourile se așază unul sub altul pe ecrane înguste. Indicatorul de disponibilitate folosește aceeași zi calendaristică din Europe/Bucharest ca filtrul Catalogului.
