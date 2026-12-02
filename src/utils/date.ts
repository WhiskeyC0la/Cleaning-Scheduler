export const getWeekStart = (date: Date): Date => {
  const result = new Date(date)
  const day = result.getDay()
  const offset = (day + 6) % 7

  result.setDate(result.getDate() - offset)
  result.setHours(0, 0, 0, 0)

  return result
}

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date)

  result.setDate(result.getDate() + days)

  return result
}

export const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export const getWeekDays = (weekStart: Date): Date[] => {
  const weekDays: Date[] = []

  for (let day = 0; day < 7; day ++) {
    weekDays.push(addDays(weekStart, day))
  }

  return weekDays
}