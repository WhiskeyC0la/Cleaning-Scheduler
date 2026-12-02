import { describe, test, expect } from 'vitest'

import {
  createCleaningShift,
  findReplacements,
  replaceCleaningShift,
  deleteCleaningShift
} from './shifts'

import employees from '../tests/fixtures/employees'
import cleaningSites from '../tests/fixtures/cleaningSites'
import cleaningShifts from '../tests/fixtures/cleaningShifts'
import absences from '../tests/fixtures/absences'

import type {
  CleaningShift,
  NewCleaningShift
} from '../types'

import { createTimeInterval } from '../utils/time'

const validShift: NewCleaningShift = {
  siteId: 1,
  employeeId: 2,
  date: '2026-12-05',
  interval: createTimeInterval('08:00', '11:00')
}

describe('createCleaningShift', () => {
  test('creates a valid cleaning shift', () => {
    const shift = createCleaningShift(
      validShift,
      [],
      employees,
      cleaningSites,
      []
    )

    expect(shift).toEqual({
      id: 1,
      ...validShift
    })
  })

  test('rejects an unknown employee', () => {
    expect(() =>
      createCleaningShift(
        { ...validShift, employeeId: 999 },
        [],
        employees,
        cleaningSites,
        []
      )
    ).toThrow('Employee not found')
  })

  test('rejects an unknown cleaning site', () => {
    expect(() =>
      createCleaningShift(
        { ...validShift, siteId: 999 },
        [],
        employees,
        cleaningSites,
        []
      )
    ).toThrow('Cleaning site not found')
  })

  test('rejects an invalid interval', () => {
    expect(() =>
      createCleaningShift(
        {
          ...validShift,
          interval: createTimeInterval('11:00', '08:00')
        },
        [],
        employees,
        cleaningSites,
        []
      )
    ).toThrow()
  })

  test('rejects an incorrect cleaning duration', () => {
    expect(() =>
      createCleaningShift(
        {
          ...validShift,
          interval: createTimeInterval('08:00', '10:00')
        },
        [],
        employees,
        cleaningSites,
        []
      )
    ).toThrow('Wrong shift duration')
  })

  test('rejects a shift outside allowed cleaning hours', () => {
    expect(() =>
      createCleaningShift(
        {
          ...validShift,
          interval: createTimeInterval('12:00', '15:00')
        },
        [],
        employees,
        cleaningSites,
        []
      )
    ).toThrow('Shift is outside the allowed cleaning hours')
  })

  test('rejects an unavailable employee', () => {
    expect(() =>
      createCleaningShift(
        { ...validShift, employeeId: 3 },
        [],
        employees,
        cleaningSites,
        []
      )
    ).toThrow("Employee isn't available")
  })

  test('rejects a duplicate shift', () => {
    const existingShift: CleaningShift = {
      id: 1,
      ...validShift
    }

    expect(() =>
      createCleaningShift(
        validShift,
        [existingShift],
        employees,
        cleaningSites,
        []
      )
    ).toThrow('Entry already exists')
  })

  test('rejects overlapping employee shifts', () => {
    const existingShift: CleaningShift = {
      id: 1,
      siteId: 6,
      employeeId: 2,
      date: validShift.date,
      interval: createTimeInterval('08:00', '10:00')
    }

    expect(() =>
      createCleaningShift(
        validShift,
        [existingShift],
        employees,
        cleaningSites,
        []
      )
    ).toThrow('Employee already has an overlapping shift')
  })

  test('rejects exceeding the daily working time limit', () => {
    const existingShifts: CleaningShift[] = [
      {
        id: 1,
        siteId: 2,
        employeeId: 1,
        date: validShift.date,
        interval: createTimeInterval('06:00', '08:00')
      },
      {
        id: 2,
        siteId: 3,
        employeeId: 1,
        date: validShift.date,
        interval: createTimeInterval('12:00', '16:00')
      }
    ]

    expect(() =>
      createCleaningShift(
        { ...validShift, employeeId: 1 },
        existingShifts,
        employees,
        cleaningSites,
        []
      )
    ).toThrow('Employee exceeds the daily working time limit')
  })

  test('rejects an assignment during an absence', () => {
    expect(() =>
      createCleaningShift(
        validShift,
        [],
        employees,
        cleaningSites,
        [
          {
            id: 1,
            employeeId: 2,
            date: validShift.date,
            interval: createTimeInterval('09:00', '10:00')
          }
        ]
      )
    ).toThrow('Employee has absence')
  })

  test('allows adjacent shifts without overlap', () => {
    const existingShift: CleaningShift = {
      id: 1,
      siteId: 4,
      employeeId: 2,
      date: validShift.date,
      interval: createTimeInterval('11:00', '12:00')
    }

    const shift = createCleaningShift(
      validShift,
      [existingShift],
      employees,
      cleaningSites,
      []
    )

    expect(shift.id).toBe(2)
  })
})

