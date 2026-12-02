import { useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  Radio,
  Alert,
  Chip
} from '@mui/material'

import type {
  CleaningShift,
  CleaningSite,
  Employee
} from '../../../types'

import {
  minutesToTime,
  minutesToHours
} from '../../../utils/time'

type ModalProps = {
  shift: CleaningShift
  replacements: CleaningShift[]
  employees: Employee[]
  cleaningSites: CleaningSite[]
  onClose: () => void
  onConfirm: (replacement: CleaningShift) => void
}

const ReplacementModal = ({
  shift,
  replacements,
  employees,
  cleaningSites,
  onClose,
  onConfirm
}: ModalProps) => {
  const [selectedReplacement, setSelectedReplacement] =
    useState<CleaningShift | null>(null)

  const [error, setError] = useState('')

  const cleaningSite = cleaningSites.find(
    site => site.id === shift.siteId
  )

  const originalEmployee = employees.find(
    employee => employee.id === shift.employeeId
  )

  const hasDirectReplacements = replacements.some(
    replacement =>
      replacement.interval.start === shift.interval.start &&
      replacement.interval.end === shift.interval.end
  )

  const handleConfirm = () => {
    setError('')

    if (selectedReplacement === null) {
      setError('Select a replacement')
      return
    }

    try {
      onConfirm(selectedReplacement)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred'
      )
    }
  }

  return (
    <Dialog
      open
      fullWidth
      maxWidth='sm'
      onClose={onClose}
    >
      <DialogTitle>
        Find replacement
      </DialogTitle>

      <Divider />

      <DialogContent>
        <Paper
          variant='outlined'
          sx={{
            p: 2,
            mb: 3,
            bgcolor: 'action.hover'
          }}
        >
          <Stack spacing={0.5}>
            <Typography
              variant='caption'
              sx={{ color: 'text.secondary' }}
            >
              Original assignment
            </Typography>

            <Typography
              variant='subtitle1'
              sx={{ fontWeight: 600 }}
            >
              {cleaningSite?.name ?? 'Unknown site'}
            </Typography>

            <Typography variant='body2'>
              {shift.date}
            </Typography>

            <Typography variant='body2'>
              {minutesToTime(shift.interval.start)}
              {' - '}
              {minutesToTime(shift.interval.end)}
            </Typography>

            <Typography
              variant='body2'
              sx={{ color: 'error.main' }}
            >
              {originalEmployee?.name ?? 'Unassigned'}
              {' — absent'}
            </Typography>

            {cleaningSite !== undefined && (
              <>
                <Divider sx={{ my: 1 }} />

                <Typography
                  variant='caption'
                  sx={{ color: 'text.secondary' }}
                >
                  Allowed cleaning hours
                </Typography>

                <Stack
                  direction='row'
                  spacing={1}
                  useFlexGap
                  sx={{ flexWrap: 'wrap' }}
                >
                  {cleaningSite.allowedIntervals.map(interval => (
                    <Chip
                      key={`${interval.start}-${interval.end}`}
                      label={`${minutesToTime(interval.start)} – ${minutesToTime(interval.end)}`}
                      size='small'
                      variant='outlined'
                    />
                  ))}
                </Stack>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pt: 1
                  }}
                >
                  <Typography
                    variant='caption'
                    sx={{ color: 'text.secondary' }}
                  >
                    Cleaning duration
                  </Typography>

                  <Typography
                    variant='body2'
                    sx={{ fontWeight: 500 }}
                  >
                    {minutesToHours(cleaningSite.duration)}
                  </Typography>
                </Box>
              </>
            )}
          </Stack>
        </Paper>

        {replacements.length === 0 ? (
          <Alert severity='warning'>
            No suitable replacement found within the
            allowed cleaning hours on this date.
          </Alert>
        ) : (
          <>
            <Typography
              variant='subtitle1'
              sx={{ fontWeight: 600, mb: 1 }}
            >
              {hasDirectReplacements
                ? 'Direct replacements'
                : 'Alternative cleaning times'}
            </Typography>

            <Typography
              variant='body2'
              sx={{ color: 'text.secondary', mb: 2 }}
            >
              {hasDirectReplacements
                ? 'The original cleaning time can be preserved.'
                : 'No employee is available at the original time. Select an alternative assignment.'}
            </Typography>

            <Stack spacing={1}>
              {replacements.map(replacement => {
                const employee = employees.find(
                  employee =>
                    employee.id === replacement.employeeId
                )

                const timeDifference =
                  replacement.interval.start -
                  shift.interval.start

                const isSelected =
                  selectedReplacement?.employeeId ===
                    replacement.employeeId &&
                  selectedReplacement?.interval.start ===
                    replacement.interval.start

                return (
                  <Paper
                    key={`${replacement.employeeId}-${replacement.interval.start}`}
                    variant='outlined'
                    onClick={() => {
                      setSelectedReplacement(replacement)
                      setError('')
                    }}
                    sx={{
                      p: 1,
                      cursor: 'pointer',
                      borderColor: isSelected
                        ? 'primary.main'
                        : 'divider',
                      bgcolor: isSelected
                        ? 'action.selected'
                        : 'background.paper',
                      '&:hover': {
                        bgcolor: 'action.hover'
                      }
                    }}
                  >
                    <Stack
                      direction='row'
                      spacing={1}
                      sx={{ alignItems: 'center' }}
                    >
                      <Radio
                        checked={isSelected}
                        size='small'
                        slotProps={{
                          input: {
                            'aria-label': `Select ${employee?.name ?? 'employee'} at ${minutesToTime(replacement.interval.start)}`
                          }
                        }}
                      />

                      <Box sx={{ flex: 1 }}>
                        <Typography
                          variant='body2'
                          sx={{ fontWeight: 600 }}
                        >
                          {employee?.name ?? 'Unknown employee'}
                        </Typography>

                        <Typography
                          variant='body2'
                          sx={{ color: 'primary.main' }}
                        >
                          {minutesToTime(replacement.interval.start)}
                          {' - '}
                          {minutesToTime(replacement.interval.end)}
                        </Typography>
                      </Box>

                      <Typography
                        variant='caption'
                        sx={{ color: 'text.secondary' }}
                      >
                        {timeDifference === 0
                          ? 'Original time'
                          : `${minutesToHours(Math.abs(timeDifference))} ${
                              timeDifference > 0 ? 'later' : 'earlier'
                            }`}
                      </Typography>
                    </Stack>
                  </Paper>
                )
              })}
            </Stack>
          </>
        )}

        {error && (
          <Alert severity='error' sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>

      <Divider />

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>
          Cancel
        </Button>

        <Button
          variant='contained'
          disabled={selectedReplacement === null}
          onClick={handleConfirm}
        >
          Confirm replacement
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ReplacementModal