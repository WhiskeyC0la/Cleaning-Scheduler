import { describe, test, expect } from 'vitest'

import {
  createAbsence,
  isShiftAffectedByAbsence
} from './absences'

import employees from '../tests/fixtures/employees'
import cleaningShifts from '../tests/fixtures/cleaningShifts'
import absences from '../tests/fixtures/absences'

import type { NewAbsence } from '../types'

import { createTimeInterval } from '../utils/time'

const newAbsence: NewAbsence = {
  employeeId: 2,
  date: '2026-12-03',
  interval: createTimeInterval('11:00', '12:00')
}

describe('createAbsence', () => {
  test('creates a valid absence', () => {
    const absence = createAbsence(
      newAbsence,
      [],
      employees
    )

    expect(absence).toEqual({
      ...newAbsence,
      id: 1
    })
  })

  test('rejects an unknown employee', () => {
    expect(() =>
      createAbsence(
        { ...newAbsence, employeeId: 999 },
        [],
        employees
      )
    ).toThrow('Employee not found')
  })

  test('rejects an overlapping absence', () => {
    expect(() =>
      createAbsence(
        newAbsence,
        absences,
        employees
      )
    ).toThrow('Employee already has an overlapping absence')
  })

  test('allows the same absence interval on another date', () => {
    const absence = createAbsence(
      {
        ...newAbsence,
        date: '2026-12-05'
      },
      absences,
      employees
    )

    expect(absence.date).toBe('2026-12-05')
  })
})

describe('isShiftAffectedByAbsence', () => {
  test('detects an affected shift', () => {
    expect(
      isShiftAffectedByAbsence(cleaningShifts[3], absences)
    ).toBe(true)
  })

  test('does not flag an adjacent shift', () => {
    expect(
      isShiftAffectedByAbsence(cleaningShifts[0], absences)
    ).toBe(false)
  })

  test('does not flag another employee', () => {
    expect(
      isShiftAffectedByAbsence(cleaningShifts[5], absences)
    ).toBe(false)
  })

  test('does not flag an absence on another date', () => {
    expect(
      isShiftAffectedByAbsence(
        {
          ...cleaningShifts[3],
          date: '2026-12-05'
        },
        absences
      )
    ).toBe(false)
  })

  test('detects all affected demo shifts', () => {
    const affectedShifts = cleaningShifts.filter(
      shift => isShiftAffectedByAbsence(shift, absences)
    )

    expect(
      affectedShifts.map(shift => shift.id)
    ).toEqual([4, 8, 11])
  })
})