import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

export { describe, it };

export interface ExpectChain<T> {
  toBe(expected: T): void;
  toEqual(expected: unknown): void;
  toContain(expected: unknown): void;
  toMatch(expected: RegExp | string): void;
  toBeGreaterThan(expected: number): void;
  toBeGreaterThanOrEqual(expected: number): void;
  toBeLessThan(expected: number): void;
  toBeLessThanOrEqual(expected: number): void;
  toBeCloseTo(expected: number, numDigits?: number): void;
  toBeNull(): void;
  not: {
    toBe(expected: T): void;
    toEqual(expected: unknown): void;
  };
}

export function expect<T>(actual: T): ExpectChain<T> {
  return {
    toBe(expected: T) {
      assert.strictEqual(actual, expected);
    },
    toEqual(expected: unknown) {
      assert.deepStrictEqual(actual, expected);
    },
    toContain(expected: unknown) {
      if (typeof actual === 'string') {
        assert.ok(
          actual.includes(String(expected)),
          `Expected "${actual}" to contain "${String(expected)}"`
        );
      } else if (Array.isArray(actual)) {
        assert.ok(actual.includes(expected), `Expected array to contain ${String(expected)}`);
      } else {
        assert.fail(`toContain expects string or array, got ${typeof actual}`);
      }
    },
    toMatch(expected: RegExp | string) {
      assert.strictEqual(typeof actual, 'string');
      const regex = typeof expected === 'string' ? new RegExp(expected) : expected;
      assert.match(actual as string, regex);
    },
    toBeGreaterThan(expected: number) {
      assert.ok((actual as unknown as number) > expected, `Expected ${String(actual)} > ${expected}`);
    },
    toBeGreaterThanOrEqual(expected: number) {
      assert.ok((actual as unknown as number) >= expected, `Expected ${String(actual)} >= ${expected}`);
    },
    toBeLessThan(expected: number) {
      assert.ok((actual as unknown as number) < expected, `Expected ${String(actual)} < ${expected}`);
    },
    toBeLessThanOrEqual(expected: number) {
      assert.ok((actual as unknown as number) <= expected, `Expected ${String(actual)} <= ${expected}`);
    },
    toBeCloseTo(expected: number, numDigits = 2) {
      const precision = Math.pow(10, -numDigits) / 2;
      const diff = Math.abs((actual as unknown as number) - expected);
      assert.ok(
        diff < precision,
        `Expected ${String(actual)} to be close to ${expected} (diff=${diff}, tol=${precision})`
      );
    },
    toBeNull() {
      assert.strictEqual(actual, null);
    },
    not: {
      toBe(expected: T) {
        assert.notStrictEqual(actual, expected);
      },
      toEqual(expected: unknown) {
        assert.notDeepStrictEqual(actual, expected);
      },
    },
  };
}