describe('Demo schedule', () => {
  test('all initial shifts are valid before absences', () => {
    const validatedShifts: CleaningShift[] = []

    for (const shift of cleaningShifts) {
      const validatedShift = createCleaningShift(
        shift,
        validatedShifts,
        employees,
        cleaningSites,
        []
      )

      validatedShifts.push(validatedShift)
    }

    expect(validatedShifts).toHaveLength(
      cleaningShifts.length
    )
  })
})

describe('findReplacements', () => {
  test('finds a direct replacement', () => {
    const originalShift = cleaningShifts[3]

    const replacements = findReplacements(
      originalShift,
      cleaningShifts,
      employees,
      cleaningSites,
      absences
    )

    expect(replacements).toEqual([
      {
        ...originalShift,
        employeeId: 4
      }
    ])
  })

  test('finds alternative cleaning times', () => {
    const originalShift = cleaningShifts[7]

    const replacements = findReplacements(
      originalShift,
      cleaningShifts,
      employees,
      cleaningSites,
      absences
    )

    expect(replacements).toHaveLength(2)

    expect(replacements).toEqual(
      expect.arrayContaining([
        {
          ...originalShift,
          employeeId: 1,
          interval: createTimeInterval('16:00', '19:00')
        },
        {
          ...originalShift,
          employeeId: 4,
          interval: createTimeInterval('16:00', '19:00')
        }
      ])
    )
  })

  test('returns an empty array when no replacement exists', () => {
    const replacements = findReplacements(
      cleaningShifts[10],
      cleaningShifts,
      employees,
      cleaningSites,
      absences
    )

    expect(replacements).toEqual([])
  })
})

describe('replaceCleaningShift', () => {
  test('replaces an assignment without creating a new shift', () => {
    const originalShift = cleaningShifts[3]

    const replacement: CleaningShift = {
      ...originalShift,
      employeeId: 4
    }

    const updatedShifts = replaceCleaningShift(
      replacement,
      cleaningShifts,
      employees,
      cleaningSites,
      absences
    )

    expect(updatedShifts).toHaveLength(cleaningShifts.length)

    expect(
      updatedShifts.find(shift => shift.id === originalShift.id)
    ).toEqual(replacement)

    expect(cleaningShifts[3].employeeId).toBe(2)
  })

  test('rejects an invalid replacement', () => {
    const replacement: CleaningShift = {
      ...cleaningShifts[3],
      employeeId: 1
    }

    expect(() =>
      replaceCleaningShift(
        replacement,
        cleaningShifts,
        employees,
        cleaningSites,
        absences
      )
    ).toThrow('Employee already has an overlapping shift')
  })
})

describe('deleteCleaningShift', () => {
  test('removes an existing shift without mutating the array', () => {
    const updatedShifts = deleteCleaningShift(
      1,
      cleaningShifts
    )

    expect(updatedShifts).toHaveLength(
      cleaningShifts.length - 1
    )

    expect(
      updatedShifts.some(shift => shift.id === 1)
    ).toBe(false)

    expect(
      cleaningShifts.some(shift => shift.id === 1)
    ).toBe(true)
  })

  test('rejects deletion of a nonexistent shift', () => {
    expect(() =>
      deleteCleaningShift(999, cleaningShifts)
    ).toThrow('Cleaning shift not found')
  })
})