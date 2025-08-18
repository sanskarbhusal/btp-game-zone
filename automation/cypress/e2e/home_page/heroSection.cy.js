describe("Hero Slider Component", () => {
  let url;
  before(() => {
    cy.fixture("login_data/loginData.json").then(
      (data) => (user) => data.url.baseUrl
    );
  });
  beforeEach(() => {
    cy.visit(`/client/index.html`);
  });

  describe("Initialization", () => {
    it("should load all slides from config", () => {
      cy.get(".custom-hero-slide").should("have.length", 6);
    });

    it("should create navigation dots for each slide", () => {
      cy.get(".custom-hero-dot").should("have.length", 6);
    });

    it("should set first slide as active by default", () => {
      cy.get(".custom-hero-dot.custom-hero-active").should(
        "have.attr",
        "data-index",
        "0"
      );
    });
  });

  describe("Slide Content", () => {
    it("should display correct game information", () => {
      cy.get(".custom-hero-center-slide h3").should("contain", "Dragon Quest");
      cy.get(".custom-hero-center-slide p").should("contain", "Fantasy Forge");
    });

    it("should have proper image attributes", () => {
      cy.get(".custom-hero-center-slide img")
        .should(
          "have.attr",
          "src",
          "./assets/images/feature_graphics/right-section.png"
        )
        .and("have.attr", "alt", "Dragon Quest");
    });

    it("should have working View Details button", () => {
      cy.window().then((win) => {
        cy.stub(win, "alert").as("alertStub");
        cy.get(
          ".custom-hero-center-slide .custom-hero-view-details-btn"
        ).click();
        cy.get("@alertStub").should(
          "be.calledWith",
          "Viewing details for Dragon Quest"
        );
      });
    });
  });

  describe("Navigation", () => {
    it("should navigate to next slide on right arrow key", () => {
      cy.get("body").type("{rightarrow}");
      cy.get(".custom-hero-center-slide h3").should("contain", "Space Invader");
    });

    it("should navigate to previous slide on left arrow key", () => {
      cy.get("body").type("{leftarrow}");
      cy.get(".custom-hero-center-slide h3").should("contain", "Space Odyssey");
    });

    it("should navigate to specific slide when clicking dot", () => {
      cy.get('.custom-hero-dot[data-index="2"]').click();
      cy.get(".custom-hero-center-slide h3").should("contain", "Frogger");
    });

    it("should update active dot when changing slides", () => {
      cy.get('.custom-hero-dot[data-index="3"]').click();
      cy.get(".custom-hero-dot.custom-hero-active").should(
        "have.attr",
        "data-index"
      );
    });
    it("should apply bounce animation after first navigation", () => {
      cy.get(".custom-hero-center-slide").should(
        "not.have.class",
        "animate-bounce-center"
      );
      cy.get("body").type("{rightarrow}");
      cy.get(".custom-hero-center-slide").should(
        "have.class",
        "animate-bounce-center"
      );
    });
  });
});
