export function clamp(value: number, lower: number, upper: number): number {
  return Math.min(Math.max(value, lower), upper);
}

export function sum(values: readonly number[] | null | undefined): number {
  if (!values) return 0;
  let total = 0;
  for (let i = 0; i < values.length; i++) {
    total += values[i];
  }
  return total;
}

export function sumBy<T>(
  array: readonly T[] | null | undefined,
  iteratee: (item: T) => number,
): number {
  if (!array) return 0;
  let total = 0;
  for (let i = 0; i < array.length; i++) {
    total += iteratee(array[i]);
  }
  return total;
}

export function mean(values: readonly number[]): number {
  return values.length ? sum(values) / values.length : NaN;
}

export function max(values: readonly number[]): number | undefined {
  if (!values.length) return undefined;
  let best = values[0];
  for (let i = 1; i < values.length; i++) {
    if (values[i] > best) best = values[i];
  }
  return best;
}

export function round(value: number, precision = 0): number {
  if (!precision) return Math.round(value);
  const factor = 10 ** precision;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function ceil(value: number, precision = 0): number {
  if (!precision) return Math.ceil(value);
  const factor = 10 ** precision;
  return Math.ceil(value * factor) / factor;
}

export function values<T>(
  obj: Record<string, T> | ArrayLike<T> | null | undefined,
): T[] {
  return obj ? Object.values(obj) : [];
}

export function groupBy<T>(
  array: readonly T[],
  iteratee?: (item: T) => PropertyKey,
): Record<string, T[]> {
  const result: Record<string, T[]> = {};
  for (let i = 0; i < array.length; i++) {
    const item = array[i];
    const key = String(iteratee ? iteratee(item) : item);
    if (!Object.hasOwn(result, key)) {
      result[key] = [];
    }
    result[key].push(item);
  }
  return result;
}

export function countBy<T>(
  array: readonly T[] | null | undefined,
  iteratee: (item: T) => PropertyKey,
): Record<string, number> {
  const result: Record<string, number> = {};
  if (!array) return result;
  for (let i = 0; i < array.length; i++) {
    const key = String(iteratee(array[i]));
    result[key] = (result[key] ?? 0) + 1;
  }
  return result;
}

export function sortBy<T>(
  array: readonly T[],
  iteratee: (item: T) => number | string,
): T[] {
  return [...array].sort((a, b) => {
    const ka = iteratee(a);
    const kb = iteratee(b);
    if (ka < kb) return -1;
    if (ka > kb) return 1;
    return 0;
  });
}

export function shuffle<T>(array: readonly T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function sortedIndex(array: readonly number[], value: number): number {
  let low = 0;
  let high = array.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (array[mid] < value) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}

export function kebabCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-zA-Z])([0-9])/g, "$1-$2")
    .replace(/([0-9])([a-zA-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

export function startCase(str?: string): string {
  if (!str) return "";
  const words = str
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[_\-\s]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export function isEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (
    typeof a !== "object" ||
    typeof b !== "object" ||
    a === null ||
    b === null
  ) {
    return false;
  }

  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i++) {
      if (!isEqual(a[i], b[i])) return false;
    }
    return true;
  }

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a) {
      if (!b.has(k) || !isEqual(v, b.get(k))) return false;
    }
    return true;
  }

  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) return false;
    for (const v of a) {
      if (!b.has(v)) return false;
    }
    return true;
  }

  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return false;

  for (let i = 0; i < keysA.length; i++) {
    const key = keysA[i];
    if (!Object.hasOwn(objB, key) || !isEqual(objA[key], objB[key])) {
      return false;
    }
  }
  return true;
}

function isMergeableObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !(value instanceof Map) &&
    !(value instanceof Set)
  );
}

export function merge<T extends object>(target: T, source: T): T {
  const targetRecord = target as Record<string, unknown>;
  const sourceRecord = source as Record<string, unknown>;
  for (const key of Object.keys(sourceRecord)) {
    const sourceVal = sourceRecord[key];
    if (sourceVal === undefined) continue;
    const targetVal = targetRecord[key];
    if (isMergeableObject(targetVal) && isMergeableObject(sourceVal)) {
      merge(targetVal, sourceVal);
    } else {
      targetRecord[key] = sourceVal;
    }
  }
  return target;
}

export interface ThrottleOptions {
  leading?: boolean;
  trailing?: boolean;
}

export interface ThrottledFunction<Args extends unknown[]> {
  (...args: Args): void;
  cancel: () => void;
}

export function throttle<Args extends unknown[]>(
  fn: (...args: Args) => void,
  wait: number,
  options: ThrottleOptions = {},
): ThrottledFunction<Args> {
  const { leading = true, trailing = true } = options;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let lastInvokeTime = 0;
  let pendingArgs: Args | null = null;

  const invoke = (args: Args) => {
    lastInvokeTime = Date.now();
    fn(...args);
  };

  const trailingEdge = () => {
    timerId = null;
    if (trailing && pendingArgs !== null) {
      const args = pendingArgs;
      pendingArgs = null;
      invoke(args);
      timerId = setTimeout(trailingEdge, wait);
    } else {
      pendingArgs = null;
    }
  };

  const throttled = (...args: Args) => {
    const now = Date.now();
    if (!lastInvokeTime && !leading) {
      lastInvokeTime = now;
    }
    const remaining = wait - (now - lastInvokeTime);

    if (remaining <= 0 || remaining > wait) {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      pendingArgs = null;
      invoke(args);
    } else if (trailing) {
      pendingArgs = args;
      if (timerId === null) {
        timerId = setTimeout(trailingEdge, remaining);
      }
    }
  };

  throttled.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    lastInvokeTime = 0;
    pendingArgs = null;
  };

  return throttled;
}
