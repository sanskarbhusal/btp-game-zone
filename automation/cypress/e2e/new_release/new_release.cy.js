
describe('Validate the working of New Release Games Page', () => {

  beforeEach(() => {
    // Visit home page (sidebar visible)
    cy.visit('/'); // Change to your base URL
  });

  it('Verify that the New Release page link should be visible in sidebar for navigation', () => {
    // Navigate to the application and open new release page from sidebar
    cy.visit('/client/index.html') //home page
    cy.get('body > div.navbar > div.logo > button').click() //click on the sidebar button
    .should('contain.text', 'Newly Released');
  });

  it('Verify that clicking the New Release link in the sidebar should navigate to the New Release page', () => {
    cy.visit('/client/index.html') //home page
    cy.get('body > div.navbar > div.logo > button').click()
    cy.get('#category-dropdown > li:nth-child(2)').click() //click on the New Release category   
    cy.url().should('include', '/new-releases')
    cy.contains('New Released Games').should('be.visible');
  });

  it('Verify that New Release page should display all (12 games) BajraBali batch games', () => {
    cy.visit('client/pages/newrelease.html')
    cy.get('#gamesGrid').should('have.length', 12);
  });


  it('Verify that all games in New Release should follow “BajraBali - Game name” naming format', () => {
    cy.visit('client/pages/newrelease.html')
    cy.get('.game-info')
    .each(($game) => {
     const gameName = $game.text().trim()
     expect(gameName).to.match(/^BajraBali\s*-\s*.+/)
   });
   });
  });

  it('Verify that clicking on any game in New Release navigates to the correct Game Detail page', () => {
    cy.visit('client/pages/newrelease.html')
    cy.get('.game-info') 
      .first() 
      .click(); // Click on the first game

    // Assert that the URL includes some game detail path, e.g., /game-detail/ or similar
    cy.url().should('include', '/game-detail'); // Adjust based on actual route

    // Verify that the game detail page has expected content (e.g., title or identifier)
    cy.get('.game-title') // Adjust selector to match actual game title element
      .should('be.visible');
  });
