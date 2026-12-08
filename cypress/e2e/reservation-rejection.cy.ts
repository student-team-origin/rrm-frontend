import dayjs from 'dayjs';
import { formatDateTimeRange } from '../../src/shared/utils/formatDate';

const resource = 'Osciloscop Rigol DS1054';
const grant = 'ERASMUS-DIGILAB';
const student = 'stefan.rusu@student.usv.ro';
const coordinator = 'elena.marin@usv.ro';

function login(email: string, password: string) {
  cy.intercept('POST', '**/api/v1/auth/login').as('login');
  cy.visit('/login', {
    onBeforeLoad(window) {
      window.sessionStorage.clear();
    },
  });
  cy.contains('h1', 'Autentificare').should('be.visible');
  cy.get('#login-email').should('be.visible').type(email);
  cy.get('#login-password').should('be.visible').type(password, { log: false });
  cy.contains('button', 'Intră în cont').click();
  cy.wait('@login').its('response.statusCode').should('eq', 200);
  cy.location('pathname').should('eq', '/resources');
}

describe('Fluxul de respingere a unei rezervări', () => {
  it('coordonatorul respinge cererea cu motiv, iar studentul vede starea și motivul', () => {
    // Identificatori unici pe rulare, ca testul să nu depindă de datele altor rulări.
    const purpose = `Lab 11 E2E respingere – ${Date.now()}`;
    const reason = `Respinsă automat E2E – echipamentul este rezervat pentru mentenanță (${Date.now()})`;
    // Interval de mâine, 14:00–15:00, ales ca să nu se suprapună cu testul de aprobare (11:00).
    const start = dayjs().add(1, 'day').startOf('day').hour(14);
    const end = start.add(1, 'hour');
    const interval = formatDateTimeRange(start.toDate(), end.toDate());
    const format = 'YYYY-MM-DDTHH:mm';

    cy.env(['E2E_PASSWORD']).then(({ E2E_PASSWORD }) => {
      const password = typeof E2E_PASSWORD === 'string' ? E2E_PASSWORD : 'parola123';

      // 1. Studentul creează o rezervare; ea rămâne „Așteaptă coordonatorul”.
      login(student, password);
      cy.get('input[placeholder="Denumire sau specificații"]').type(resource);
      cy.contains('tr', resource).click();
      cy.contains('button', /^Rezervă$/).click();
      cy.get('[role="dialog"]').within(() => {
        cy.get('input[name="start"]').type(start.format(format));
        cy.get('input[name="sfarsit"]').type(end.format(format));
        cy.get('[role="combobox"]').click();
      });
      cy.contains('[role="option"]', grant).click();
      cy.get('[role="dialog"]').within(() => {
        cy.get('textarea[name="scop"]').type(purpose);
        cy.intercept('POST', '**/api/v1/reservations').as('createReservation');
        cy.contains('button', 'Trimite cererea').click();
      });
      cy.wait('@createReservation').its('response.statusCode').should('eq', 201);

      cy.visit('/reservations');
      cy.contains('tr', interval).within(() => {
        cy.contains(resource).should('be.visible');
        cy.contains('Așteaptă coordonatorul').should('be.visible');
      });

      // 2. Coordonatorul respinge cererea din pagina Aprobări și completează motivul.
      login(coordinator, password);
      cy.visit('/approvals');
      cy.contains('article', purpose).within(() => {
        cy.contains('Așteaptă coordonatorul').should('be.visible');
        cy.contains('button', /^Respinge$/).click();
      });
      cy.get('[role="dialog"]').within(() => {
        cy.contains('Respinge cererea').should('be.visible');
        cy.get('textarea[name="observatie"]').type(reason);
        cy.contains('button', /^Respinge$/).click();
      });
      // După respingere, cererea nu mai apare în lista „În așteptare”.
      cy.contains('article', purpose).should('not.exist');

      // 3. Studentul vede starea „Respinsă” și motivul în detaliile rezervării.
      login(student, password);
      cy.visit('/reservations');
      cy.contains('tr', interval).within(() => {
        cy.contains('Respinsă').should('be.visible');
        cy.contains('button', /^Detalii$/).click();
      });
      cy.get('[role="dialog"]').within(() => {
        cy.contains('Detaliile rezervării').should('be.visible');
        // Istoricul aprobărilor arată decizia nivelului 1 și observația (motivul).
        cy.contains('Respins').should('be.visible');
        cy.contains(reason).should('be.visible');
      });
    });
  });
});
