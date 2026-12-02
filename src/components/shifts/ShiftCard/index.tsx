import { useState } from 'react'
import {
  Alert,
  Paper,
  Stack,
  Typography,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material'
import type { CleaningShift, CleaningSite, Employee } from '../../../types'
import { getIntervalDuration, minutesToHours, minutesToTime } from '../../../utils/time'


type ShiftCardProps = {
  shift: CleaningShift,
  employees: Employee[],
  cleaningSites: CleaningSite[],
  needsReplacement: boolean
  onFindReplacement: (shift: CleaningShift) => void
  onDeleteShift: (shiftId: number) => void
}

const ShiftCard = ({ shift, employees, cleaningSites, needsReplacement, onFindReplacement, onDeleteShift }: ShiftCardProps) => {
  const siteName = cleaningSites.find(site => site.id === shift.siteId)?.name
  const employeeName = employees.find(employee => employee.id === shift.employeeId)?.name
  const cleaningStart = minutesToTime(shift.interval.start)
  const cleaningEnd = minutesToTime(shift.interval.end)
  const cleaningDuration = minutesToHours(getIntervalDuration(shift.interval))

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const handleDelete = () => {
    setDeleteError('')

    try {
      onDeleteShift(shift.id)
      setDeleteModalOpen(false)
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred'
      )
    }
  }

  return (
    <Paper
      variant='outlined'
      sx={{
        p: 1.5,
        mt: 1,
        borderRadius: 2,
        borderLeft: '3px solid',
        borderLeftColor: needsReplacement
          ? 'error.main'
          : 'primary.main',
        bgcolor: needsReplacement
          ? 'action.hover'
          : 'background.paper'
      }}
    >
      <Stack spacing={0.5}>
        <Typography
          variant='subtitle2'
          sx={{ fontWeight: 600 }}
        >
          {siteName ?? 'Unknown site'}
        </Typography>

        <Typography
          variant='body2'
          sx={{
            fontWeight: 500,
            color: 'primary.main'
          }}
        >
          {cleaningStart} - {cleaningEnd}
        </Typography>

        <Typography
          variant='body2'
          sx={{ color: 'text.secondary' }}
        >
          {employeeName ?? 'Unassigned'}
        </Typography>

        <Typography
          variant='caption'
          sx={{ color: 'text.secondary' }}
        >
          Duration: {cleaningDuration}
        </Typography>
        {needsReplacement && (
          <>
            <Typography
              variant='caption'
              sx={{
                color: 'error.main',
                fontWeight: 600
              }}
            >
              Replacement needed
            </Typography>

            <Button
              size='small'
              variant='outlined'
              color='error'
              onClick={() => onFindReplacement(shift)}
              sx={{
                fontSize: '0.7rem',
                lineHeight: 1.4
              }}
            >
              Find replacement
            </Button>
          </>
        )}

        <Button
          size='small'
          color='error'
          variant='text'
          onClick={() => {
            setDeleteError('')
            setDeleteModalOpen(true)
          }}
          sx={{
            fontSize: '0.7rem',
            alignSelf: 'flex-end'
          }}
        >
          Delete
        </Button>

        <Dialog
          open={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
        >
          <DialogTitle>Delete cleaning shift?</DialogTitle>

          <DialogContent>
            <DialogContentText>
              The cleaning shift at {siteName} on {shift.date},
              from {cleaningStart} to {cleaningEnd},
              will be removed from the schedule.
            </DialogContentText>

            {deleteError && (
              <Alert severity='error' sx={{ mt: 2 }}>
                {deleteError}
              </Alert>
            )}
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>

            <Button
              variant='contained'
              color='error'
              onClick={handleDelete}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Paper>
  )
}

export default ShiftCard