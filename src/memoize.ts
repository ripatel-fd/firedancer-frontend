interface MemoizeOptions {
  maxSize?: number;
}

/**
 * Memoize a function by shallow (`Object.is`) equality of its arguments,
 * evicting the least-recently-used entry once `maxSize` is exceeded.
 */
export default function memoize<Args extends unknown[], Return>(
  fn: (...args: Args) => Return,
  options?: MemoizeOptions,
): (...args: Args) => Return {
  const maxSize = options?.maxSize ?? 1;
  const cache: { args: Args; value: Return }[] = [];

  return function memoized(...args: Args): Return {
    for (let i = 0; i < cache.length; i++) {
      const entry = cache[i];
      if (
        entry.args.length === args.length &&
        entry.args.every((arg, idx) => Object.is(arg, args[idx]))
      ) {
        if (i > 0) {
          cache.splice(i, 1);
          cache.unshift(entry);
        }
        return entry.value;
      }
    }

    const value = fn(...args);
    cache.unshift({ args, value });
    if (cache.length > maxSize) {
      cache.pop();
    }
    return value;
  };
}
