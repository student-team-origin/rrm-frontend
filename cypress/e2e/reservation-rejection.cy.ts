import dayjs from 'dayjs';
import { loginDemo, demoAuthorization } from '../support/reslabLogin';

const student = 'stefan.rusu@student.usv.ro';
const coordinator = 'elena.marin@usv.ro';
const reason = 'Rezervarea trebuie reprogramată după verificarea echipamentului.';

describe('TO-87 · Respingerea unei rezervări de către coordonator', () => {
  it('afișează studentului starea Respinsă și motivul din detalii', () => {
    const purpose = `TO-87 · Cerere de test ${Date.now()}`;
    const start = dayjs().add(3, 'day').startOf('day').hour(11);

    // Pregătește prin API o cerere nouă pe grantul ERASMUS-DIGILAB, ca testul să fie repetabil.
    loginDemo(student);
    demoAuthorization().then((headers) =>
      cy
        .request({
          method: 'POST',
          url: '/api/v1/reservations',
          headers,
          log: false,
          body: {
            resursaId: 4,
            grantId: 2,
            start: start.toISOString(),
            sfarsit: start.add(1, 'hour').toISOString(),
            scop: purpose,
          },
        })
        .then(({ status, body }) => {
          expect(status).to.eq(201);
          expect(body.stare).to.eq('InAsteptareCoordonator');
          cy.wrap(body.id).as('reservationId');
        }),
    );

    loginDemo(coordinator);
    cy.visit('/approvals');
    cy.contains('article', purpose).within(() => {
      cy.contains('Așteaptă coordonatorul').should('be.visible');
      cy.contains('button', /^Respinge$/).click();
    });
    cy.intercept('POST', '**/api/v1/approvals/*/reject').as('rejectReservation');
    cy.get('[role="dialog"]').within(() => {
      cy.get('textarea[name="observatie"]').type(reason);
      cy.contains('button', /^Respinge$/).click();
    });
    cy.wait('@rejectReservation').its('response.statusCode').should('eq', 200);

    loginDemo(student);
    cy.visit('/reservations');
    cy.get<number>('@reservationId').then((id) => {
      cy.contains('tr', `Rezervare #${id}`).within(() => {
        cy.contains('Respinsă').should('be.visible');
        cy.contains('button', 'Detalii').click();
      });
    });
    cy.get('[role="dialog"]').within(() => {
      cy.contains('Detaliile rezervării').should('be.visible');
      cy.contains(purpose).should('be.visible');
      cy.contains(reason).should('be.visible');
    });
  });
});
