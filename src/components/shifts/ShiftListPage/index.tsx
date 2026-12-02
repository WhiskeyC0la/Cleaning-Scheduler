import { useState } from 'react'
import {
  Button,
  Box,
  Typography,
  Stack,
  Paper
} from '@mui/material'
import type {
  Absence,
  CleaningShift,
  CleaningSite,
  Employee,
  NewAbsence,
  NewCleaningShift
} from '../../../types'
import ShiftModal from '../ShiftForm'
import ShiftCard from '../ShiftCard'
import ReplacementModal from '../ReplacementModal'
import AbsenceModal from '../../absences'
import { isShiftAffectedByAbsence } from '../../../services/absences'
import { findReplacements } from '../../../services/shifts'
import { getWeeklyStatistics } from '../../../services/statistics'
import { getWeekStart, addDays, formatDate, getWeekDays } from '../../../utils/date'
import EmployeeWorkload  from '../EmployeeWorkload'
import CleaningSiteStatistics from '../CleaningSiteStatistics'

type ShiftProps = {
  shifts: CleaningShift[],
  onAddShift: (shift: NewCleaningShift) => void,
  employees: Employee[],
  cleaningSites: CleaningSite[],
  absences: Absence[],
  onAddAbsence: (absence: NewAbsence) => void
  onReplaceShift: (replacement: CleaningShift) => void
  onDeleteShift: (shiftId: number) => void
}

const ShiftListPage = ({
  shifts,
  onAddShift,
  employees,
  cleaningSites,
  absences,
  onAddAbsence,
  onReplaceShift,
  onDeleteShift
}: ShiftProps) => {
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [weekStart, setWeekStart] = useState<Date>(() => getWeekStart(new Date(2027, 0, 4)))
  const [absenceModalOpen, setAbsenceModalOpen] = useState<boolean>(false)
  const [selectedShift, setSelectedShift] = useState<CleaningShift | null>(null)
  
  const weekDays = getWeekDays(weekStart)

  const { shiftsByDate, employeeStats, siteStats } = getWeeklyStatistics(shifts, weekDays)

  const openModal = (): void => setModalOpen(true)
  const closeModal = (): void => setModalOpen(false)
  const handleSubmit = (newShift: NewCleaningShift) => {
    onAddShift(newShift)
    closeModal()
  }

  const handlePreviousWeek = () => {
    setWeekStart(previous => addDays(previous, -7))
  }

  const handleNextWeek = () => {
    setWeekStart(previous => addDays(previous, 7))
  }

  const handleCurrentWeek = () => {
    setWeekStart(getWeekStart(new Date()))
  }

  const handleAbsenceSubmit = (newAbsence: NewAbsence) => {
    onAddAbsence(newAbsence)
    setAbsenceModalOpen(false)
  }

  const handleFindReplacement = (shift: CleaningShift) => {
    setSelectedShift(shift)
  }

  const handleCloseReplacement = () => {
    setSelectedShift(null)
  }

  const replacements = selectedShift === null
  ? []
  : findReplacements(
      selectedShift,
      shifts,
      employees,
      cleaningSites,
      absences
    )

  const handleConfirmReplacement = (replacement: CleaningShift) => {
    onReplaceShift(replacement)
    handleCloseReplacement()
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
          <Typography variant='h4'>
            Weekly schedule
          </Typography>

          <Typography
            variant='body2'
            sx={{ color: 'text.secondary' }}
          >
            Manage cleaning shifts
          </Typography>
        </Box>

        <Stack direction='row' spacing={1.5}>
          <Button
            type='button'
            variant='contained'
            color='primary'
            onClick={openModal}
          >
            Add new shift
          </Button>

          <Button
            variant='outlined'
            color='error'
            onClick={() => setAbsenceModalOpen(true)}
          >
            Report absence
          </Button>
        </Stack>
      </Box>
      <Paper
        variant='outlined'
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
            mb: 2
          }}
        >
          <Stack
            direction='row'
            spacing={1}
            sx={{ alignItems: 'center' }}
          >
            <Button
              variant='outlined'
              size='small'
              sx={{ minWidth: 36 }}
              aria-label='Previous week'
              onClick={handlePreviousWeek}
            >
              {'<'}
            </Button>

            <Typography
              variant='body2'
              sx={{
                fontWeight: 600,
                ml: 1
              }}
            >
              {weekStart.toLocaleDateString('en-GB')}
                {' - '}
              {addDays(weekStart, 6).toLocaleDateString('en-GB')}
            </Typography>

            <Button
              variant='outlined'
              size='small'
              sx={{ minWidth: 36 }}
              aria-label='Next week'
              onClick={handleNextWeek}
            >
              {'>'}
            </Button>
          </Stack>

          <Button
            variant='outlined'
            size='small'
            onClick={handleCurrentWeek}
          >
            Today
          </Button>
        </Box>
          
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(150px, 1fr))',
            gap: 1,
            overflowX: 'auto'
          }}
        >
          {weekDays.map(day => {
            const dayShifts = (shiftsByDate[formatDate(day)] ?? [])
              .sort((a, b) => a.interval.start - b.interval.start)
            const isToday = formatDate(day) === formatDate(new Date())

            return (
              <Box
                key={formatDate(day)}
                sx={{
                  bgcolor: '#f8fafc',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1.5,
                  p: 1,
                  minHeight: 350
                }}
              >
                <Box
                  sx={{
                    bgcolor: isToday ? 'primary.main' : '#e2e8f0',
                    color: isToday ? '#ffffff' : 'text.primary',
                    borderRadius: 1,
                    textAlign: 'center',
                    py: 1.5,
                    mb: 1
                  }}
                >
                  <Typography
                    variant='subtitle2'
                    sx={{ fontWeight: 600 }}
                    align='center'
                  >
                    {day.toLocaleDateString('en-GB', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short'
                    })}
                  </Typography>
                </Box>

                {dayShifts.length === 0 && (
                  <Typography
                    variant='caption'
                    sx={{
                      display: 'block',
                      textAlign: 'center',
                      color: 'text.secondary',
                      mt: 2
                    }}
                  >
                    No shifts
                  </Typography>
                )}

                {dayShifts.map(shift => (
                  <Box key={shift.id}>
                    <ShiftCard
                      shift={shift}
                      employees={employees}
                      cleaningSites={cleaningSites}
                      needsReplacement={isShiftAffectedByAbsence(shift, absences)}
                      onFindReplacement={handleFindReplacement}
                      onDeleteShift={onDeleteShift}
                    />
                  </Box>
                ))}
              </Box>
            )
          })}
        </Box>
      </Paper>

      <EmployeeWorkload
        employees={employees}
        weekDays={weekDays}
        employeeStats={employeeStats}
      />

      <CleaningSiteStatistics
        cleaningSites={cleaningSites}
        weekDays={weekDays}
        siteStats={siteStats}
      />
          
      <ShiftModal
        modalOpen={modalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        employees={employees}
        cleaningSites={cleaningSites}
      />

      <AbsenceModal
        modalOpen={absenceModalOpen}
        onClose={() => setAbsenceModalOpen(false)}
        onSubmit={handleAbsenceSubmit}
        employees={employees}
      />

      {selectedShift !== null && (
        <ReplacementModal
          shift={selectedShift}
          replacements={replacements}
          employees={employees}
          cleaningSites={cleaningSites}
          onClose={handleCloseReplacement}
          onConfirm={handleConfirmReplacement}
        />
      )}
    </Box>
  )
}

export default ShiftListPage