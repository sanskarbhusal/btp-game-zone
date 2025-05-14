describe("User Details Page Tests", () => {
  const birthdate = "2000-01-15";
  const gender = "Male";

  const generateUniqueEmail = () => {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 10);
    const uniqueEmail = `test.user.${timestamp}.${randomString}@bajratechnologies.com`;
    const uniqueUsername = `TestUser${timestamp}${randomString}`;
    return { uniqueEmail, uniqueUsername };
  };

  beforeEach(() => {
    cy.visit("/client/pages/signup.html");
    const { uniqueEmail } = generateUniqueEmail();
    cy.get("#email").type(uniqueEmail, { parseSpecialCharSequences: false });
    cy.get("#password").type(Cypress.env("validPassword"));
    cy.get("#terms").check();
    cy.get(".signup__submit-button").click();

    cy.location("pathname", { timeout: 10000 }).should(
      "eq",
      "/client/pages/userdetails.html"
    );
  });

  it("should display the user details page correctly", () => {
    cy.get(".user__title").should("contain", "User Details");
    cy.get("#username").should("exist");
    cy.get("#birthdate").should("exist");
    cy.get("#gender").should("exist");
    cy.get(".user__submit-button").should("exist");
  });

  it("should allow the user to fill in the user details form", () => {
    const { uniqueUsername } = generateUniqueEmail();

    cy.get("#username", { timeout: 10000 })
      .clear()
      .type(uniqueUsername)
      .should("have.value", uniqueUsername);
    cy.get("#birthdate").type(birthdate).should("have.value", birthdate);
    cy.get("#gender").select(gender).should("have.value", gender);
  });

  it("should allow the user to submit the user details form", () => {
    const { uniqueUsername } = generateUniqueEmail();

    cy.get("#username").clear().type(uniqueUsername);
    cy.get("#birthdate").type(birthdate);
    cy.get("#gender").select(gender);
    cy.get(".user__submit-button")
      .should("be.visible")
      .should("be.enabled")
      .click();
  });

  it("should show error for username less than 5 characters", () => {
    cy.get("#username").clear().type("test");
    cy.get("#birthdate").type(birthdate);
    cy.get("#gender").select(gender);
    cy.get(".user__submit-button").click();

    cy.get("#userdetails_username_error")
      .should("be.visible")
      .should(
        "contain",
        "Username is required and must be at least 5 characters long."
      );
  });

  it("should show error when submitting form without birthdate", () => {
    const { uniqueUsername } = generateUniqueEmail();

    cy.get("#username").clear().type(uniqueUsername);
    cy.get("#gender").select(gender);
    cy.get(".user__submit-button").click();
    cy.get("#userdetails_birthdate_error")
      .should("be.visible")
      .should("contain", "Please enter birthdate");
  });
});
