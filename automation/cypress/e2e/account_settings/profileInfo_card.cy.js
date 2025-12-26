/// <reference types="cypress"/>
describe("Automate [Account Settings] page", () => {
    let testData

    before("Load fixture", () => {
        cy.fixture("test-data.json").then((obj) => {
            testData = obj
        })
    })

    beforeEach("Log in", () => {
        cy.visit("" + Cypress.env("loginUrl"))
        cy.get("#email")
            .should("be.enabled")
            .type(testData.registeredEmail)

        cy.get("#password")
            .should("be.enabled")
            .type(testData.registeredPassword)

        cy.contains("button", "Login")
            .should("be.enabled")
            .click()
    })

    it("Verify that clicking Personal Info card should redirect to login page when login session has expired", () => {
        cy.get("#profile-icon").click()
        cy.get("#account-settings-page").click()
        cy.contains("a.account__card", "Personal Info").click()
        cy.url().should("include", "/pages/login")
    })
})