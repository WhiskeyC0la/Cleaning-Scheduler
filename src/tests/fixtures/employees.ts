import type { Employee } from '../../types'
import { createTimeInterval, timeToMinutes } from '../../utils/time'

const employees: Employee[] = [
  {
    id: 1,
    name: 'Mikko',
    maxDailyMinutes: timeToMinutes(8)
  },
  {
    id: 2,
    name: 'Anna',
    availability: [
      createTimeInterval('8:00', '16:00')
    ],
    maxDailyMinutes: timeToMinutes(8)
  },
  {
    id: 3,
    name: 'Laura',
    availability: [
      createTimeInterval('13:00', '21:00')
    ],
    maxDailyMinutes: timeToMinutes(8)
  },
  {
    id: 4,
    name: 'Emma',
    availability: [
      createTimeInterval('8:00', '20:00')
    ],
    maxDailyMinutes: timeToMinutes(8)
  }
]

export default employees