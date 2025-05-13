describe("Header Section Tests", () => {
  let url;
  before(() => {
    cy.fixture("login_data/loginData.json").then(
      (data) => (user) => data.url.baseUrl
    );
  });

  describe("Logged Out View", () => {
    beforeEach(() => {
      cy.visit("/index.html");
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
