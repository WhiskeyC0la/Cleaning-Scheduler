import type { Absence } from '../../types'
import { createTimeInterval } from '../../utils/time'

const absences: Absence[] = [
  {
    id: 1,
    employeeId: 2,
    date: '2026-12-03',
    interval: createTimeInterval('11:00', '12:00')
  },
  {
    id: 2,
    employeeId: 2,
    date: '2026-12-04',
    interval: createTimeInterval('08:00', '12:00')
  },
  {
    id: 3,
    employeeId: 1,
    date: '2026-12-04',
    interval: createTimeInterval('11:00', '12:00')
  }
]

export default absences