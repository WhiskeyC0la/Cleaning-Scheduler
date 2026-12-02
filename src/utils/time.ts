import type { TimeInterval } from '../types'

export const timeToMinutes = (timeHours: string | number): number => {
  if (typeof timeHours === 'string' && timeHours.includes(':')) {
    const [hours, minutes] = timeHours.split(':').map(Number)
    return hours * 60 + minutes
  }
  return Number(timeHours) * 60
}

export const minutesToTime = (timeMinutes: number): string => {
  const hours = String(Math.floor(timeMinutes / 60)).padStart(2, '0')
  const minutes = String(timeMinutes % 60).padStart(2, '0')
  return `${hours}:${minutes}`
}

export const minutesToHours = (timeMinutes: number): string => {
  const hours = Math.floor(timeMinutes / 60)
  const minutes = timeMinutes % 60
  return !minutes ? `${hours} h` : `${hours} h ${minutes} min`
}

export const createTimeInterval = (start: string, end: string): TimeInterval => {
  return {
    start: timeToMinutes(start),
    end: timeToMinutes(end)
  }
}

export const getIntervalDuration = (interval: TimeInterval): number => {
  return interval.end - interval.start
}

export const intervalsOverlap = (first: TimeInterval, second: TimeInterval): boolean => {
  return first.end > second.start && second.end > first.start
}

export const containsInterval = (outer: TimeInterval, inner: TimeInterval): boolean => {
  return (
    inner.start >= outer.start && inner.end <= outer.end
  )
}
