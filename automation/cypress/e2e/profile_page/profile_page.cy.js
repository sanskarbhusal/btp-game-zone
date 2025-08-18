describe('Profile Page Tests - Using Provided Classes Only', () => {

  beforeEach(() => {
    cy.visit('/client/pages/profile.html'); // profile page URL
  });

  it('Verify that profile-info section displays user photo, name, and email', () => {
    cy.get('.profile-info').should('be.visible');

// User photo
cy.get('.profile-info img').should('be.visible');

// User name
cy.get('.profile-info .users-name')
  .should('be.visible')
  .and('not.be.empty');

// User email
cy.get('.profile-info .user-email')
  .should('be.visible')
  .and('contain.text', '@');
  });

  it('Verify that the Edit My Profile button is visible and clickable', () => {
    cy.get('.account-card').should('be.visible').click();
    cy.get('.account-card').should('be.visible'); // Still visible after click
  });

  it('Verify that the your-stats box is visible and contains Favourite Games info', () => {
    cy.get('.your-stats').should('be.visible');

cy.get('.your-stats .stats-info')
  .should('be.visible')
  .and('contain.text', 'Favourite Games');
  });

  it('Verify that the game-collection box is visible', () => {
    cy.get('.game-collection').should('be.visible');
  });

  it('Verify that the favorites button inside game collection is visible', () => {
    cy.get('.game-collection .active').should('be.visible');
  });

  it('Verify that the background image behind profile info is visible', () => {
    cy.get('.full-width-image').should('be.visible');
  });

});