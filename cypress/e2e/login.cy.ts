describe('Credentials Login Test', () => {
  it('Successfully logs in', () => {
    cy.visit('http://localhost:3000/login')

    cy.get('input[name=email]').type('test@yahoo.com')

    cy.get('button[type=submit]').click()

    cy.url().should('include', '/app/login?email=test@yahoo.com&provider=CREDENTIALS');

    cy.get('input[name=password]').type('7Ksqr26@!iy4Kbf')

    cy.get('button[type=submit]').click()

    cy.url().should('eq', 'http://localhost:3000/');

    cy.get('#session-user-email').should('contain', 'Signed in as: test@yahoo.com');
  })
})