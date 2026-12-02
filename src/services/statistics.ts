import type { CleaningShift, EmployeeStats, SiteStats } from '../types'
import { formatDate } from '../utils/date'
import { getIntervalDuration } from '../utils/time'

export const getWeeklyStatistics = (
  shifts: CleaningShift[],
  weekDays: Date[]
) => {

  const shiftsByDate: Record<string, CleaningShift[]> = {}

  const employeeStats: EmployeeStats = {}

  const siteStats: SiteStats = {}
  
  const dates = weekDays.map(day => formatDate(day))

  for (const shift of shifts) {
    if (!dates.includes(shift.date)) {
      continue
    }

    const duration = getIntervalDuration(shift.interval)

    if (!Object.hasOwn(shiftsByDate, shift.date)) {
      shiftsByDate[shift.date] = []
    }
    shiftsByDate[shift.date].push(shift)

    if (shift.employeeId !== null) {
      const employeeId = shift.employeeId

      if (!Object.hasOwn(employeeStats, employeeId)) {
        employeeStats[employeeId] = {
          days: {},
          totalMinutes: 0
        }
      }

      const employee = employeeStats[employeeId]
      if (!Object.hasOwn(employee.days, shift.date)) {
        employee.days[shift.date] = 0
      }

      employee.days[shift.date] += duration
      employee.totalMinutes += duration
    }

    const siteId = shift.siteId

    if (!Object.hasOwn(siteStats, siteId)) {
      siteStats[siteId] = {
        days: {},
        totalMinutes: 0,
        totalCount: 0
      }
    }

    const site = siteStats[siteId]
    if (!Object.hasOwn(site.days, shift.date)) {
      site.days[shift.date] = {
        minutes: 0,
        count: 0
      }
    }

    site.days[shift.date].minutes += duration
    site.days[shift.date].count += 1

    site.totalMinutes += duration
    site.totalCount += 1
  }

  return {
    shiftsByDate,
    employeeStats,
    siteStats
  }
}