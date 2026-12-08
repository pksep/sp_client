import { expect, test } from 'bun:test';
import {
  isValidCycleIterationCount,
  parseCycleIterationCount
} from '../src/views/Production/AutoMode/cycle-iterations.ts';

test('allows a positive integer number of cycle repetitions', () => {
  expect(isValidCycleIterationCount(1)).toBe(true);
  expect(isValidCycleIterationCount(100)).toBe(true);
  expect(isValidCycleIterationCount(Number.MAX_SAFE_INTEGER)).toBe(true);
});

test('rejects unsafe, fractional and non-positive repetition counts', () => {
  for (const value of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(isValidCycleIterationCount(value)).toBe(false);
  }
});

test('normalizes the string emitted by the numeric input', () => {
  expect(parseCycleIterationCount('100')).toBe(100);
  expect(parseCycleIterationCount('')).toBeNull();
  expect(parseCycleIterationCount('1.5')).toBeNull();
});
