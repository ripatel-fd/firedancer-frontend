import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";

export function useMount(fn: () => void) {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    fnRef.current();
  }, []);
}

export function useUnmount(fn: () => void) {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(
    () => () => {
      fnRef.current();
    },
    [],
  );
}

export function usePrevious<T>(state: T): T | undefined {
  const ref = useRef<T>();
  useEffect(() => {
    ref.current = state;
  });
  return ref.current;
}

export function useUpdate(): () => void {
  const [, update] = useReducer((num: number) => (num + 1) % 1_000_000, 0);
  return update;
}

export function useInterval(callback: () => void, delay?: number | null) {
  const savedCallback = useRef(callback);
  savedCallback.current = callback;

  useEffect(() => {
    if (delay === null || delay === undefined) return;
    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

interface HarmonicBucket {
  id: ReturnType<typeof setInterval>;
  listeners: Set<() => void>;
}

const harmonicBuckets = new Map<number, HarmonicBucket>();

function subscribeHarmonic(delay: number, listener: () => void) {
  let bucket = harmonicBuckets.get(delay);
  if (!bucket) {
    const listeners = new Set<() => void>();
    const id = setInterval(() => {
      for (const fn of [...listeners]) {
        fn();
      }
    }, delay);
    bucket = { id, listeners };
    harmonicBuckets.set(delay, bucket);
  }
  bucket.listeners.add(listener);

  return () => {
    const current = harmonicBuckets.get(delay);
    if (!current) return;
    current.listeners.delete(listener);
    if (current.listeners.size === 0) {
      clearInterval(current.id);
      harmonicBuckets.delete(delay);
    }
  };
}

export function useHarmonicIntervalFn(
  fn: () => void,
  delay: number | null = 0,
) {
  const latestCallback = useRef(fn);
  latestCallback.current = fn;

  useEffect(() => {
    if (delay === null) return;
    return subscribeHarmonic(delay, () => latestCallback.current());
  }, [delay]);
}

export type RafLoopReturns = [() => void, () => void, () => boolean];

export function useRafLoop(
  callback: FrameRequestCallback,
  initiallyActive = true,
): RafLoopReturns {
  const raf = useRef<number | null>(null);
  const rafActivity = useRef<boolean>(false);
  const rafCallback = useRef(callback);
  rafCallback.current = callback;

  const step = useCallback((time: number) => {
    if (rafActivity.current) {
      rafCallback.current(time);
      raf.current = requestAnimationFrame(step);
    }
  }, []);

  const result = useMemo<RafLoopReturns>(
    () => [
      () => {
        if (rafActivity.current) {
          rafActivity.current = false;
          if (raf.current !== null) {
            cancelAnimationFrame(raf.current);
            raf.current = null;
          }
        }
      },
      () => {
        if (!rafActivity.current) {
          rafActivity.current = true;
          raf.current = requestAnimationFrame(step);
        }
      },
      () => rafActivity.current,
    ],
    [step],
  );

  useEffect(() => {
    if (initiallyActive) {
      result[1]();
    }
    return result[0];
  }, [initiallyActive, result]);

  return result;
}

export function useMedia(query: string, defaultState = false): boolean {
  const [state, setState] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia(query).matches
      : defaultState,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    setState(mql.matches);
    const onChange = (event: MediaQueryListEvent) => setState(event.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return state;
}

export function useWindowSize(
  initialWidth = Infinity,
  initialHeight = Infinity,
) {
  const [state, setState] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : initialWidth,
    height: typeof window !== "undefined" ? window.innerHeight : initialHeight,
  }));

  useEffect(() => {
    const handler = () => {
      setState({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return state;
}

export function useKey(key: string, fn: (event: KeyboardEvent) => void) {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === key) {
        fnRef.current(event);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [key]);
}

export type UseMeasureRect = Pick<
  DOMRectReadOnly,
  "x" | "y" | "top" | "left" | "right" | "bottom" | "height" | "width"
>;
export type UseMeasureRef<E extends Element = Element> = (
  element: E | null,
) => void;
export type UseMeasureResult<E extends Element = Element> = [
  UseMeasureRef<E>,
  UseMeasureRect,
];

const defaultRect: UseMeasureRect = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  top: 0,
  left: 0,
  bottom: 0,
  right: 0,
};

export function useMeasure<E extends Element = Element>(): UseMeasureResult<E> {
  const [element, ref] = useState<E | null>(null);
  const [rect, setRect] = useState<UseMeasureRect>(defaultRect);

  const observer = useMemo(
    () =>
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver((entries) => {
            if (entries[0]) {
              const { x, y, width, height, top, left, bottom, right } =
                entries[0].contentRect;
              setRect({ x, y, width, height, top, left, bottom, right });
            }
          })
        : null,
    [],
  );

  useLayoutEffect(() => {
    if (!element || !observer) return;
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [element, observer]);

  return [ref, rect];
}
