describe("Footer Component Tests", () => {
  beforeEach(() => {
    cy.visit("/client/index.html");
  });

  it("should display the footer with all main sections", () => {
    cy.get("footer").should("be.visible");
    cy.get(".footer-container").should("be.visible");
    cy.get(".footer-top").should("be.visible");
    cy.get(".footer-divider").should("be.visible");
    cy.get(".footer-bottom").should("be.visible");
  });

  it("should show the logo and branding text", () => {
    cy.get(".footer-left img")
      .should("be.visible")
      .and("have.attr", "src", "./assets/icons/Logo.svg");
    cy.get(".footer-left span").should("contain", "| Mini Games");
  });

  it("should contain all navigation links", () => {
    const expectedLinks = ["About", "Features", "Works", "Support"];
    expectedLinks.forEach((text) => {
      cy.contains(".footer-menu a", text).should("be.visible");
    });
  });

  it("should display all social media icons with proper labels", () => {
    const socialPlatforms = ["Twitter", "Facebook", "Instagram", "YouTube"];
    socialPlatforms.forEach((platform) => {
      cy.get(`.footer-icons a[aria-label="${platform}"]`).should("be.visible");
    });
  });

  it("should show copyright and policy links", () => {
    cy.get(".footer-bottom div:first-child").should(
      "contain",
      "© Copyright 2025, All Rights Reserved"
    );
    cy.contains(".footer-bottom a", "Privacy Policy").should("be.visible");
    cy.contains(".footer-bottom a", "Terms & Conditions").should("be.visible");
  });

  it("should have working navigation links", () => {
    cy.contains(".footer-menu a", "About").click();
    cy.url().should("include", "/about");
    cy.go("back");
    cy.contains(".footer-bottom a", "Privacy Policy").click();
    cy.url().should("include", "/privacy-policy");
  });

  describe("Accessibility", () => {
    it("should have proper ARIA labels for social icons", () => {
      cy.get(".footer-icons a").each(($el) => {
        cy.wrap($el).should("have.attr", "aria-label");
      });
    });
  });
});
