Cypress.Commands.add("login", (email, password) => {
  cy.visit("/pages/login.html");
  cy.get("#email").type(email);
  cy.get("#password").type(password);
  cy.get("button[type='submit']").click();
});

Cypress.on('uncaught:exception', (err, runnable) => {
  return false;
});
