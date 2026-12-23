import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

export type DashboardSeedMode = 'full' | 'empty';

const SCRIPTS: Record<DashboardSeedMode, string> = {
  full: 'e2e:dashboard',
  empty: 'e2e:dashboard:empty',
};

/**
 * Resets the backend e2e database and seeds the dashboard scenarios. The
 * backend scripts refuse to run against a database without "e2e" in its name.
 *
 * Returns the "now" the dated rows were placed around.
 */
export const seedDashboardTask = (projectRoot: string, backendDir?: string) =>
  function seedDashboard(mode: DashboardSeedMode): string {
    const anchor = new Date().toISOString();

    execSync(`npm run ${SCRIPTS[mode]}`, {
      cwd: resolve(projectRoot, backendDir ?? '../manga-online-backend'),
      env: { ...process.env, DASHBOARD_SEED_ANCHOR: anchor },
      stdio: 'pipe',
    });

    return anchor;
  };
