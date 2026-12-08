import { describe, expect, it, vi } from "vitest";
import {
  ceil,
  clamp,
  countBy,
  groupBy,
  isEqual,
  kebabCase,
  max,
  mean,
  merge,
  round,
  shuffle,
  sortBy,
  sortedIndex,
  startCase,
  sum,
  sumBy,
  throttle,
  values,
} from "../commonUtils";

describe("commonUtils", () => {
  it("clamp, sum, sumBy, mean, max, round, ceil", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);

    expect(sum([1, 2, 3])).toBe(6);
    expect(sum([])).toBe(0);
    expect(sum(undefined)).toBe(0);

    expect(sumBy([{ n: 2 }, { n: 5 }], (x) => x.n)).toBe(7);
    expect(mean([2, 4, 6])).toBe(4);
    expect(mean([])).toBeNaN();

    expect(max([3, 1, 9, 2])).toBe(9);
    expect(max([])).toBeUndefined();

    expect(round(1.235, 2)).toBe(1.24);
    expect(round(1.5)).toBe(2);
    expect(ceil(1.01)).toBe(2);
    expect(ceil(1.011, 2)).toBe(1.02);
  });

  it("groupBy, countBy, sortBy, shuffle, sortedIndex, values", () => {
    expect(groupBy([1, 2, 1])).toEqual({ "1": [1, 1], "2": [2] });
    expect(
      groupBy(
        [
          { k: "a", v: 1 },
          { k: "a", v: 2 },
        ],
        (x) => x.k,
      ),
    ).toEqual({
      a: [
        { k: "a", v: 1 },
        { k: "a", v: 2 },
      ],
    });
    expect(countBy(["a", "b", "a"], (x) => x)).toEqual({ a: 2, b: 1 });
    expect(countBy(undefined, (x: string) => x)).toEqual({});

    const items = [{ n: 3 }, { n: 1 }, { n: 2 }];
    expect(sortBy(items, (x) => x.n)).toEqual([{ n: 1 }, { n: 2 }, { n: 3 }]);
    expect(items[0].n).toBe(3);

    const shuffled = shuffle([1, 2, 3, 4]);
    expect(shuffled.sort()).toEqual([1, 2, 3, 4]);

    expect(sortedIndex([10, 20, 30, 40], 25)).toBe(2);
    expect(sortedIndex([10, 20, 30, 40], 20)).toBe(1);
    expect(sortedIndex([10, 20, 30, 40], 50)).toBe(4);
    expect(values({ a: 1, b: 2 })).toEqual([1, 2]);
  });

  it("kebabCase and startCase", () => {
    expect(kebabCase("primaryTextColor")).toBe("primary-text-color");
    expect(kebabCase("fooBar2Baz")).toBe("foo-bar-2-baz");
    expect(startCase("not_configured")).toBe("Not Configured");
    expect(startCase("healthy")).toBe("Healthy");
    expect(startCase(undefined)).toBe("");
  });

  it("isEqual and merge", () => {
    expect(isEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toBe(true);
    expect(isEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 3 }] })).toBe(false);
    expect(isEqual(NaN, NaN)).toBe(true);

    const target = { a: 1, nested: { x: 1, y: 2 } };
    merge(target, {
      a: 2,
      nested: { x: undefined as unknown as number, y: 3 },
    });
    expect(target).toEqual({ a: 2, nested: { x: 1, y: 3 } });
  });

  it("throttle supports leading and trailing options", () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const t = throttle(fn, 100, { leading: true, trailing: true });

    t();
    t();
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(2);

    const fnNoTrailing = vi.fn();
    const t2 = throttle(fnNoTrailing, 100, { trailing: false });
    t2();
    t2();
    expect(fnNoTrailing).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(100);
    expect(fnNoTrailing).toHaveBeenCalledTimes(1);

    vi.useRealTimers();
  });
});
