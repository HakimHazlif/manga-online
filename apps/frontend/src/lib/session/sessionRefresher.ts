import { AUTH_API } from '@/features/auth/apis/auth.apis';

type RefreshResult = 'ok' | 'expired' | 'error';

export class SessionRefresher {
  refreshPromise: Promise<RefreshResult> | null;

  constructor() {
    this.refreshPromise = null;
  }

  private async tryRefresh(): Promise<RefreshResult> {
    try {
      const res = await fetch(AUTH_API.refresh.url, AUTH_API.refresh.options);

      if (res.ok) return 'ok';
      if (res.status === 401) return 'expired';

      return 'error';
    } catch {
      return 'error';
    }
  }

  refreshOnce(): Promise<RefreshResult> {
    if (!this.refreshPromise) {
      this.refreshPromise = this.tryRefresh().finally(() => {
        this.refreshPromise = null;
      });
    }

    return this.refreshPromise;
  }
}
