describe('Login Test', () => {
  // it('Successful Login and Logout', () => {
  //   cy.visit('http://localhost:3000/login')

  //   cy.get('input[name=email]').type('test@yahoo.com')

  //   cy.get('button[type=submit]').click()

  //   cy.url().should('include', '/app/login?email=test@yahoo.com&provider=CREDENTIALS');

  //   cy.get('input[name=password]').type('7Ksqr26@!iy4Kbf')

  //   cy.get('button[type=submit]').click()

  //   cy.url().should('eq', 'http://localhost:3000/');

  //   cy.get('#session-user-email').should('contain', 'Signed in as: test@yahoo.com');

  //   cy.get('#sign-out').click()

  //   cy.get('a[href="/login"]').should('exist');
  // })
  // it('Invalid Password', () => {
  //   cy.visit('http://localhost:3000/login')

  //   cy.get('input[name=email]').type('test@yahoo.com')

  //   cy.get('button[type=submit]').click()

  //   cy.url().should('include', '/app/login?email=test@yahoo.com&provider=CREDENTIALS');

  //   cy.get('input[name=password]').type('wrongpassword')

  //   cy.get('button[type=submit]').click()

  //   cy.get('#\\:r0\\:-form-item-message').should('contain', 'Invalid password')
  // })
  // it("Email Doesn't Exist", () => {
  //   cy.visit('http://localhost:3000/login')

  //   cy.get('input[name=email]').type('test2@yahoo.com')

  //   cy.get('button[type=submit]').click()

  //   cy.url().should('include', '/app/login?email=test2@yahoo.com');

  //   cy.get('button[type=submit]').click()

  //   cy.get('#\\:r0\\:-form-item-message').should('contain', 'No account exists for this email.')
  // })
  // it('Google Email Redirect', () => {
  //   cy.visit('http://localhost:3000/login')

  //   cy.get('input[name=email]').type('ecrow5@wgu.edu')

  //   cy.get('button[type=submit]').click()

  //   cy.url().should('include', '/app/login?email=ecrow5@wgu.edu&provider=GOOGLE');
  // })
})