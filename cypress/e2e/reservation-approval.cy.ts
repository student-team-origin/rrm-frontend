import dayjs from 'dayjs';
import { formatDateTimeRange } from '../../src/shared/utils/formatDate';

const resource = 'Osciloscop Rigol DS1054';
const grant = 'ERASMUS-DIGILAB';
const student = 'stefan.rusu@student.usv.ro';
const coordinator = 'elena.marin@usv.ro';
const labManager = 'ana.rusu@usv.ro';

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
  cy.location('pathname').should('eq', '/dashboard');
}

function approve(purpose: string, status: string) {
  cy.visit('/approvals');
  cy.contains('article', purpose).within(() => {
    cy.contains(status).should('be.visible');
    cy.contains('button', /^Aprobă$/).click();
  });
  cy.get('[role="dialog"]').within(() => {
    cy.contains('button', /^Aprobă$/).click();
  });
  cy.contains('article', purpose).should('not.exist');
}

describe('Fluxul de rezervare și aprobare', () => {
  it('creează o rezervare și o aprobă pe ambele niveluri', () => {
    const purpose = `Lab 10 E2E – ${Date.now()}`;
    const start = dayjs().add(1, 'day').startOf('day').hour(11);
    const end = start.add(1, 'hour');
    const interval = formatDateTimeRange(start.toDate(), end.toDate());
    const format = 'YYYY-MM-DDTHH:mm';

    cy.env(['E2E_PASSWORD']).then(({ E2E_PASSWORD }) => {
      const password = typeof E2E_PASSWORD === 'string' ? E2E_PASSWORD : 'parola123';

      login(student, password);
      cy.contains('a', 'Rezervare nouă').click();
      cy.location('pathname').should('eq', '/resources');
      cy.get('input[placeholder="Denumire sau specificații"]').type(resource);
      cy.contains('tr', resource).click();
      cy.get('form[aria-labelledby="new-reservation-title"]').within(() => {
        cy.get('input[name="start"]').type(start.format(format));
        cy.get('input[name="sfarsit"]').type(end.format(format));
        cy.get('[role="combobox"]').click();
      });
      cy.contains('[role="option"]', grant).click();
      cy.get('form[aria-labelledby="new-reservation-title"]').within(() => {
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

      login(coordinator, password);
      approve(purpose, 'Așteaptă coordonatorul');
      login(labManager, password);
      approve(purpose, 'Așteaptă laboratorul');

      login(student, password);
      cy.visit('/reservations');
      cy.contains('tr', interval).should('contain.text', 'Aprobată');
      cy.reload();
      cy.contains('tr', interval).within(() => {
        cy.contains(resource).should('be.visible');
        cy.contains('Aprobată').should('be.visible');
        cy.contains('button', /^Anulează$/).click();
      });
      // Eliberează intervalul și orele de test după verificarea aprobărilor.
      cy.get('[role="dialog"]').within(() => {
        cy.contains('button', 'Anulează rezervarea').click();
      });
      cy.contains('tr', interval).should('contain.text', 'Anulată');
    });
  });
});
