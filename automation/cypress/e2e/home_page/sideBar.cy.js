describe("Sidebar Component Tests", () => {
  describe("Logged Out State", () => {
    beforeEach(() => {
      cy.visit("/client/index.html");
      cy.get("#profile-section").should("not.be.visible");
    });

    it("should show hamburger icon and logo", () => {
      cy.get(".btn-sidebar-collapse img")
        .should("be.visible")
        .and("have.attr", "src", "./assets/icons/hamburger-icon.svg");
      cy.get("#sidebar-brand")
        .should("be.visible")
        .and("have.attr", "src", "./assets/images/bajra_logo.png");
    });

    it("should show guest message and login button", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();
      cy.get(".sidebar-guest p")
        .should("be.visible")
        .and("contain", "Log in to track your game progress");
      cy.get(".sidebar-guest .btn-outline-base")
        .should("be.visible")
        .and("contain", "Login");
    });

    it("should navigate to login page when clicking login button", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();
      cy.get(".sidebar-guest .btn-outline-base").click();
      cy.url().should("include", "/pages/login.html");
    });

      it("should display category dropdown with items", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();
      cy.get(".btn-sidebar-dropdown:first-child")
        .should("be.visible")
        .and("contain", "CATEGORY");
      cy.get("#category-dropdown li").should("have.length.at.least", 3);
      cy.get("#category-dropdown li a").each(($el) => {
        cy.wrap($el).should("be.visible");
      });
    });

    it("should display collection dropdown with items", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();
          
      cy.get(".btn-sidebar-dropdown").eq(1)
        .should("be.visible")
        .and("contain", "COLLECTION");
      cy.get("#collection-dropdown li").should("have.length.at.least", 3);
      cy.get("#collection-dropdown li a").each(($el) => {
        cy.get("#sidebar-footer").scrollIntoView();
        cy.wrap($el).should("be.visible");
      });
    });
    it("should show copyright footer", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();
      cy.get("#sidebar-footer").scrollIntoView();
      cy.get("#sidebar-footer")
        .should("be.visible")
        .and("contain", "© 2025 Bajra | Mini Games");
    });
  });

  describe("Logged In State", () => {
    let user;
    before(() => {
      cy.fixture("login_data/loginData.json").then((data) => (user = data));
    });

    beforeEach(() => {
      cy.session("authenticated", () => {
        //login command
        cy.login(user.email, user.password);
        cy.wait(300);
      });
      cy.visit("/client/index.html");
      cy.get("#profile-section").should("be.visible");
    });

    it.skip("should display user navigation items", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();

      cy.get(".sidebar-loggedin").should("be.visible");
      cy.get(".sidebar-loggedin li").should("have.length.at.least", 2);
      cy.contains(".sidebar-nav-link", "Recently Played").should("be.visible");
      cy.contains(".sidebar-nav-link", "Favorites").should("be.visible");
    });

    it("should not show guest message when logged in", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();
      cy.get(".sidebar-guest").should("not.be.visible");
    });

    it("should display category dropdown with items", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();

      cy.get("#category-dropdown li").should("have.length.at.least", 3);
      cy.contains("#category-dropdown a", "Hot picks").should("be.visible");
      cy.contains("#category-dropdown a", "Newly Released").should(
        "be.visible"
      );
    });

    it("should display collection dropdown with items", () => {
      cy.get(".btn-sidebar-collapse").eq(0).click();

      cy.get("#collection-dropdown li").should("have.length.at.least", 3);
      cy.contains("#collection-dropdown a", "Bug On Wire").should("be.visible");
      cy.contains("#collection-dropdown a", "VR Games").should("be.visible");
    });

     it("should toggle category dropdown visibility", () => {
       cy.get(".btn-sidebar-collapse").eq(0).click();
       cy.get("#category-dropdown").should("have.class", "active");
       cy.get(".btn-sidebar-dropdown:first-child")
         .should("be.visible")
         .and("contain", "CATEGORY");
       cy.get("#category-dropdown").should("have.class", "active");
       cy.get(".btn-sidebar-dropdown:first-child").eq(0).click();
       cy.get("#category-dropdown").should("not.have.class", "active");
     });

     it("should toggle collection dropdown visibility", () => {
       cy.get(".btn-sidebar-collapse").eq(0).click();
       cy.get("#category-dropdown").should("have.class", "active");
       cy.get(".btn-sidebar-dropdown:first-child")
         .should("be.visible")
         .and("contain", "COLLECTION");
       cy.get("#category-dropdown").should("have.class", "active");
       cy.get(".btn-sidebar-dropdown:first-child").eq(0).click();
       cy.get("#category-dropdown").should("not.have.class", "active");
     });
  });
});
