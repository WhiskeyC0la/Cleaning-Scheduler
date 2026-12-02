import { useState } from 'react'
import {
  Button,
  Box,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  TableContainer
} from '@mui/material'
import type { Employee, NewEmployee } from '../../../types'
import EmployeeModal from '../EmployeeForm'
import { minutesToTime, minutesToHours } from '../../../utils/time'

type EmployeesProps = {
  employees: Employee[],
  onAddEmployee: (employee: NewEmployee) => void
}

const EmployeeListPage = ({ employees, onAddEmployee }: EmployeesProps) => {
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  
  const openModal = (): void => setModalOpen(true)
  const closeModal = (): void => setModalOpen(false)
  const handleSubmit = (newEmployee: NewEmployee) => {
    onAddEmployee(newEmployee)
    closeModal()
  }

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3
        }}
      >
        <Box>
          <Typography variant='h4'>Employees</Typography>

          <Typography
            variant='body2'
            sx={{ color: 'text.secondary' }}
          >
            Manage employees, availability and working hours
          </Typography>
        </Box>

        <Button
          type='button'
          variant='contained'
          color='primary'
          onClick={openModal}
        >
          Add new employee
        </Button>
      </Box>
      
      <Paper
        variant='outlined'
        sx={{ p: 2, borderRadius: 2 }}
      >
        <Typography variant='h6'>
          Employee overview
        </Typography>

        <Typography
          variant='body2'
          sx={{ color: 'text.secondary', mb: 2 }}
        >
          {employees.length} registered employees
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
                <TableCell>Name</TableCell>
                <TableCell>Employee availability</TableCell>
                <TableCell>Max daily hours</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.map(employee =>
              <TableRow key={employee.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{employee.name}</TableCell>

                <TableCell>
                  <Stack
                    direction='row'
                    spacing={1}
                    useFlexGap
                    sx={{ flexWrap: 'wrap' }}
                  >
                    {employee.availability === undefined
                      ? <Chip
                          label='Unrestricted'
                          color='success'
                          variant='outlined'
                          size='small'
                        />
                      : employee.availability.length === 0
                      ? <Chip
                          label='Unavailable'
                          color='error'
                          variant='outlined'
                          size='small'
                        />
                      : employee.availability.map(interval =>
                        <Chip
                          key={`${interval.start}-${interval.end}`}
                          label={`${minutesToTime(interval.start)} - ${minutesToTime(interval.end)}`}
                          variant='outlined'
                          size='small'
                        />
                    )}
                  </Stack>
                </TableCell>

                <TableCell
                  sx={{
                    fontWeight: 600,
                    color: 'primary.main'
                  }}
                >
                  {minutesToHours(employee.maxDailyMinutes)}
                </TableCell>
              </TableRow>)}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <EmployeeModal
        modalOpen={modalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </Box>
  )
}

export default EmployeeListPage