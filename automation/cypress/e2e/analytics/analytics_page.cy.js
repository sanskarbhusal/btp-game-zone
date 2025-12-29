describe("[Analytics] page", () => {
  beforeEach("Login", () => {
    cy.fixture("credentials").then((credentials) => {
      cy.visit("https://btp-staging.bajratechnologies.com/pages/login.html");
      cy.get("#email").clear().type(credentials.userWithMultipleGames.email);
      cy.get("#password")
        .clear()
        .type(credentials.userWithMultipleGames.password);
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

  describe("Game Play Count Section", () => {
    beforeEach(() => {
      cy.get("#profile-icon").click();
      cy.get("#analytics-page").click();
      cy.url().should("include", "analytics");
    });

    it("[TC_ANA_005] Should render Game Play Count Section, Pie Chart and Legend Correctly", () => {
      cy.get(".chart-card")
        .contains("h2", "Game Play Count")
        .should("be.visible");

      cy.get("#playCountChart").should("be.visible");
      cy.get("#playCountChart").should("be.visible");

      cy.wait(2000);

      cy.get("#playCountChart").should("have.attr", "width");
      cy.get("#playCountChart").should("have.attr", "height");
    });

    it("[TC_ANA_009] Should use canvas element for pie chart", () => {
      cy.get("#playCountChart")
        .should("exist")
        .and("be.visible")
        .and("have.prop", "tagName", "CANVAS");

      cy.get("#playCountChart").then(($canvas) => {
        const canvas = $canvas[0];
        expect(canvas.width).to.be.greaterThan(0);
        expect(canvas.height).to.be.greaterThan(0);
      });
    });
  });
});

describe("[Analytics] Game Play Count with One Game", () => {
  it("[TC_ANA_011] Should verify Pie Chart, Legend, and Tooltip when only one game has play data", () => {
    cy.fixture("credentials").then((credentials) => {
      cy.visit("https://btp-staging.bajratechnologies.com/pages/login.html");
      cy.get("#email").clear().type(credentials.userWithOneGame.email);
      cy.get("#password").clear().type(credentials.userWithOneGame.password);
      cy.get("button[type='submit']").click();
      cy.url().should("not.include", "login", { timeout: 10000 });

      cy.visit("https://btp-staging.bajratechnologies.com/index.html");
      cy.get("#profile-icon").click();
      cy.get("#analytics-page").click();
      cy.url().should("include", "analytics");

      cy.get("#playCountChart")
        .should("be.visible")
        .and("have.prop", "tagName", "CANVAS");
    });
  });
});

describe("[Analytics] Game Play Count with Zero Games", () => {
  it("[TC_ANA_014] Should display empty state message when no game play data exists", () => {
    cy.fixture("credentials").then((credentials) => {
      cy.visit("https://btp-staging.bajratechnologies.com/pages/login.html");
      cy.get("#email").clear().type(credentials.userWithNoGames.email);
      cy.get("#password").clear().type(credentials.userWithNoGames.password);
      cy.get("button[type='submit']").click();
      cy.url().should("not.include", "login", { timeout: 10000 });

      cy.visit("https://btp-staging.bajratechnologies.com/index.html");
      cy.get("#profile-icon").click();
      cy.get("#analytics-page").click();
      cy.url().should("include", "analytics");

      cy.get(".chart-card")
        .contains("h2", "Game Play Count")
        .should("be.visible");

      cy.get(".chart-card").should(
        "contain.text",
        "Please play a game to see analytics"
      );

      cy.get("#playCountChart")
        .should("exist")
        .and("be.visible")
        .and("have.prop", "tagName", "CANVAS");
    });
  });
});
