Cypress.Commands.add("login", (email, password) => {
  cy.visit("/pages/login.html");
  cy.get("#email").type(email);
  cy.get("#password").type(password);
  cy.get("button[type='submit']").click();
});

Cypress.Commands.add("loginWithSession", (email, password) => {
  cy.session([email, password], () => {
    cy.visit("/pages/login.html");
    cy.get("#email").type(email);
    cy.get("#password").type(password);
    cy.get("button[type='submit']").click();
    cy.get("#profile-icon").should("be.visible");
  });
});

Cypress.Commands.add("visitProfilePage", () => {
  cy.get("#profile-icon").should("be.visible").click();

  cy.get("#overlay")
    .should("be.visible")
    .within(() => {
      cy.get("div.profile-info").should("be.visible").click();
    });
});

Cypress.on("uncaught:exception", (err, runnable) => {
  return false;
});

Cypress.Commands.add("visitAnalyticsPage", () => {
  cy.get("#profile-icon").should("be.visible").click();
  cy.get("#analytics-page").should("be.visible").click();
});
