import { describe, test, expect } from 'vitest'

import {
  addDays,
  getWeekStart,
  formatDate
} from './date'

describe('Date utilities', () => {
  test('formats a local calendar date', () => {
    expect(
      formatDate(new Date(2026, 11, 3))
    ).toBe('2026-12-03')
  })

  test('adds days across month boundaries', () => {
    expect(
      formatDate(addDays(new Date(2026, 10, 30), 2))
    ).toBe('2026-12-02')
  })

  test('adds days across year boundaries', () => {
    expect(
      formatDate(addDays(new Date(2026, 11, 31), 1))
    ).toBe('2027-01-01')
  })

  test('does not mutate the original date', () => {
    const original = new Date(2026, 11, 3)

    addDays(original, 7)

    expect(formatDate(original)).toBe('2026-12-03')
  })

  test('finds Monday for a Thursday', () => {
    expect(
      formatDate(getWeekStart(new Date(2026, 11, 3)))
    ).toBe('2026-11-30')
  })

  test('finds Monday for a Sunday', () => {
    expect(
      formatDate(getWeekStart(new Date(2026, 11, 6)))
    ).toBe('2026-11-30')
  })

  test('preserves the date when it is already Monday', () => {
    expect(
      formatDate(getWeekStart(new Date(2026, 10, 30)))
    ).toBe('2026-11-30')
  })
})