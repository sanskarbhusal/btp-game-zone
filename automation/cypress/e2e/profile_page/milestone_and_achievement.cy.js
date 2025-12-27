/// <reference types="cypress"/>

describe("[Milestones and Achievement]", () => {

    beforeEach("Login", () => {
        cy.loginWithSession(Cypress.env("registeredEmail"), Cypress.env("registeredPassword"))
        cy.visit("")
        cy.visitProfilePage()
    })

    it("[TC_MSA_001] Verify that [Milestones & Achievements] card is visible.", () => {
        cy.contains("div", "Milestones & Achievements")
            .should("be.visible")
    })

    it("[TC_MSA_002] Verify that [Game Collections] card is visible", () => {
        cy.contains("div", "Game Collections")
            .should("be.visible")
    })

    it("[TC_MSA_003] Verify that [Your Stats] card is visible.", () => {
        cy.contains("div", "Your Stats")
            .should("be.visible")
    })

    it("[TC_MSA_004] Verify that the user can navigate between  [Milestones] and [Achievements] in [Milestones & Achievements] card.", () => {
        cy.contains("div", "Milestones & Achievements")
            .within(() => {
                cy.contains("button", "Milestones")
                    .as("milestones-button")
                    .click()
                cy.get("@milestones-button")
                    .should("have.class", "active")

                cy.contains("button", "Achievements")
                    .as("achievements-button")
                    .click()
                cy.get("@achievements-button")
                    .should("have.class", "active")
            })
    })

    it("[TC_MSA_005] Verify that clicking on [View all] button in [Milestones & Achievements] card displays [Milestones] modal.", () => {
        cy.contains("div", "Milestones & Achievements")
            .should("be.visible")
            .within(() => {
                cy.get("#view-all-button")
                    .click()
            })
        cy.get("div.milestone-modal-content").within(() => {
            cy.contains("p", "Milestones").should("be.visible")
        })
    })

    it("[TC_MSA_006] Verify that the user can navigate between  [Your Uploads] and [Favourites] in [Game Collections] card.", () => {
        cy.contains("div", "Game Collections").within(() => {
            cy.contains("button", "Your Uploads")
                .as("your-uploads-button")
                .click()
            cy.get("@your-uploads-button")
                .should("have.class", "acitve")
        })

        cy.contains("div", "Game Collections").within(() => {
            cy.contains("button", "Favourites")
                .as("favourites-button")
                .click()
            cy.get("@favourites-button")
                .should("have.class", "acitve")
        })
    })

    it("[TC_MSA_007] Verify that [Your Stats] card shows [Games Played], [Play Streak] and [Favourite Games].", () => {
        cy.contains("div.your-stats", "Your Stats").within(() => {
            cy.contains("p", "Games Played").next().should("have.id", "games-played-stat")
            cy.contains("p", "Play Streak").next().should("have.id", "play-streak-stat")
            cy.contains("p", "Favourite Games").next().should("have.id", "favourite-games-stat")
        })
    })
})