import {
  Account,
  GATED_ENDPOINTS,
  GatedSection,
  SECTION_TITLES,
  Section,
  SECTIONS_OF,
} from '../../fixtures/dashboard';
import {
  seedDashboard,
  textOf,
  visitDashboard,
  waitForSections,
} from '../../support/dashboard';

const STATS = 'section[aria-label="إحصائيات الموقع"]';

describe('Dashboard sections per permission', () => {
  before(() => {
    seedDashboard();
  });

  (Object.keys(SECTIONS_OF) as Account[]).forEach((account) => {
    it(`renders only the sections of ${account} and requests only their data`, () => {
      const sections = SECTIONS_OF[account];
      const requested: string[] = [];

      // a spy: every request still reaches the backend
      cy.intercept('GET', `${Cypress.env('API_URL')}/**`, (request) => {
        requested.push(new URL(request.url).pathname);
      });

      visitDashboard(account);

      const titles = sections
        .filter(
          (section): section is Exclude<Section, 'stats'> =>
            section !== 'stats',
        )
        .map((section) => SECTION_TITLES[section]);

      cy.get('h2')
        .filter((_, heading) =>
          (Object.values(SECTION_TITLES) as string[]).includes(
            heading.textContent ?? '',
          ),
        )
        // the sidebar links are not headings, so these are the panels only
        .should(($headings) => {
          expect(
            $headings.toArray().map((h) => textOf(Cypress.$(h))),
          ).to.deep.eq(titles);
        });
      waitForSections();
      cy.get(STATS).should(sections.includes('stats') ? 'exist' : 'not.exist');
      cy.contains('تعذر تحميل').should('not.exist');

      cy.wrap(requested).should((paths) => {
        Object.entries(GATED_ENDPOINTS).forEach(([section, endpoint]) => {
          const wasRequested = paths.some((path) =>
            path.endsWith(endpoint.split('?')[0]),
          );

          expect(wasRequested, endpoint).to.eq(
            sections.includes(section as GatedSection),
          );
        });
      });
    });
  });
});
