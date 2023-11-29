describe('Booking Test', () => {
    it('Successful Booking', () => {
        cy.visit('http://localhost:3000/ecrow5')

        cy.get('a[href="/ecrow5/30-minute-meeting"]').click()

        cy.get('button[name=next-month]').click();

        cy.contains('button[name="day"]', '25').click();

        cy.contains('button', '05:00 PM').click();

        cy.get('div').contains('05:00 PM').parent().find('button').contains('Next').click();

        cy.get('input[name=name]').type('John Doe')

        cy.get('input[name=email]').type('EricCrow@pm.me')
        // disabling for now
        // cy.get('button[type=submit]').click()

        // cy.wait(5000);

        // cy.url().should('include', '/google/30-minute-meeting/booking/');

        // cy.contains('span', '5:00 PM - 5:30 PM, Monday, December 25, 2023').should('exist');
    })
})