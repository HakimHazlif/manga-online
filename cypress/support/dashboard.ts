import { Account, ACCOUNTS, PASSWORD } from '../fixtures/dashboard';
import type { DashboardSeedMode } from '../tasks/seed';

export const api = (path: string) => `${Cypress.env('API_URL')}${path}`;

export const seedDashboard = (mode: DashboardSeedMode = 'full') =>
  // Resetting and seeding spawns two or three Node processes
  cy.task<string>('seedDashboard', mode, { timeout: 120000 });

/** Signs in through the real API; the cookies are cached per account. */
export const loginAs = (account: Account) => {
  cy.session(
    ['dashboard', account],
    () => {
      cy.request('POST', api('/auth/login'), {
        email: ACCOUNTS[account],
        password: PASSWORD,
      })
        .its('status')
        .should('eq', 200);
    },
    {
      validate: () => {
        cy.request(api('/permissions')).its('status').should('eq', 200);
      },
    },
  );
};

export const sidebar = () => cy.get('nav[aria-label="قائمة لوحة التحكم"]');

export const visitDashboard = (account: Account) => {
  loginAs(account);
  cy.visit('/dashboard');
  sidebar().should('be.visible');
};

export const panel = (title: string) =>
  cy.contains('h2', title).closest('section');

/** Every panel and the stats have finished loading. */
export const waitForSections = () => {
  cy.get('[role="status"][aria-label^="جار"]').should('not.exist');
};

/** Text of an element with the whitespace collapsed. */
export const textOf = ($element: JQuery<HTMLElement>) =>
  $element.text().replace(/\s+/g, ' ').trim();
