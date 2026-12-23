type UrlStatic = { url: string };
type UrlFn<U> = { url: (args: U) => string };
type OptStatic = { options: RequestInit };
type OptFn<O> = { options: (args: O) => RequestInit };

export type EndpointRequest<U = never, O = never> = ([U] extends [never]
  ? UrlStatic
  : UrlFn<U>) &
  ([O] extends [never] ? OptStatic : OptFn<O>);
