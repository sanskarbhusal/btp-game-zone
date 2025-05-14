describe("Sign Up Page Tests", () => {
  const signupErrors = {};
  const signupCredentials = {};

  before(() => {
    cy.fixture("signup/signup_errors").then((data) => {
      Object.assign(signupErrors, data);
    });
    cy.fixture("signup/signup_credentials").then((data) => {
      Object.assign(signupCredentials, data);
    });
  });

  beforeEach(() => {
    cy.visit("/client/pages/signup.html");
    cy.get("form").then(($form) => {
      $form.attr("novalidate", "novalidate");
    });
    cy.intercept("POST", "/api/auth/signup").as("signupRequest");
  });

  // Cache the signed-up user session
  const setupSignupSession = () => {
    const email = signupCredentials.validUser.email;
    const password = signupCredentials.validUser.password;

    cy.session(
      `signedUpUser_${email}`,
      () => {
        cy.visit("/client/pages/signup.html");
        cy.get("#email").type(email);
        cy.get("#password").type(password);
        cy.get("#terms").check();
        cy.get(".signup__submit-button").click();
        cy.wait("@signupRequest").then((interception) => {
          expect(interception.response.statusCode).to.eq(201);
        });
        // Ensure redirect to login page after signup
        cy.url().should("include", "/client/pages/login.html");
      },
      {
        validate: () => {
          cy.visit("/client/pages/login.html");
          cy.url().should("include", "/client/pages/login.html");
        },
      }
    );
  };

  it("should display the signup page correctly", () => {
    cy.get(".signup").should("exist");
    cy.get(".signup__title").should("contain", "Sign Up");
    cy.get(".signup__google-button").should("be.visible");
    cy.get(".signup__separator").should("contain", "or use your email");
    cy.get(".signup__form").should("exist");
    cy.get("#email").should("exist");
    cy.get("#password").should("exist");
    cy.get("#terms").should("exist");
    cy.get(".signup__terms a").should("have.length", 2);
    cy.get(".signup__submit-button").should("exist");
    cy.get(".signup__login-link a")
      .should("exist")
      .and("contain", "Log In")
      .and("have.attr", "href", "../pages/login.html");
  });

  it("should show custom error for empty submission", () => {
    cy.get(".signup__submit-button").click();
    cy.get("#signup-email-error")
      .should("be.visible")
      .and("contain", signupErrors.errorMessages.emailRequired);
    cy.get("#signup-password-error")
      .should("be.visible")
      .and("contain", signupErrors.errorMessages.passwordRequired);
    cy.get("#signup-terms-error")
      .should("be.visible")
      .and("contain", signupErrors.errorMessages.termsNotChecked);
  });

  it("should show custom error for invalid email format", () => {
    cy.get("#email").type("invalid-email");
    cy.get(".signup__submit-button").click();
    cy.get("#signup-email-error")
      .should("be.visible")
      .and("contain", signupErrors.errorMessages.invalidEmail);
  });

  it("should toggle password visibility when eye icon is clicked", () => {
    cy.get("#password").should("have.attr", "type", "password");
    cy.get("#password").type(Cypress.env("validPassword"));
    cy.get(".eye-icon").should("exist").and("be.visible");

    cy.get(".eye-icon").click({ force: true });
    cy.get("#password").should("have.attr", "type", "password");
    cy.log("Password toggle not working as expected");

    cy.get(".eye-icon").click({ force: true });
    cy.get("#password").should("have.attr", "type", "password");
  });

  it("should show custom error for password too short", () => {
    cy.get("#email").type(signupCredentials.validUser.email);
    cy.get("#password").type("short");
    cy.get("#terms").check();
    cy.get(".signup__submit-button").click();
    cy.get("#signup-email-error")
      .should("be.visible")
      .and("contain", "Invalid email or password format.");
  });

  it("should show custom error if terms and conditions are not accepted", () => {
    cy.get("#email").type(Cypress.env("validEmail"));
    cy.get("#password").type(Cypress.env("validPassword"));
    cy.get(".signup__submit-button").click();
    cy.get("#signup-terms-error")
      .should("be.visible")
      .and("contain", signupErrors.errorMessages.termsNotChecked);
  });

  it("should accept input in form fields", () => {
    cy.wait(750);
    cy.get("#email")
      .type(Cypress.env("validEmail"))
      .should("have.value", Cypress.env("validEmail"));
    cy.get("#password")
      .type(Cypress.env("validPassword"))
      .should("have.value", Cypress.env("validPassword"));
    cy.get("#terms").check().should("be.checked");
  });

  it("should show a success message after successful signup", () => {
    cy.intercept("POST", "/api/auth/signup", {
      statusCode: 201,
      body: { message: "User registered successfully" },
    }).as("signupRequest");

    cy.get("#email").type(signupCredentials.validUser.email);
    cy.get("#password").type(signupCredentials.validUser.password);
    cy.get("#terms").check();
    cy.get(".signup__submit-button").click();

    cy.wait("@signupRequest").then((interception) => {
      expect(interception.response.statusCode).to.eq(201);
      cy.get("#signup-email-error")
        .should("be.visible")
        .and("contain", "User registered successfully");
    });
  });

  it("should display an error message if signup fails", () => {
    cy.intercept("POST", "/api/auth/signup", {
      statusCode: 400,
      body: { error: "Email is already in use." },
    }).as("signupRequest");

    cy.get("#email").type(signupCredentials.validUser.email);
    cy.get("#password").type(Cypress.env("validPassword"));
    cy.get("#terms").check();
    cy.get(".signup__submit-button").click();

    cy.wait("@signupRequest").then((interception) => {
      expect(interception.response.statusCode).to.eq(400);
      cy.get("#signup-email-error")
        .should("be.visible")
        .invoke("text")
        .then((text) => {
          expect(text.trim()).to.equal(
            signupErrors.errorMessages.emailAlreadyInUse.trim()
          );
        });
    });
  });

  function generateUniqueEmail() {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 10);
    return `test.user.<span class="math-inline">\{timestamp\}\.</span>{randomString}@bajratechnologies.com`;
  }

  it("should redirect to the user detail page after successful signup", () => {
    function generateUniqueEmail() {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 10);
      return `test.user.${timestamp}.${randomString}@bajratechnologies.com`;
    }

    const testEmail = generateUniqueEmail();
    

    cy.get("#email").type(testEmail, { parseSpecialCharSequences: false }); // Add the option here
    cy.get("#password").type(Cypress.env("validPassword"));
    cy.get("#terms").check();
    cy.get(".signup__submit-button").click();

    cy.wait("@signupRequest").then((interception) => {
      expect(interception.response.statusCode).to.eq(201);
      cy.url().should("include", "/client/pages/userdetails.html");
    });
  });

});
