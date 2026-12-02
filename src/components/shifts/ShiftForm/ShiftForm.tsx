import { useState } from 'react'
import type { SubmitEvent } from 'react'
import {
  Box,
  Button,
  Grid,
  InputLabel,
  TextField,
  Select,
  MenuItem,
  Alert,
  Typography,
  Chip,
  Stack
} from '@mui/material'

import type {
  NewCleaningShift,
  Employee,
  CleaningSite
} from '../../../types'

import { minutesToTime, minutesToHours } from '../../../utils/time'

const timeOptions: number[] = []

for (let minutes = 0; minutes < 1440; minutes += 30) {
  timeOptions.push(minutes)
}

type FormProps = {
  onCancel: () => void
  onSubmit: (shift: NewCleaningShift) => void
  employees: Employee[]
  cleaningSites: CleaningSite[]
}

const ShiftForm = ({
  onCancel,
  onSubmit,
  employees,
  cleaningSites
}: FormProps) => {
  const [siteId, setSiteId] = useState<number | ''>('')
  const [employeeId, setEmployeeId] = useState<number | ''>('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState<number | ''>('')
  const [error, setError] = useState('')

  const selectedSite = cleaningSites.find(site => site.id === siteId)
  const selectedEmployee = employees.find(employee => employee.id === employeeId)

  const endTime =
    selectedSite !== undefined && startTime !== ''
      ? startTime + selectedSite.duration
      : undefined

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (typeof siteId !== 'number') {
      setError('Invalid site id')
      return
    }

    if (typeof employeeId !== 'number') {
      setError('Invalid employee id')
      return
    }

    if (!date) {
      setError('Date is required')
      return
    }

    if(typeof startTime !== 'number' || typeof endTime === 'undefined') {
      setError('Cleaning interval is required')
      return
    }

    const newShift: NewCleaningShift = {
      siteId,
      employeeId,
      date,
      interval: {
        start: startTime,
        end: endTime
      }
    }
    try {
      onSubmit(newShift)
    } catch (error) {
      setError(
        error instanceof Error
        ? error.message
        : 'An unexpected error occured'
      )
    }
  }

  return (
    <Box>
      <form onSubmit={handleSubmit}>
        <InputLabel>* - required field</InputLabel>

        <InputLabel id='site-id-label' sx={{ marginTop: 1 }}>
          Cleaning site*
        </InputLabel>

        <Select
          labelId='site-id-label'
          id='site-id'
          fullWidth
          size='small'
          value={siteId}
          onChange={event => {
            setSiteId(Number(event.target.value))
            setStartTime('')
          }}
        >
          {cleaningSites.map(site => (
            <MenuItem key={site.id} value={site.id}>
              {site.name}
            </MenuItem>
          ))}
        </Select>
        {selectedSite !== undefined && (
          <Box
            sx={{
              mt: 1,
              p: 1.5,
              bgcolor: 'action.hover',
              borderRadius: 1
            }}
          >
            <Typography variant='caption' color='text.secondary'>
              Allowed cleaning hours
            </Typography>

            <Stack
              direction='row'
              useFlexGap
              spacing={1}
              sx={{
                mt: 0.5,
                flexWrap:'wrap'
              }}
            >
              {selectedSite.allowedIntervals.map(interval => (
                <Chip
                  key={`${interval.start}-${interval.end}`}
                  label={`${minutesToTime(interval.start)} - ${minutesToTime(interval.end)}`}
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
                mt: 1
              }}
            >
              <Typography variant='caption' color='text.secondary'>
                Cleaning duration
              </Typography>

              <Typography variant='body2' sx={{ fontWeight:500 }}>
                {minutesToHours(selectedSite.duration)}
              </Typography>
            </Box>
          </Box>
        )}

        <InputLabel id='employee-id-label' sx={{ marginTop: 1 }}>
          Employee*
        </InputLabel>

        <Select
          labelId='employee-id-label'
          id='employee-id'
          fullWidth
          size='small'
          value={employeeId}
          onChange={event =>
            setEmployeeId(Number(event.target.value))
          }
        >
          {employees.map(employee => (
            <MenuItem key={employee.id} value={employee.id}>
              {employee.name}
            </MenuItem>
          ))}
        </Select>
        {selectedEmployee !== undefined && (
          <Box
            sx={{
              mt: 1,
              p: 1.5,
              bgcolor: 'action.hover',
              borderRadius: 1
            }}
          >
            <Typography variant='caption' color='text.secondary'>
              Employee availability
            </Typography>

            <Stack
              direction='row'
              useFlexGap
              spacing={1}
              sx={{
                mt: 0.5,
                flexWrap: 'wrap'
              }}
            >
              {selectedEmployee.availability === undefined
                ? (
                  <Chip
                    label='Without time restrictions'
                    size='small'
                    variant='outlined'
                  />
                  )
                : selectedEmployee.availability.length === 0
                ? (
                  <Chip
                    label='Unavailable'
                    size='small'
                    color='error'
                    variant='outlined'
                  />
                  )
                : (
                  selectedEmployee.availability.map(interval => (
                  <Chip
                    key={`${interval.start}-${interval.end}`}
                    label={`${minutesToTime(interval.start)} - ${minutesToTime(interval.end)}`}
                    size='small'
                    variant='outlined'
                  />
                ))
              )}
            </Stack>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mt: 1
              }}
            >
              <Typography variant='caption' color='text.secondary'>
                Maximum daily working hours
              </Typography>

              <Typography variant='body2' sx={{fontWeight: 500}}>
                {minutesToHours(selectedEmployee.maxDailyMinutes)}
              </Typography>
            </Box>
          </Box>
        )}

        <InputLabel htmlFor='date' sx={{ marginTop: 1 }}>
          Date*
        </InputLabel>

        <TextField
          id='date'
          type='date'
          fullWidth
          size='small'
          required
          value={date}
          onChange={event => setDate(event.target.value)}
        />

        <Grid container spacing={2} sx={{ marginTop: 1 }}>
          <Grid size={6}>
            <InputLabel id='start-label'>
              Starts*
            </InputLabel>

            <Select
              fullWidth
              size='small'
              labelId='start-label'
              id='start'
              value={startTime}
              disabled={selectedSite === undefined}
              onChange={event =>
                setStartTime(Number(event.target.value))
              }
            >
              {timeOptions
                .filter(option =>
                  selectedSite !== undefined &&
                  option + selectedSite.duration <= 1440
                )
                .map(option => (
                  <MenuItem key={option} value={option}>
                    {minutesToTime(option)}
                  </MenuItem>
                ))}
            </Select>
          </Grid>

          <Grid size={6}>
            <InputLabel htmlFor='end'>
              Ends
            </InputLabel>

            <TextField
              id='end'
              fullWidth
              size='small'
              value={
                endTime !== undefined
                  ? minutesToTime(endTime)
                  : ''
              }
              slotProps={{
                input: {
                  readOnly: true
                }
              }}
            />
          </Grid>
        </Grid>

        {error && (
          <Alert severity='error' sx={{ marginTop: 2 }}>
            {error}
          </Alert>
        )}

        <Grid
          container
          sx={{
            marginTop: 2,
            justifyContent: 'space-between'
          }}
        >
          <Grid size='auto'>
            <Button
              type='submit'
              variant='contained'
              color='primary'
              sx={{ width: 110 }}
            >
              Add
            </Button>
          </Grid>

          <Grid size='auto'>
            <Button
              type='button'
              variant='contained'
              color='secondary'
              sx={{ width: 110 }}
              onClick={onCancel}
            >
              Cancel
            </Button>
          </Grid>
        </Grid>
      </form>
    </Box>
  )
}

export default ShiftForm