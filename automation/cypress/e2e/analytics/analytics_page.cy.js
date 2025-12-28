describe("[Analytics] page", () => {
  beforeEach("Login", () => {
    cy.fixture("credentials").then((credentials) => {
      cy.visit("https://btp-staging.bajratechnologies.com/pages/login.html");
      cy.get("#email").clear().type(credentials.email);
      cy.get("#password").clear().type(credentials.password);
      cy.get("button[type='submit']").click();
      cy.url().should("not.include", "login", { timeout: 10000 });
      cy.visit("https://btp-staging.bajratechnologies.com/index.html");
    });
  });

  it("[TC_ANA_003] Should display analytics icon next to analytics option", () => {
    cy.get("#profile-icon").click();
    cy.get("#analytics-page")
      .find("img")
      .should("exist")
      .and("be.visible")
      .and("have.attr", "src")
      .and("include", "analytics");
  });

  it("[TC_ANA_004] Should redirect to anlaytics dashboard from non-analytics page", () => {
    cy.url().should("not.include", "analytics");

    cy.get("#profile-icon").click();
    cy.get("#analytics-page").click();

    cy.url().should("include", "analytics");
    cy.get("body", { timeout: 10000 }).should("contain", "Analytics Dashboard");
  });
});
