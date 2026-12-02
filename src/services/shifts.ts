import type { CleaningShift, NewCleaningShift, Employee, CleaningSite, Absence } from '../types'
import { timeToMinutes, containsInterval, intervalsOverlap, getIntervalDuration } from '../utils/time'

class ShiftValidationError extends Error {}

export const validateCleaningShift = (
  newShift: NewCleaningShift, 
  cleaningShifts: CleaningShift[],
  employees: Employee[],
  cleaningSites: CleaningSite[],
  absences: Absence[]
): void => {
  const employee = employees.find(employee => employee.id === newShift.employeeId)
  if (employee === undefined) {
    throw new ShiftValidationError('Employee not found')
  }

  const hasAbsence = absences.some(absence =>
    absence.employeeId === newShift.employeeId &&
    absence.date === newShift.date &&
    intervalsOverlap(absence.interval, newShift.interval)
  )
  if (hasAbsence) {
    throw new ShiftValidationError('Employee has absence')
  }

  const cleaningSite = cleaningSites.find(site => site.id === newShift.siteId)
  if (cleaningSite === undefined) {
    throw new ShiftValidationError('Cleaning site not found')
  }

  const shiftAlreadyExists = cleaningShifts.some(
    shift =>
      shift.siteId === newShift.siteId
      && shift.date === newShift.date
      && shift.interval.start === newShift.interval.start
      && shift.interval.end === newShift.interval.end
  )
  if (shiftAlreadyExists) {
    throw new ShiftValidationError('Entry already exists')
  }

  if (!newShift.date) {
    throw new ShiftValidationError('Date is required')
  }

  const isValidInterval =
    Number.isInteger(newShift.interval.start)
    && Number.isInteger(newShift.interval.end)
    && newShift.interval.start < newShift.interval.end
    && newShift.interval.start >= 0
    && newShift.interval.end <= timeToMinutes('24:00')
  if (!isValidInterval) {
    throw new ShiftValidationError('Wrong shift interval')
  }

  const newShiftDuration = getIntervalDuration(newShift.interval)
  const isValidShiftDuration = newShiftDuration === cleaningSite.duration
  if (!isValidShiftDuration) {
    throw new ShiftValidationError('Wrong shift duration')
  }

  const employeeDailyShifts = cleaningShifts.filter(
    shift =>
      shift.employeeId === newShift.employeeId
      && shift.date === newShift.date
  )

  const currentDailyMinutes = employeeDailyShifts.reduce(
    (total, shift) =>
      total + getIntervalDuration(shift.interval),
      0
  )
  const exceedsDailyLimit = currentDailyMinutes + newShiftDuration > employee.maxDailyMinutes
  if (exceedsDailyLimit) {
    throw new ShiftValidationError('Employee exceeds the daily working time limit')
  }

  const isWithinSiteAllowedHours = cleaningSite.allowedIntervals.some(
    interval =>
      containsInterval(interval, newShift.interval)
  )
  if (!isWithinSiteAllowedHours) {
    throw new ShiftValidationError('Shift is outside the allowed cleaning hours')
  }

  const hasOverlappingShift = employeeDailyShifts.some(
    shift =>
      intervalsOverlap(shift.interval, newShift.interval)
  )
  if (hasOverlappingShift) {
    throw new ShiftValidationError('Employee already has an overlapping shift')
  }

  const isEmployeeAvailable = employee.availability === undefined
    ? true
    : employee.availability.some(
      interval => containsInterval(interval, newShift.interval)
    )
  if (!isEmployeeAvailable) {
    throw new ShiftValidationError('Employee isn\'t available')
  }
}

export const createCleaningShift = (
  newShift: NewCleaningShift,
  cleaningShifts: CleaningShift[],
  employees: Employee[],
  cleaningSites: CleaningSite[],
  absences: Absence[]
): CleaningShift => {
  validateCleaningShift(
    newShift,
    cleaningShifts,
    employees,
    cleaningSites,
    absences
  )

  const newShiftId = cleaningShifts.length === 0
    ? 1
    : Math.max(...cleaningShifts.map(shift => shift.id)) + 1

  return {
    id: newShiftId,
    ...newShift
  }
}

const canAssignShift = (
  newShift: NewCleaningShift,
  cleaningShifts: CleaningShift[],
  employees: Employee[],
  cleaningSites: CleaningSite[],
  absences: Absence[]
): boolean => {
  try {
    validateCleaningShift(
      newShift,
      cleaningShifts,
      employees,
      cleaningSites,
      absences
    )

    return true
  } catch (error) {
    if (error instanceof ShiftValidationError) {
      return false
    }

    throw error
  }
}

