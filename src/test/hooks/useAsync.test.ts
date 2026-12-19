import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsync } from "../../hooks/useAsync";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

type Loader = (signal: AbortSignal) => Promise<string>;

describe("useAsync", () => {
  it("starts loading and exposes successful data", async () => {
    const pending = deferred<string>();

    const load = vi.fn<Loader>(() => pending.promise);

    const { result } = renderHook(() => useAsync(load, "a"));

    expect(result.current).toMatchObject({
      loading: true,
      data: null,
      error: null,
    });

    expect(load).toHaveBeenCalledWith(expect.any(AbortSignal));

    await act(async () => {
      pending.resolve("success");
    });

    expect(result.current).toMatchObject({
      loading: false,
      data: "success",
      error: null,
    });
  });

  it.each([
    [new Error("Network error"), "Network error"],
    ["failure", "Something went wrong."],
  ])("handles rejection %#", async (reason, message) => {
    const load = vi.fn<Loader>(() => Promise.reject(reason));

    const { result } = renderHook(() => useAsync(load, "a"));

    await waitFor(() =>
      expect(result.current).toMatchObject({
        loading: false,
        data: null,
        error: message,
      }),
    );
  });

  it("retries after failure and clears the error", async () => {
    const pending = deferred<string>();

    const load = vi
      .fn<Loader>(() => pending.promise)
      .mockRejectedValueOnce(new Error("failed"));

    const { result } = renderHook(() => useAsync(load, "a"));

    await waitFor(() => expect(result.current.error).toBe("failed"));

    act(() => result.current.retry());

    expect(result.current).toMatchObject({
      loading: true,
      error: null,
      data: null,
    });

    expect(load).toHaveBeenCalledTimes(2);
    expect(load.mock.calls[0][0].aborted).toBe(true);

    await act(async () => {
      pending.resolve("recovered");
    });

    expect(result.current.data).toBe("recovered");
  });

  it("clears previous data when key changes", async () => {
    const next = deferred<string>();

    const load = vi.fn<Loader>(() => next.promise).mockResolvedValueOnce("old");

    const { result, rerender } = renderHook(({ key }) => useAsync(load, key), {
      initialProps: { key: "a" },
    });

    await waitFor(() => expect(result.current.data).toBe("old"));

    rerender({ key: "b" });

    expect(result.current).toMatchObject({
      loading: true,
      data: null,
      error: null,
    });

    await act(async () => {
      next.resolve("new");
    });

    expect(result.current.data).toBe("new");
  });

  it.each(["resolve", "reject"] as const)(
    "ignores stale request %s after key changes",
    async (mode) => {
      const old = deferred<string>();
      const next = deferred<string>();

      const load = vi
        .fn<Loader>(() => next.promise)
        .mockReturnValueOnce(old.promise);

      const { result, rerender } = renderHook(
        ({ key }) => useAsync(load, key),
        {
          initialProps: { key: "a" },
        },
      );

      rerender({ key: "b" });

      expect(load.mock.calls[0][0].aborted).toBe(true);

      await act(async () => {
        next.resolve("new");
      });

      await act(async () => {
        if (mode === "resolve") {
          old.resolve("old");
        } else {
          old.reject(new Error("stale"));
        }
      });

      expect(result.current).toMatchObject({
        data: "new",
        error: null,
        loading: false,
      });
    },
  );

  it("aborts on unmount", () => {
    const load = vi.fn<Loader>(() => deferred<string>().promise);

    const { unmount } = renderHook(() => useAsync(load, "a"));

    unmount();

    expect(load.mock.calls[0][0].aborted).toBe(true);
  });

  it("does not reload on an unchanged rerender", async () => {
    const load = vi.fn<Loader>(() => Promise.resolve("ok"));

    const { result, rerender } = renderHook(() => useAsync(load, "a"));

    await waitFor(() => expect(result.current.data).toBe("ok"));

    rerender();

    expect(load).toHaveBeenCalledTimes(1);
  });

  it("reloads when the loader changes", async () => {
    const first = vi.fn<Loader>(() => Promise.resolve("first"));
    const second = vi.fn<Loader>(() => Promise.resolve("second"));

    const { result, rerender } = renderHook(({ load }) => useAsync(load, "a"), {
      initialProps: { load: first },
    });

    await waitFor(() => expect(result.current.data).toBe("first"));

    rerender({ load: second });

    await waitFor(() => expect(result.current.data).toBe("second"));

    expect(first.mock.calls[0][0].aborted).toBe(true);
  });
});
