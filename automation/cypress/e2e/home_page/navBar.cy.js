describe("Header Section Tests", () => {
//   let url;
//   before(() => {
//   cy.fixture("login_data/loginData.json").then((data) => {
//     url = data.url.baseUrl;
//   });
// });

  describe("Logged Out View", () => {
    beforeEach(() => {
      cy.visit("/client/index.html");
      cy.get("#profile-section").should("not.be.visible");
    });

    it("should verify navigation bar visibility and structure", () => {
      cy.get(".navbar").should("be.visible");
      cy.get(".logo").should("be.visible");
      cy.get(".navbar-right").should("be.visible");
    });

    it("should verify hamburger menu button", () => {
      cy.get(".btn-sidebar-collapse img")
        .should("be.visible")
        .and("have.attr", "src", "./assets/icons/hamburger-icon.svg");
    });

    it("should redirect to homepage when clicking logo", () => {
      cy.get("#sidebar-brand").click();
      cy.url().should("eq", url);
    });

    it("should verify login button visibility", () => {
      cy.get("#login-button").should("be.visible").and("contain", "Login");
    });

    it("should verify navigation to login page when clicking login button", () => {
      cy.get("#login-button").click();
      cy.url().should("include", "/login");
    });

    it("should verify search bar is clickable", () => {
      cy.get(".search-bar input").type("test");
      cy.get(".search-button").click();
    });

    it("should verify proper visibility on mobile viewport", () => {
      cy.viewport(320, 800);
      cy.get(".navbar").should("be.visible");
    });

    it("should display correctly on desktop viewport", () => {
      cy.viewport(1024, 800);
      cy.get(".navbar").should("be.visible");
      cy.get(".search-bar input").should("be.visible");
    });
  });

  describe("Logged In View", () => {
    let user;
    before(() => {
      cy.fixture("login_data/loginData.json").then((data) => (user = data));
    });

    beforeEach(() => {
      cy.session("authenticated", () => {
        //login command
        cy.login(user.email, user.password);
        cy.wait(200);
      });
      cy.visit("/index.html");
    });

    it("should verify profile section visibility", () => {
      cy.get("#profile-section").should("be.visible");
      cy.get("#profile-icon")
        .should("be.visible")
        .and("have.attr", "src", "./assets/icons/Logo.svg");
    });

    it("should verify profile dropdown functionality", () => {
      cy.get("#profile-icon").click();
      cy.get("#overlay").should("be.visible");
      cy.get(".profile-info img")
        .should("be.visible")
        .and("have.attr", "src", "./assets/icons/Logo.svg");
      cy.get("#profile-name").should("contain", `${user.name}`);
      cy.get("#profile-email").should("contain", `${user.email}`);

      cy.get(".menu li").should("have.length", 3);
      cy.contains(".menu li", "Account Settings")
        .should("be.visible")
        .find("img")
        .should("have.attr", "src", "./assets/icons/Settings.svg");
      cy.contains(".menu li", "Sync Manifest")
        .should("be.visible")
        .find("img")
        .should("have.attr", "src", "./assets/icons/sync-icon.svg");
    });

    it("should verify sign out functionality", () => {
      cy.get("#profile-icon").click();
      cy.get("#signout-button").click();
      cy.wait(100);
      cy.get("#login-button").should("be.visible");
    });

    it("should maintain header visibility when logged in", () => {
      cy.viewport(1024, 800);
      cy.get(".navbar").should("be.visible");
      cy.get(".search-bar input").should("be.visible");
    });
  });
});

// cypress/e2e/searchBar/searchBar.cy.js

describe('Search Bar Functionality', () => {

  beforeEach(() => {
    // Navigate to homepage before each test
    cy.visit('/');
  });

  // TC_SB_004
  it('Verify proper message when input has no match', () => {
    cy.get('.search-content').type('zxqwe123');
    cy.contains('No games found matching your search').should('be.visible');
  });

  // TC_SB_005
  it('Verify extremely long string should not crash or lag search', () => {
    const longString = 'x'.repeat(100);
    cy.get('.search-content').type(longString);
    cy.contains('No games found matching your search').should('be.visible');
  });

  // TC_SB_006
  it('Verify pressing Esc key should close dropdown', () => {
    cy.get('.search-content').type('Bubble');
    cy.get('[data-testid="search-dropdown"]').should('be.visible');
    cy.get('.search-content').type('{esc}');
    cy.get('[data-testid="search-dropdown"]').should('not.exist');
  });

  // TC_SB_007
  it('Verify that leading/trailing spaces do not affect search result', () => {
    cy.get('.search-content').type('  Breakout  ');
    cy.contains('Breakout').should('be.visible');
  });

  // TC_SB_008
  it('Verify user can search using full game name', () => {
    cy.get('.search-content').type('Bajrabali Breakout');
    cy.contains('BajraBali_Breakout').should('be.visible');
  });

  // TC_SB_009
  it('Verify partial game name search', () => {
    cy.get('.search-content').type('Flappy');
    cy.get('[data-testid="search-dropdown"] li')
      .should('contain.text', 'Flappy');
  });

  // TC_SB_010
  it('Verify search by developer name', () => {
    cy.get('.search-content').type('Rohisha Shrestha');
    cy.get('[data-testid="search-dropdown"]').should('contain.text', 'Rohisha Shrestha');
  });

  // TC_SB_011
  it('Verify suggestions update dynamically', () => {
    const searchSteps = ['S', 'Sp', 'Spa', 'Spac', 'Space'];
    searchSteps.forEach(step => {
      cy.get('.search-content').clear().type(step);
      cy.get('[data-testid="search-dropdown"]').should('be.visible');
    });
  });

  // TC_SB_012
  it('Verify similar game names appear in dropdown', () => {
    cy.get('.search-content').type('Bubble');
    cy.get('[data-testid="search-dropdown"]').should('contain.text', 'Bubble');
  });

  // TC_SB_013
  it('Verify search works regardless of case', () => {
    cy.get('.search-content').type('BREAKOUT');
    cy.get('[data-testid="search-dropdown"]').should('contain.text', 'Breakout');
  });

  // TC_SB_015
  it('Verify selecting game redirects to correct detail page', () => {
    cy.get('.search-content').type('Breakout');
    cy.contains('Breakout').click();
    cy.url().should('include', '/games/breakout');
  });

  // TC_SB_016
  it('Verify pressing Enter without input does not redirect', () => {
    cy.get('.search-content').click().type('{enter}');
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });

  

});


