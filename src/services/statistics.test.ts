import { describe, test, expect } from 'vitest'
import type { CleaningShift } from '../types'
import { getWeeklyStatistics } from './statistics'
import { getWeekDays, getWeekStart } from '../utils/date'
import { createTimeInterval } from '../utils/time'

const weekDays = getWeekDays(
  getWeekStart(new Date(2026, 11, 3))
)

const shifts: CleaningShift[] = [
  {
    id: 1,
    employeeId: 1,
    siteId: 1,
    date: '2026-12-03',
    interval: createTimeInterval('08:00', '11:00')
  },
  {
    id: 2,
    employeeId: 1,
    siteId: 2,
    date: '2026-12-03',
    interval: createTimeInterval('12:00', '14:00')
  },
  {
    id: 3,
    employeeId: 2,
    siteId: 1,
    date: '2026-12-03',
    interval: createTimeInterval('16:00', '19:00')
  },
  {
    id: 4,
    employeeId: 1,
    siteId: 1,
    date: '2026-12-04',
    interval: createTimeInterval('08:00', '11:00')
  },
  {
    id: 5,
    employeeId: 1,
    siteId: 2,
    date: '2026-12-07',
    interval: createTimeInterval('08:00', '10:00')
  }
]

describe('getWeeklyStatistics', () => {
  test('groups shifts by date', () => {
    const { shiftsByDate } = getWeeklyStatistics(
      shifts,
      weekDays
    )

    expect(shiftsByDate['2026-12-03']).toEqual([
      shifts[0],
      shifts[1],
      shifts[2]
    ])

    expect(shiftsByDate['2026-12-04']).toEqual([
      shifts[3]
    ])
  })

  test('calculates daily employee workload', () => {
    const { employeeStats } = getWeeklyStatistics(
      shifts,
      weekDays
    )

    expect(employeeStats[1].days['2026-12-03']).toBe(300)
    expect(employeeStats[1].days['2026-12-04']).toBe(180)
    expect(employeeStats[2].days['2026-12-03']).toBe(180)
  })

  test('calculates weekly employee workload', () => {
    const { employeeStats } = getWeeklyStatistics(
      shifts,
      weekDays
    )

    expect(employeeStats[1].totalMinutes).toBe(480)
    expect(employeeStats[2].totalMinutes).toBe(180)
  })

  test('calculates daily site statistics', () => {
    const { siteStats } = getWeeklyStatistics(
      shifts,
      weekDays
    )

    expect(siteStats[1].days['2026-12-03']).toEqual({
      minutes: 360,
      count: 2
    })

    expect(siteStats[1].days['2026-12-04']).toEqual({
      minutes: 180,
      count: 1
    })
  })

  test('calculates weekly site statistics', () => {
    const { siteStats } = getWeeklyStatistics(
      shifts,
      weekDays
    )

    expect(siteStats[1].totalMinutes).toBe(540)
    expect(siteStats[1].totalCount).toBe(3)

    expect(siteStats[2].totalMinutes).toBe(120)
    expect(siteStats[2].totalCount).toBe(1)
  })

  test('ignores shifts outside the selected week', () => {
    const { shiftsByDate, employeeStats, siteStats } =
      getWeeklyStatistics(shifts, weekDays)

    expect(shiftsByDate['2026-12-07']).toBeUndefined()
    expect(employeeStats[1].days['2026-12-07']).toBeUndefined()
    expect(siteStats[2].days['2026-12-07']).toBeUndefined()
  })

  test('handles an empty schedule', () => {
    expect(
      getWeeklyStatistics([], weekDays)
    ).toEqual({
      shiftsByDate: {},
      employeeStats: {},
      siteStats: {}
    })
  })

  test('includes unassigned shifts only in site statistics', () => {
    const unassignedShift: CleaningShift = {
      ...shifts[0],
      employeeId: null
    }

    const { shiftsByDate, employeeStats, siteStats } =
      getWeeklyStatistics([unassignedShift], weekDays)

    expect(employeeStats).toEqual({})

    expect(shiftsByDate['2026-12-03']).toEqual([
      unassignedShift
    ])

    expect(siteStats[1].totalMinutes).toBe(180)
    expect(siteStats[1].totalCount).toBe(1)
  })

  test('recalculates statistics after shift deletion', () => {
    const updatedShifts = shifts.filter(
      shift => shift.id !== 1
    )

    const { employeeStats, siteStats } =
      getWeeklyStatistics(updatedShifts, weekDays)

    expect(employeeStats[1].totalMinutes).toBe(300)
    expect(siteStats[1].totalMinutes).toBe(360)
    expect(siteStats[1].totalCount).toBe(2)
  })

  test('recalculates statistics after employee replacement', () => {
    const updatedShifts = shifts.map(shift =>
      shift.id === 1
        ? { ...shift, employeeId: 2 }
        : shift
    )

    const { employeeStats, siteStats } =
      getWeeklyStatistics(updatedShifts, weekDays)

    expect(employeeStats[1].totalMinutes).toBe(300)
    expect(employeeStats[2].totalMinutes).toBe(360)

    expect(siteStats[1].totalMinutes).toBe(540)
    expect(siteStats[1].totalCount).toBe(3)
  })
})
