export interface OAuthCallbackParams {
  provider: string;
  code: string;
  state?: string | null;
}
