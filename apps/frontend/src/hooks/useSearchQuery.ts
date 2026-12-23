import { useEffect, useState } from 'react';

export function useSearchQuery<T>({
  queryFn,
  enable,
  onError,
  onSuccess,
}: {
  queryFn: () => Promise<T>;
  onSuccess?: (result?: T) => void;
  onError?: (error?: Error | unknown) => void;
  enable?: boolean;
}): { results: T | null; isLoading: boolean } {
  const [results, setResults] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setIsLoading(true);
        const res = await queryFn();

        console.log('hello');

        setResults(res);
        if (onSuccess) onSuccess(res);
      } catch (error) {
        if (onError) onError(error);
      } finally {
        setIsLoading(false);
      }
    };

    if (enable || enable === undefined) {
      fetchResults();
    }
  }, [enable]);

  return { results, isLoading };
}
