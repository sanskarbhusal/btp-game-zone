/// <reference types="cypress"/>
describe("[Analytics Page]", () => {
  beforeEach("Login", () => {
    cy.loginWithSession(
      Cypress.env("registeredEmail"),
      Cypress.env("registeredPassword")
    );
    cy.visit("");
    cy.visitAnalyticsPage();
  });

  it("Verify that user can direct to [Home] page.", () => {
    cy.get('img[width="28"]').should("be.visible").click();
    cy.url().should(
      "eq",
      "https://btp-staging.bajratechnologies.com/index.html"
    );
  });

  it("Verify social media access", () => {
    cy.get('img[alt="twitter-icon"]')
      .parent("a")
      .should("have.attr", "href")
      .and("include", "x.com/BajraTech");
    cy.get('img[alt="facebook-icon"]')
      .parent("a")
      .should("have.attr", "href")
      .and("include", "https://www.facebook.com/bajratechnologies");
    cy.get('img[alt="instagram-icon"]')
      .parent("a")
      .should("have.attr", "href")
      .and("include", "https://www.instagram.com/bajratech/");
    cy.get('img[alt="youtube-icon"]')
      .parent("a")
      .should("have.attr", "href")
      .and("include", "https://www.youtube.com/@bajra-technologies");
  });

  it("Verify Chart Card is visible and has correct Heading text in [Total Game Played based on Batch] sub-section", () => {
    cy.get(".chart-card.full-width").should("be.visible");
    cy.contains("h2", "Total Game Played based on Batch").should("be.visible");
  });

  it("Verify Canvas exists and is rendered in [Total Game Played based on Batch].", () => {
    cy.get("#favouriteChart").should("exist").and("be.visible");
    cy.get("#favouriteChart").should(($canvas) => {
      expect($canvas[0].width).to.be.greaterThan(0);
      expect($canvas[0].height).to.be.greaterThan(0);
    });
  });

  it("Verify Canvas exists after re-render in [Total Game Played based on Batch].", () => {
    cy.get("#favouriteChart").then((canvas) => {
      const initialWidth = canvas[0].width;
      cy.reload();
      cy.get("#favouriteChart").should((c) => {
        expect(c[0].width).to.eq(initialWidth);
      });
    });
  });

  it("Verify Line Chart is visible and has correct Heading text in [Weekly Gameplay Distribution (Current Week)] sub-section", () => {
    cy.get(".chart-card.full-width")
      .last()
      .should("be.visible")
      .within(() => {
        cy.contains("h2", "Weekly Gameplay Distribution (Current Week)").should(
          "be.visible"
        );
      });
  });

  it("Verify Canvas exists and is rendered in [Weekly Gameplay Distribution (Current Week)] sub-section.", () => {
    cy.get("#weeklyChart").should("exist").and("be.visible");
    cy.get("#weeklyChart").should(($canvas) => {
      expect($canvas[0].width).to.be.greaterThan(0);
      expect($canvas[0].height).to.be.greaterThan(0);
    });
  });

  it("Verify Canvas exists after re-render in [Weekly Gameplay Distribution (Current Week)].", () => {
    cy.get("#weeklyChart").then((canvas) => {
      const initialWidth = canvas[0].width;
      cy.reload();
      cy.get("#weeklyChart").should((c) => {
        expect(c[0].width).to.eq(initialWidth);
      });
    });
  });
});
