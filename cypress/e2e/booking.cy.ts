describe('Booking Test', () => {
    it('Successful Booking', () => {
        cy.visit('http://localhost:3000/google')

        cy.get('a[href="/google/30-minute-meeting"]').click()

        cy.get('button[name=next-month]').click();

        cy.contains('button[name="day"]', '25').click();
        // on actions server, this is inputting into database as 09:00 UTC
        cy.contains('button', '09:00 AM').click();

        cy.contains('button', 'Next').click();

        cy.get('input[name=name]').type('John Doe')

        cy.get('input[name=email]').type('EricCrow@pm.me')

        cy.get('button[type=submit]').click()

        cy.wait(5000);

        cy.url().should('include', '/google/30-minute-meeting/booking/');

        cy.contains('span', '9:00 AM - 9:30 AM, Monday, December 25, 2023').should('exist');
    })
})