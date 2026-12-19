import { SECTION_TITLES } from '../../fixtures/dashboard';
import {
  api,
  panel,
  seedDashboard,
  textOf,
  visitDashboard,
  waitForSections,
} from '../../support/dashboard';

const STATS = 'section[aria-label="إحصائيات الموقع"]';
const EMPTY = 'لا توجد بيانات بعد';

describe('Dashboard states', () => {
  describe('with no content', () => {
    before(() => {
      seedDashboard('empty');
    });

    beforeEach(() => {
      visitDashboard('full');
      waitForSections();
    });

    it('says that there is no data in every list', () => {
      (
        ['hot', 'top', 'statuses', 'chapters', 'comments', 'posts'] as const
      ).forEach((section) => {
        panel(SECTION_TITLES[section]).should('contain', EMPTY);
        panel(SECTION_TITLES[section]).find('li').should('not.exist');
      });
    });

    it('shows zero content, counting only the accounts', () => {
      cy.get(`${STATS} ul > li`).should(($cards) => {
        const totals = $cards
          .toArray()
          .map((card) => textOf(Cypress.$(card).find('p').eq(1)));

        expect(totals).to.deep.eq(['0', '0', '0', '11']);
      });
      cy.get(STATS).should('contain', '(0 تقييم)');
      panel(SECTION_TITLES.growth).find('tbody tr').should('have.length', 6);
      panel(SECTION_TITLES.growth)
        .find('figcaption bdi')
        .should(($sums) => {
          expect($sums.toArray().map((sum) => sum.textContent)).to.deep.eq([
            '+0',
            '+0',
            '+0',
          ]);
        });
    });
  });

  describe('while loading and after a failure', () => {
    before(() => {
      seedDashboard();
    });

    it('shows placeholders until the real response arrives', () => {
      let release: () => void = () => {};
      const held = new Promise<void>((resolve) => {
        release = resolve;
      });

      // holds the request, then lets it through to the backend
      cy.intercept('GET', api('/dashboard/stats'), (request) =>
        held.then(() => request.continue()),
      );
      visitDashboard('stats');

      cy.get('[role="status"][aria-label="جار تحميل الإحصائيات"]').should(
        'be.visible',
      );
      cy.get(STATS)
        .should('not.exist')
        .then(() => release());

      cy.get(STATS).should('contain', '186');
    });

    it('offers a retry that loads the real data', () => {
      let offline = true;

      // the only simulated condition: the network failing for this request
      cy.intercept('GET', api('/manga/statuses'), (request) => {
        if (offline) request.destroy();
        else request.continue();
      });
      visitDashboard('statuses');

      // React Query retries three times (1s, 2s, 4s) before reporting an error
      cy.contains('[role="alert"]', 'تعذر تحميل البيانات', { timeout: 20000 })
        .should('be.visible')
        .then(() => {
          offline = false;
        });
      cy.contains('button', 'إعادة المحاولة').click();

      panel(SECTION_TITLES.statuses).should('contain', 'Ongoing');
      cy.contains('تعذر تحميل البيانات').should('not.exist');
    });
  });

  describe('refreshing', () => {
    before(() => {
      seedDashboard();
    });

    it('replaces every section with the current data of the database', () => {
      visitDashboard('full');
      waitForSections();
      panel(SECTION_TITLES.top).should('contain', 'Dash Alpha');

      // the content disappears while the page stays open
      seedDashboard('empty');
      cy.contains('button', 'تحديث البيانات').click();

      (
        ['hot', 'top', 'statuses', 'chapters', 'comments', 'posts'] as const
      ).forEach((section) => {
        panel(SECTION_TITLES[section]).should('contain', EMPTY);
      });
      cy.get(STATS).should('contain', '(0 تقييم)');
    });
  });
});
