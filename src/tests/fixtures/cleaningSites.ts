import type { CleaningSite } from '../../types'
import { createTimeInterval, timeToMinutes } from '../../utils/time'

const cleaningSites: CleaningSite[] = [
  {
    id: 1,
    name: 'Site A',
    duration: timeToMinutes(3),
    allowedIntervals: [
        createTimeInterval('8:00', '12:00'),
        createTimeInterval('16:00', '19:00')
    ]
  },
  {
    id: 2,
    name: 'Site B',
    duration: timeToMinutes(2),
    allowedIntervals: [
      createTimeInterval('6:00', '10:00'),
      createTimeInterval('18:00', '21:00')
    ]
  },
  {
    id: 3,
    name: 'Site C',
    duration: timeToMinutes(4),
    allowedIntervals: [
      createTimeInterval('6:00', '20:00')
    ]
  },
  {
    id: 4,
    name: 'Site D',
    duration: timeToMinutes(1),
    allowedIntervals: [
      createTimeInterval('11:00', '12:00')
    ]
  },
  {
    id: 5,
    name: 'Site E',
    duration: timeToMinutes(4),
    allowedIntervals: [
      createTimeInterval('2:00', '15:00')
    ]
  },
  {
    id: 6,
    name: 'Site F',
    duration: timeToMinutes(2),
    allowedIntervals: [
      createTimeInterval('8:00', '11:00')
    ]
  },
  {
    id: 7,
    name: 'Site G',
    duration: timeToMinutes(1),
    allowedIntervals: [
      createTimeInterval('18:00', '20:00')
    ]
  }
]

export default cleaningSites