import type {
  Absence,
  NewAbsence,
  Employee,
  CleaningShift
} from '../types'

import { intervalsOverlap } from '../utils/time'

export const createAbsence = (
  newAbsence: NewAbsence,
  absences: Absence[],
  employees: Employee[]
): Absence => {
  const { employeeId, date, interval } = newAbsence

  const employee = employees.find(
    employee => employee.id === employeeId
  )

  if (!employee) {
    throw new Error('Employee not found')
  }

  if (!date) {
    throw new Error('Date is required')
  }

  if (
    !Number.isInteger(interval.start) ||
    !Number.isInteger(interval.end) ||
    interval.start < 0 ||
    interval.end > 1440 ||
    interval.start >= interval.end
  ) {
    throw new Error('Invalid absence interval')
  }

  const hasOverlap = absences.some(absence =>
    absence.employeeId === employeeId &&
    absence.date === date &&
    intervalsOverlap(absence.interval, interval)
  )

  if (hasOverlap) {
    throw new Error(
      'Employee already has an overlapping absence'
    )
  }

  const id = absences.length === 0
    ? 1
    : Math.max(...absences.map(absence => absence.id)) + 1

  return {
    ...newAbsence,
    id
  }
}

export const isShiftAffectedByAbsence = (
  shift: CleaningShift,
  absences: Absence[]
): boolean => {
  return absences.some(absence =>
    absence.employeeId === shift.employeeId &&
    absence.date === shift.date &&
    intervalsOverlap(absence.interval, shift.interval)
  )
}