import {
  Account,
  GATED_ENDPOINTS,
  GatedSection,
  PROTECTED_ROUTES,
  SECTIONS_OF,
} from '../../fixtures/dashboard';
import {
  api,
  loginAs,
  seedDashboard,
  sidebar,
  visitDashboard,
} from '../../support/dashboard';

describe('Dashboard access control', () => {
  before(() => {
    seedDashboard();
  });

  describe('guest', () => {
    ['/dashboard', ...PROTECTED_ROUTES].forEach((route) => {
      it(`is sent from ${route} to the login page`, () => {
        cy.visit(route);

        cy.location('pathname').should('eq', '/login');
        sidebar().should('not.exist');
      });
    });
  });

  describe('without view_dashboard', () => {
    (['regular', 'blocked'] as const).forEach((account) => {
      it(`${account} is sent from /dashboard to the home page`, () => {
        loginAs(account);
        cy.visit('/dashboard');

        cy.location('pathname').should('eq', '/');
        sidebar().should('not.exist');
      });
    });
  });

  it('lets a user holding only view_dashboard stay on the page', () => {
    visitDashboard('overview');

    cy.location('pathname').should('eq', '/dashboard');
    cy.contains('h1', 'مرحباً بك، dash_overview').should('be.visible');
  });

  describe('the API behind each gated section', () => {
    it('refuses a guest', () => {
      Object.values(GATED_ENDPOINTS).forEach((endpoint) => {
        cy.request({ url: api(endpoint), failOnStatusCode: false })
          .its('status')
          .should('eq', 401);
      });
    });

    (
      [
        'full',
        'overview',
        'stats',
        'growth',
        'statuses',
        'comments',
        'chapters',
        'posts',
      ] as Account[]
    ).forEach((account) => {
      it(`answers ${account} according to its permissions`, () => {
        loginAs(account);

        Object.entries(GATED_ENDPOINTS).forEach(([section, endpoint]) => {
          const allowed = SECTIONS_OF[account].includes(
            section as GatedSection,
          );

          cy.request({ url: api(endpoint), failOnStatusCode: false })
            .its('status')
            .should('eq', allowed ? 200 : 403);
        });
      });
    });
  });
});
