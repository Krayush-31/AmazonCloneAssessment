import { useCallback, useEffect, useState } from "react";

interface AsyncState<T> {
  key: unknown;
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useAsync<T>(
  load: (signal: AbortSignal) => Promise<T>,
  key: string,
) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<AsyncState<T>>({
    key: null,
    data: null,
    loading: true,
    error: null,
  });
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const stateKey = `${key}:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    setState({ key: stateKey, data: null, loading: true, error: null });
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setState({ key: stateKey, data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key: stateKey,
            data: null,
            loading: false,
            error:
              error instanceof Error ? error.message : "Something went wrong.",
          });
        }
      });
    return () => controller.abort();
  }, [load, stateKey]);

  // Never expose data from an earlier request while the next effect is starting.
  return state.key === stateKey
    ? { ...state, retry }
    : { data: null, loading: true, error: null, retry };
}
