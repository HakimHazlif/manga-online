import {
  Account,
  ALLOWED_ROUTES,
  COMING_SOON,
  NAV,
  NAV_OF,
  PROTECTED_ROUTES,
} from '../../fixtures/dashboard';
import {
  loginAs,
  seedDashboard,
  sidebar,
  textOf,
  visitDashboard,
} from '../../support/dashboard';

const COMING_SOON_BADGE = 'قريباً';

describe('Dashboard navigation', () => {
  before(() => {
    seedDashboard();
  });

  (Object.keys(NAV_OF) as Account[]).forEach((account) => {
    describe(`sidebar of ${account}`, () => {
      const items = NAV_OF[account].map((key) => NAV[key]);
      // only the account holding manage_pages and manage_users sees these
      const comingSoon = account === 'full' ? COMING_SOON : [];

      beforeEach(() => {
        visitDashboard(account);
      });

      it('lists exactly the authorized entries, with their URLs', () => {
        sidebar()
          .find('li')
          .should(($items) => {
            expect(
              $items.toArray().map((li) => textOf(Cypress.$(li))),
            ).to.deep.eq([
              ...items.map(({ label }) => label),
              ...comingSoon.map((label) => `${label}${COMING_SOON_BADGE}`),
            ]);
          });

        sidebar()
          .find('a')
          .should(($links) => {
            expect(
              $links.toArray().map((a) => a.getAttribute('href')),
            ).to.deep.eq(items.map(({ href }) => href));
          });

        sidebar()
          .find('[aria-disabled="true"]')
          .should('have.length', comingSoon.length);
      });

      it('opens every authorized entry by click', () => {
        // the overview is last, so it is reached from another page
        [...items.slice(1), items[0]].forEach(({ href }) => {
          sidebar().find(`a[href="${href}"]`).click();

          cy.location('pathname').should('eq', href);
          sidebar()
            .find('a[aria-current="page"]')
            .should('have.length', 1)
            .and('have.attr', 'href', href);
        });
      });
    });
  });

  Object.entries(ALLOWED_ROUTES).forEach(([account, allowed]) => {
    describe(`direct URL as ${account}`, () => {
      beforeEach(() => {
        loginAs(account as Account);
      });

      PROTECTED_ROUTES.forEach((route) => {
        const isAllowed = allowed.includes(route);

        it(`${isAllowed ? 'opens' : 'blocks'} ${route}`, () => {
          cy.visit(route);

          if (isAllowed) {
            // the guard renders the sidebar only once access is granted
            sidebar().should('be.visible');
            cy.location('pathname').should('eq', route);
          } else {
            cy.location('pathname').should('eq', '/');
            sidebar().should('not.exist');
          }
        });
      });
    });
  });

  describe('a user with page permissions but no view_dashboard', () => {
    beforeEach(() => {
      loginAs('blocked');
    });

    it('opens the permitted page, without a link to the overview', () => {
      cy.visit('/dashboard/manga');

      sidebar().find('a').should('have.length', 1);
      sidebar().find('a').should('have.attr', 'href', '/dashboard/manga');
    });

    it('is blocked from the overview and the other pages', () => {
      ['/dashboard', '/dashboard/chapters'].forEach((route) => {
        cy.visit(route);
        cy.location('pathname').should('eq', '/');
      });
    });
  });

  it('leads back to the site', () => {
    visitDashboard('overview');

    cy.contains('a', 'العودة إلى الموقع').click();

    cy.location('pathname').should('eq', '/');
  });
});
