import { useState } from 'react'
import { Box, Tabs, Tab, Typography, Button } from '@mui/material'
import type { CleaningShift, NewCleaningShift, Employee, NewEmployee, Absence, NewAbsence } from './types'
import initialCleaningShifts from './data/cleaningShifts'
import initialAbsences from './data/absences'
import initialEmployees from './data/employees'
import cleaningSites from './data/cleaningSites'
import EmployeeListPage from './components/employees/EmployeeListPage'
import ShiftListPage from './components/shifts/ShiftListPage'
import { createCleaningShift, replaceCleaningShift, deleteCleaningShift } from './services/shifts'
import { createAbsence } from './services/absences'
import { useLocalStorage } from './hooks/useLocalStorage'

function App() {
  const [employees, setEmployees] = useLocalStorage<Employee[]>(
    'cleaning-demo-employees',
    initialEmployees
  )
  const [cleaningShifts, setCleaningShifts] = useLocalStorage<CleaningShift[]>(
    'cleaning-demo-shifts',
    initialCleaningShifts
  )
  const [activePage, setActivePage] = useState<'schedule' | 'employees'>('schedule')
  const [absences, setAbsences] = useLocalStorage<Absence[]>(
    'cleaning-demo-absences',
    initialAbsences
  )

  const handleResetDemo = () => {
    const confirmed = window.confirm(
      'Reset all changes and restore the original demo data?'
    )

    if (!confirmed) {
      return
    }

    setEmployees(initialEmployees)
    setCleaningShifts(initialCleaningShifts)
    setAbsences(initialAbsences)
  }

  const handleAddEmployee = (newEmployee: NewEmployee) => {
    setEmployees(previousEmployees => {
      const newEmployeeId = previousEmployees.length === 0
        ? 1
        : Math.max(...previousEmployees.map(employee => employee.id)) + 1

      return [
        ...previousEmployees,
        {
          id: newEmployeeId,
          ...newEmployee
        }
      ]
    })
  }

  const handleAddShift = (newShift: NewCleaningShift) => {
    const createdShift = createCleaningShift(
      newShift,
      cleaningShifts,
      employees,
      cleaningSites,
      absences
    )
    setCleaningShifts(previousShifts => ([
        ...previousShifts,
        createdShift
      ])
    )
  }

  const handleAddAbsence = (newAbsence: NewAbsence) => {
    const createdAbsence = createAbsence(
      newAbsence,
      absences,
      employees
    )

    setAbsences(previous => [
      ...previous,
      createdAbsence
    ])
  }

  const handleReplaceShift = (replacement: CleaningShift) => {
    const updatedShifts = replaceCleaningShift(
      replacement,
      cleaningShifts,
      employees,
      cleaningSites,
      absences
    )

    setCleaningShifts(updatedShifts)
  }

  const handleDeleteShift = (shiftId: number) => {
    const updatedShifts = deleteCleaningShift(
      shiftId,
      cleaningShifts
    )

    setCleaningShifts(updatedShifts)
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default'
      }}
    >
      <Box
        sx={{
          bgcolor: '#1e293b',
          color: '#ffffff',
          px: 3,
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Box>
          <Typography
            variant='h5'
            component='h1'
          >
            Cleaning Scheduler
          </Typography>
          <Typography
            variant='body2'
            sx={{ color: '#cbd5e1' }}
          >
            Workforce & shift management
          </Typography>
        </Box>
        
        <Button
          variant='outlined'
          size='small'
          color='inherit'
          sx={{
            borderColor: '#64748b',
            '&:hover': {
              bgcolor: 'rgba(255, 255, 255, 0.08)',
              borderColor: '#cbd5e1'
            }
          }}
          onClick={handleResetDemo}
        >
          Reset demo
        </Button>
      </Box>
      
      <Box
        sx={{
          bgcolor: 'background.paper',
          px: 3,
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Tabs
          value={activePage}
          onChange={(_, value) => setActivePage(value)}
        >
          <Tab
            label='Schedule'
            value='schedule'
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.95rem'
            }}
          />
          <Tab
            label='Employees'
            value='employees'
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.95rem'
            }}
          />
        </Tabs>
      </Box>

      <Box
        sx={{
          px: 3,
          py: 3,
          maxWidth: '1800px',
          mx: 'auto'
        }}
      >
        {activePage === 'employees' && (
          <EmployeeListPage
            employees={employees}
            onAddEmployee={handleAddEmployee}
          />
        )}
        {activePage === 'schedule' && (
          <ShiftListPage
            shifts={cleaningShifts}
            onAddShift={handleAddShift}
            employees={employees}
            cleaningSites={cleaningSites}
            absences={absences}
            onAddAbsence={handleAddAbsence}
            onReplaceShift={handleReplaceShift}
            onDeleteShift={handleDeleteShift}
          />
        )}
      </Box>
    </Box>
  )
}

export default App
