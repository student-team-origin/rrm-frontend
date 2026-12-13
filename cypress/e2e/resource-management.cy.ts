import { demoAuthorization, loginDemo } from '../support/reslabLogin';

describe('TO-89 · Administrarea unei resurse de către responsabilul de laborator', () => {
  it('creează, editează și găsește resursa modificată în Catalog după reîncărcare', () => {
    const name = `Multimetru de test TO-89 ${Date.now()}`;
    const renamed = `${name} (calibrat)`;

    loginDemo('ana.rusu@usv.ro');
    cy.visit('/resources');
    cy.get('button[aria-label="Listă"]').click();
    cy.contains('button', 'Adaugă resursă').click();
    cy.intercept('POST', '**/api/v1/resources').as('createResource');
    cy.get('[role="dialog"]').within(() => {
      cy.get('input[name="denumire"]').type(name);
      cy.get('[role="combobox"]').eq(0).click();
    });
    cy.contains('[role="option"]', /^Echipament$/).click();
    cy.get('[role="dialog"] [role="combobox"]').eq(1).click();
    cy.contains('[role="option"]', 'Laborator Electronică').click();
    cy.get('[role="dialog"]').contains('button', 'Salvează').click();
    cy.wait('@createResource').then(({ request, response }) => {
      expect(request.body.laboratorId).to.eq(2);
      expect(response?.statusCode).to.eq(201);
      cy.wrap(response?.body.id).as('resourceId');
    });

    cy.get('input[placeholder="Denumire sau specificații"]').type(name);
    cy.contains('tr', name).should('be.visible');
    cy.get(`button[aria-label="Editează ${name}"]`).click();

    cy.intercept('PUT', '**/api/v1/resources/*').as('renameResource');
    cy.get('[role="dialog"]').within(() => {
      cy.get('input[name="denumire"]').clear().type(renamed);
      cy.contains('button', 'Salvează').click();
    });
    cy.wait('@renameResource').its('response.statusCode').should('eq', 200);
    cy.contains('tr', renamed).should('be.visible');

    cy.reload();
    cy.get('button[aria-label="Listă"]').click();
    cy.get('input[placeholder="Denumire sau specificații"]').clear().type(renamed);
    cy.contains('tr', renamed).within(() => {
      cy.contains('Laborator Electronică').should('be.visible');
    });

    cy.get<number>('@resourceId').then((id) => {
      demoAuthorization().then((headers) =>
        cy.request({ method: 'DELETE', url: `/api/v1/resources/${id}`, headers, log: false }),
      );
    });
  });
});
