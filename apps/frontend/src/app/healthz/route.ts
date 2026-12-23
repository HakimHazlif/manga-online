// Liveness probe for the container healthcheck and nginx. It does not call the backend.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ status: 'ok' });
}