export const findDirectReplacements = (
  shift: CleaningShift,
  cleaningShifts: CleaningShift[],
  employees: Employee[],
  cleaningSites: CleaningSite[],
  absences: Absence[]
): CleaningShift[] => {
  const otherShifts = cleaningShifts.filter(
    existingShift => existingShift.id !== shift.id
  )

  const replacements: CleaningShift[] = []

  for (const employee of employees) {
    if (employee.id === shift.employeeId) {
      continue
    }

    const candidate: CleaningShift = {
      ...shift,
      employeeId: employee.id
    }

    if (
      canAssignShift(
        candidate,
        otherShifts,
        employees,
        cleaningSites,
        absences
      )
    ) {
      replacements.push(candidate)
    }
  }

  return replacements
}

export const findAlternativeReplacements = (
  shift: CleaningShift,
  cleaningShifts: CleaningShift[],
  employees: Employee[],
  cleaningSites: CleaningSite[],
  absences: Absence[]
): CleaningShift[] => {
  const cleaningSite = cleaningSites.find(
    site => site.id === shift.siteId
  )

  if (cleaningSite === undefined) {
    throw new Error('Cleaning site not found')
  }

  const otherShifts = cleaningShifts.filter(
    existingShift => existingShift.id !== shift.id
  )

  const replacements: CleaningShift[] = []
  const possibleStartTimes = new Set<number>()

  for (const interval of cleaningSite.allowedIntervals) {
    const firstStart = Math.ceil(interval.start / 30) * 30

    for (
      let start = firstStart;
      start + cleaningSite.duration <= interval.end;
      start += 30
    ) {
      if (start !== shift.interval.start) {
        possibleStartTimes.add(start)
      }
    }
  }

  for (const start of possibleStartTimes) {
    for (const employee of employees) {
      const candidate: CleaningShift = {
        ...shift,
        employeeId: employee.id,
        interval: {
          start,
          end: start + cleaningSite.duration
        }
      }

      if (
        canAssignShift(
          candidate,
          otherShifts,
          employees,
          cleaningSites,
          absences
        )
      ) {
        replacements.push(candidate)
      }
    }
  }

  return replacements.sort((a, b) => {
    const distanceA = Math.abs(
      a.interval.start - shift.interval.start
    )

    const distanceB = Math.abs(
      b.interval.start - shift.interval.start
    )

    return distanceA - distanceB ||
      a.interval.start - b.interval.start ||
      a.employeeId! - b.employeeId!
  })
}

export const findReplacements = (
  shift: CleaningShift,
  cleaningShifts: CleaningShift[],
  employees: Employee[],
  cleaningSites: CleaningSite[],
  absences: Absence[]
): CleaningShift[] => {
  const directReplacements = findDirectReplacements(
    shift,
    cleaningShifts,
    employees,
    cleaningSites,
    absences
  )

  if (directReplacements.length > 0) {
    return directReplacements
  }

  return findAlternativeReplacements(
    shift,
    cleaningShifts,
    employees,
    cleaningSites,
    absences
  )
}

export const replaceCleaningShift = (
  replacement: CleaningShift,
  cleaningShifts: CleaningShift[],
  employees: Employee[],
  cleaningSites: CleaningSite[],
  absences: Absence[]
): CleaningShift[] => {
  const originalShift = cleaningShifts.find(
    shift => shift.id === replacement.id
  )

  if (originalShift === undefined) {
    throw new Error('Original shift not found')
  }

  if (
    originalShift.siteId !== replacement.siteId ||
    originalShift.date !== replacement.date
  ) {
    throw new Error('Replacement must preserve site and date')
  }

  const otherShifts = cleaningShifts.filter(
    shift => shift.id !== replacement.id
  )

  validateCleaningShift(
    replacement,
    otherShifts,
    employees,
    cleaningSites,
    absences
  )

  return cleaningShifts.map(shift =>
    shift.id === replacement.id
      ? replacement
      : shift
  )
}

export const deleteCleaningShift = (
  shiftId: number,
  cleaningShifts: CleaningShift[]
): CleaningShift[] => {
  const shiftExists = cleaningShifts.some(
    shift => shift.id === shiftId
  )

  if (!shiftExists) {
    throw new Error('Cleaning shift not found')
  }

  return cleaningShifts.filter(
    shift => shift.id !== shiftId
  )
}