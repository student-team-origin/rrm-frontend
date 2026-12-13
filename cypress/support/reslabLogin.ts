/** Autentifică prin interfață un cont din baza de test fără 2FA. */
export function loginDemo(email: string) {
  cy.intercept('POST', '**/api/v1/auth/login').as('demoLogin');
  cy.visit('/login', {
    onBeforeLoad(window) {
      window.sessionStorage.clear();
    },
  });
  cy.env(['E2E_PASSWORD']).then(({ E2E_PASSWORD }) => {
    cy.get('#login-email').type(email);
    cy.get('#login-password').type(typeof E2E_PASSWORD === 'string' ? E2E_PASSWORD : 'parola123', {
      log: false,
    });
  });
  cy.contains('button', 'Intră în cont').click();
  cy.wait('@demoLogin')
    .its('response.body.tokens.accessToken', { log: false })
    .should('be.a', 'string');
  cy.location('pathname').should('eq', '/dashboard');
}

export function demoAuthorization() {
  return cy.window({ log: false }).then((window) => {
    const token = window.sessionStorage.getItem('rrm.token');
    if (!token) throw new Error('Sesiunea contului de test nu a fost inițializată.');
    return { Authorization: `Bearer ${token}` };
  });
}
