import type { Employee, EmployeeStats } from '../../../types'
import {
  Paper,
  Typography,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@mui/material'
import { formatDate } from '../../../utils/date'
import { minutesToHours } from '../../../utils/time'

type EmployeeStatisticProps = {
  employees: Employee[]
  weekDays: Date[]
  employeeStats: EmployeeStats
}

const EmployeeWorkload = ({ employees, weekDays, employeeStats }: EmployeeStatisticProps) => {
  return (
    <Paper
      variant='outlined'
      sx={{
        p: 2,
        mb: 3,
        borderRadius: 2
      }}
    >
      <Typography variant='h6'>
        Employee workload
      </Typography>

      <Typography
        variant='body2'
        sx={{
          color: 'text.secondary',
          mb: 2
        }}
      >
        Scheduled working hours
      </Typography>

      <TableContainer>
        <Table size='small'>
          <TableHead
            sx={{
              bgcolor: 'action.hover',
              '& .MuiTableCell-root': {
                fontWeight: 600,
                whiteSpace: 'nowrap'
              }
            }}
          >
            <TableRow>
              <TableCell>Employee</TableCell>

              {weekDays.map(day => (
                <TableCell
                  key={formatDate(day)}
                  align='center'
                >
                  {day.toLocaleDateString('en-GB', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short'
                  })}
                </TableCell>
              ))}

              <TableCell align='center'>Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {employees.map(employee => {
              const stats = employeeStats[employee.id]
              return (
                <TableRow key={employee.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {employee.name}
                  </TableCell>

                  {weekDays.map(day => {
                    const date = formatDate(day)
                    const minutes = stats?.days[date] ?? 0
                    return (
                      <TableCell key={date} align='center'>
                        {minutes === 0 ? '—' : minutesToHours(minutes)}
                      </TableCell>
                    )
                  })}

                  <TableCell
                    align='center'
                    sx={{
                      fontWeight: 600,
                      color: 'primary.main'
                    }}
                  >
                    {minutesToHours(stats?.totalMinutes ?? 0)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  )
}

export default EmployeeWorkload
