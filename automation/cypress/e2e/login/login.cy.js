describe("Login Page Tests", () => {
  const testData = {};

  before(() => {
    cy.fixture("login/login_error").then((data) => {
      Object.assign(testData, data);
    });
  });

  const loginWithSession = () => {
    const email = Cypress.env("validEmail");
    const password = Cypress.env("validPassword");

    cy.session(
      `loggedInUser_${email}`,
      () => {
        cy.visit(Cypress.env("loginUrl"));
        cy.get("#email").type(email);
        cy.get("#password").type(password);
        cy.get(".login__submit-button").click();
        cy.url().should("eq", `${Cypress.config().baseUrl}/client/index.html`);
      },
      {
        validate: () => {
          cy.visit(`${Cypress.config().baseUrl}/client/index.html`);
          cy.url().should(
            "eq",
            `${Cypress.config().baseUrl}/client/index.html`
          );
        },
      }
    );
  };

  beforeEach(() => {
    Cypress.session.clearAllSavedSessions();
    cy.visit(Cypress.env("loginUrl"));
    cy.get("form").then(($form) => {
      $form.attr("novalidate", "novalidate");
    });
  });

  it("should display the login page correctly", () => {
    cy.get(".login").should("exist");
    cy.get(".login__title").should("contain", "Log In");
    cy.get(".login__google-button").should("be.visible");
    cy.get(".login__separator").should("contain", "or use your email");
    cy.get(".login__form").should("exist");
    cy.get("#email").should("exist");
    cy.get("#password").should("exist");
    cy.get(".login__submit-button").should("exist");
  });

  it("should show custom error for empty submission", () => {
    cy.get(".login__submit-button").click();
    cy.get("#email-error")
      .should("be.visible")
      .and("contain", testData.errorMessages.emailRequired);
    cy.get("#password-error")
      .should("be.visible")
      .and("contain", testData.errorMessages.passwordRequired);
  });

  it("should show custom error for invalid email format", () => {
    cy.get("#email").type("invalid-email");
    cy.get(".login__submit-button").click();
    cy.get("#email-error")
      .should("be.visible")
      .and("contain", testData.errorMessages.invalidEmail);
  });

  it("should show custom error for wrong credentials", () => {
    cy.get("#email").type(testData.invalidUser.email);
    cy.get("#password").type(testData.invalidUser.password);
    cy.get(".login__submit-button").click();
    cy.get("#email-error")
      .should("be.visible")
      .and("contain", testData.errorMessages.invalidEmail);
  });

  it("should create and use login session", () => {
    loginWithSession();

    cy.visit(`${Cypress.config().baseUrl}/client/index.html`);
    cy.url().should("eq", `${Cypress.config().baseUrl}/client/index.html`);
  });

  it("should reuse existing session", () => {
    loginWithSession();
    cy.visit(Cypress.env("loginUrl"));
    cy.url().should("eq", `${Cypress.config().baseUrl}/client/index.html`);
  });
});
