import type { CleaningShift } from '../../types'
import { createTimeInterval } from '../../utils/time'

const cleaningShifts: CleaningShift[] = [

  {
    id: 1,
    siteId: 1,
    employeeId: 2,
    date: '2026-12-03',
    interval: createTimeInterval('08:00', '11:00')
  },
  {
    id: 2,
    siteId: 2,
    employeeId: 1,
    date: '2026-12-03',
    interval: createTimeInterval('06:00', '08:00')
  },
  {
    id: 3,
    siteId: 3,
    employeeId: 3,
    date: '2026-12-03',
    interval: createTimeInterval('13:00', '17:00')
  },
  {
    id: 4,
    siteId: 4,
    employeeId: 2,
    date: '2026-12-03',
    interval: createTimeInterval('11:00', '12:00')
  },
  {
    id: 5,
    siteId: 5,
    employeeId: 1,
    date: '2026-12-03',
    interval: createTimeInterval('10:00', '14:00')
  },
  {
    id: 6,
    siteId: 6,
    employeeId: 4,
    date: '2026-12-03',
    interval: createTimeInterval('08:00', '10:00')
  },
  {
    id: 7,
    siteId: 7,
    employeeId: 3,
    date: '2026-12-03',
    interval: createTimeInterval('18:00', '19:00')
  },
  {
    id: 8,
    siteId: 1,
    employeeId: 2,
    date: '2026-12-04',
    interval: createTimeInterval('08:00', '11:00')
  },
  {
    id: 9,
    siteId: 2,
    employeeId: 1,
    date: '2026-12-04',
    interval: createTimeInterval('06:00', '08:00')
  },
  {
    id: 10,
    siteId: 3,
    employeeId: 3,
    date: '2026-12-04',
    interval: createTimeInterval('13:00', '17:00')
  },
  {
    id: 11,
    siteId: 4,
    employeeId: 2,
    date: '2026-12-04',
    interval: createTimeInterval('11:00', '12:00')
  },
  {
    id: 12,
    siteId: 5,
    employeeId: 4,
    date: '2026-12-04',
    interval: createTimeInterval('08:00', '12:00')
  },
  {
    id: 13,
    siteId: 6,
    employeeId: 1,
    date: '2026-12-04',
    interval: createTimeInterval('08:00', '10:00')
  },
  {
    id: 14,
    siteId: 7,
    employeeId: 3,
    date: '2026-12-04',
    interval: createTimeInterval('18:00', '19:00')
  }
]

export default cleaningShifts