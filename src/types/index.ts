export interface TimeInterval {
  start: number,
  end: number
}

export interface Employee {
  id: number,
  name: string,
  availability?: TimeInterval[],
  maxDailyMinutes: number
}

export type NewEmployee = Omit<Employee, 'id'>

export interface CleaningSite {
  id: number,
  name: string,
  duration: number,
  allowedIntervals: TimeInterval[]
}

export interface CleaningShift {
  id: number,
  siteId: number,
  employeeId: number | null,
  date: string,
  interval: TimeInterval
}

export type NewCleaningShift = Omit<CleaningShift, 'id'>

export interface Absence {
  id: number,
  employeeId: number,
  date: string,
  interval: TimeInterval
}

export type NewAbsence = Omit<Absence, 'id'>

export type EmployeeStats = Record<number, {
  days: Record<string, number>
  totalMinutes: number
}>

export type SiteStats = Record<number, {
  days: Record<string, {
    minutes: number
    count: number
  }>
  totalMinutes: number
  totalCount: number
}>