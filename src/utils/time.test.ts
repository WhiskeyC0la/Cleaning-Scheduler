import { describe, test, expect } from 'vitest'

import {
  timeToMinutes,
  minutesToTime,
  createTimeInterval,
  intervalsOverlap,
  containsInterval,
  getIntervalDuration
} from './time'

describe('Time conversions', () => {
  test('converts a time string to minutes', () => {
    expect(timeToMinutes('08:30')).toBe(510)
  })

  test('converts hours to minutes', () => {
    expect(timeToMinutes(2.5)).toBe(150)
  })

  test('converts minutes to a time string', () => {
    expect(minutesToTime(510)).toBe('08:30')
  })

  test('supports the end of the day', () => {
    expect(timeToMinutes('24:00')).toBe(1440)
  })

  test('calculates interval duration', () => {
    expect(
      getIntervalDuration(
        createTimeInterval('08:00', '11:00')
      )
    ).toBe(180)
  })
})

describe('intervalsOverlap', () => {
  const interval = createTimeInterval('08:00', '11:00')

  test('detects overlapping intervals', () => {
    expect(
      intervalsOverlap(
        interval,
        createTimeInterval('10:00', '12:00')
      )
    ).toBe(true)
  })

  test('detects fully contained intervals', () => {
    expect(
      intervalsOverlap(
        interval,
        createTimeInterval('09:00', '10:00')
      )
    ).toBe(true)
  })

  test('detects identical intervals', () => {
    expect(
      intervalsOverlap(interval, interval)
    ).toBe(true)
  })

  test('allows adjacent intervals', () => {
    expect(
      intervalsOverlap(
        interval,
        createTimeInterval('11:00', '12:00')
      )
    ).toBe(false)
  })

  test('detects separated intervals', () => {
    expect(
      intervalsOverlap(
        interval,
        createTimeInterval('12:00', '14:00')
      )
    ).toBe(false)
  })
})

describe('containsInterval', () => {
  const outer = createTimeInterval('08:00', '16:00')

  test('accepts a contained interval', () => {
    expect(
      containsInterval(
        outer,
        createTimeInterval('10:00', '14:00')
      )
    ).toBe(true)
  })

  test('accepts equal intervals', () => {
    expect(containsInterval(outer, outer)).toBe(true)
  })

  test('rejects an interval outside the allowed hours', () => {
    expect(
      containsInterval(
        outer,
        createTimeInterval('14:00', '18:00')
      )
    ).toBe(false)
  })
})