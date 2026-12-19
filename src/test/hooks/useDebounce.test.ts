import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebounce } from "../../hooks/useDebounce";

describe("useDebounce", () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it.each([300, 500])("waits exactly %i ms", (delay) => {
    const callback = vi.fn<(query: string) => void>();

    const { result } = renderHook(() => useDebounce(callback, delay));

    act(() => result.current.debounce("Apple"));

    expect(callback).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(delay - 1);
    });

    expect(callback).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith("Apple");
  });

  it("defaults to 300 ms", () => {
    const callback = vi.fn();

    const { result } = renderHook(() => useDebounce(callback));

    act(() => {
      result.current.debounce();
      vi.advanceTimersByTime(299);
    });

    expect(callback).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("resets the timer and uses the latest arguments", () => {
    const callback = vi.fn<(query: string, page: number) => void>();

    const { result } = renderHook(() => useDebounce(callback));

    act(() => {
      result.current.debounce("App", 2);
      vi.advanceTimersByTime(200);

      result.current.debounce("Apple", 1);
      vi.advanceTimersByTime(299);
    });

    expect(callback).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith("Apple", 1);
  });

  it("cancels safely and can schedule again", () => {
    const callback = vi.fn<(query: string) => void>();

    const { result } = renderHook(() => useDebounce(callback));

    act(() => {
      result.current.cancel();
      result.current.debounce("old");
      result.current.cancel();

      vi.advanceTimersByTime(300);
    });

    expect(callback).not.toHaveBeenCalled();

    act(() => {
      result.current.debounce("new");
      vi.advanceTimersByTime(300);
    });

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith("new");
  });

  it("cleans up on unmount", () => {
    const callback = vi.fn();

    const { result, unmount } = renderHook(() => useDebounce(callback));

    act(() => result.current.debounce());

    unmount();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(callback).not.toHaveBeenCalled();
  });

  it("uses the latest callback without resetting the timer", () => {
    const first = vi.fn<(query: string) => void>();
    const second = vi.fn<(query: string) => void>();

    const { result, rerender } = renderHook(
      ({ callback }) => useDebounce(callback),
      {
        initialProps: { callback: first },
      },
    );

    act(() => result.current.debounce("Apple"));

    rerender({ callback: second });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledWith("Apple");
  });

  it("cancels pending work when delay changes", () => {
    const callback = vi.fn();

    const { result, rerender } = renderHook(
      ({ delay }) => useDebounce(callback, delay),
      {
        initialProps: { delay: 300 },
      },
    );

    act(() => result.current.debounce());

    rerender({ delay: 500 });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(callback).not.toHaveBeenCalled();

    act(() => {
      result.current.debounce();
      vi.advanceTimersByTime(500);
    });

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("keeps function references stable and supports repeated cycles", () => {
    const callback = vi.fn();

    const { result, rerender } = renderHook(() => useDebounce(callback));

    const initial = result.current;

    rerender();

    expect(result.current.cancel).toBe(initial.cancel);
    expect(result.current.debounce).toBe(initial.debounce);

    act(() => {
      result.current.debounce();
      vi.advanceTimersByTime(300);

      result.current.debounce();
      vi.advanceTimersByTime(300);
    });

    expect(callback).toHaveBeenCalledTimes(2);
  });
});
