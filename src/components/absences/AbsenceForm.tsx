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
  Checkbox,
  FormControlLabel,
  Typography
} from '@mui/material'

import type { Employee, NewAbsence } from '../../types'
import { minutesToTime } from '../../utils/time'

const timeOptions: number[] = []

for (let minutes = 0; minutes <= 1440; minutes += 30) {
  timeOptions.push(minutes)
}

type FormProps = {
  employees: Employee[]
  onCancel: () => void
  onSubmit: (absence: NewAbsence) => void
}

const AbsenceForm = ({
  employees,
  onCancel,
  onSubmit
}: FormProps) => {
  const [employeeId, setEmployeeId] = useState<number | ''>('')
  const [date, setDate] = useState('')
  const [fullDay, setFullDay] = useState(true)
  const [startTime, setStartTime] = useState(480)
  const [endTime, setEndTime] = useState(960)
  const [error, setError] = useState('')

  const handleStartTimeChange = (newStart: number) => {
    setStartTime(newStart)

    if (newStart >= endTime) {
      setEndTime(newStart + 30)
    }
  }

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (typeof employeeId !== 'number') {
      setError('Employee is required')
      return
    }

    if (!date) {
      setError('Date is required')
      return
    }

    const newAbsence: NewAbsence = {
      employeeId,
      date,
      interval: fullDay
        ? { start: 0, end: 1440 }
        : { start: startTime, end: endTime }
    }

    try {
      onSubmit(newAbsence)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred'
      )
    }
  }

  return (
    <Box>
      <form onSubmit={handleSubmit}>
        <InputLabel id='absence-employee-label'>
          Employee*
        </InputLabel>

        <Select
          labelId='absence-employee-label'
          fullWidth
          size='small'
          value={employeeId}
          onChange={event =>
            setEmployeeId(Number(event.target.value))
          }
        >
          {employees.map(employee => (
            <MenuItem
              key={employee.id}
              value={employee.id}
            >
              {employee.name}
            </MenuItem>
          ))}
        </Select>

        <InputLabel
          htmlFor='absence-date'
          sx={{ mt: 2 }}
        >
          Date*
        </InputLabel>

        <TextField
          id='absence-date'
          type='date'
          fullWidth
          size='small'
          required
          value={date}
          onChange={event => setDate(event.target.value)}
        />

        <FormControlLabel
          sx={{ mt: 1 }}
          label='Full day absence'
          control={
            <Checkbox
              checked={fullDay}
              onChange={event =>
                setFullDay(event.target.checked)
              }
            />
          }
        />

        {fullDay ? (
          <Box
            sx={{
              p: 1.5,
              bgcolor: 'action.hover',
              borderRadius: 1,
              display: 'flex',
              justifyContent: 'space-between'
            }}
          >
            <Typography
              variant='body2'
              sx={{ color: 'text.secondary' }}
            >
              Absence interval
            </Typography>

            <Typography
              variant='body2'
              sx={{ fontWeight: 500 }}
            >
              00:00 – 24:00
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={6}>
              <InputLabel id='absence-start-label'>
                Starts*
              </InputLabel>

              <Select
                labelId='absence-start-label'
                fullWidth
                size='small'
                value={startTime}
                onChange={event =>
                  handleStartTimeChange(
                    Number(event.target.value)
                  )
                }
              >
                {timeOptions
                  .filter(option => option < 1440)
                  .map(option => (
                    <MenuItem key={option} value={option}>
                      {minutesToTime(option)}
                    </MenuItem>
                  ))}
              </Select>
            </Grid>

            <Grid size={6}>
              <InputLabel id='absence-end-label'>
                Ends*
              </InputLabel>

              <Select
                labelId='absence-end-label'
                fullWidth
                size='small'
                value={endTime}
                onChange={event =>
                  setEndTime(Number(event.target.value))
                }
              >
                {timeOptions
                  .filter(option => option > startTime)
                  .map(option => (
                    <MenuItem key={option} value={option}>
                      {minutesToTime(option)}
                    </MenuItem>
                  ))}
              </Select>
            </Grid>
          </Grid>
        )}

        {error && (
          <Alert severity='error' sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        <Grid
          container
          sx={{
            mt: 2,
            justifyContent: 'space-between'
          }}
        >
          <Button
            type='submit'
            variant='contained'
            color='error'
          >
            Report absence
          </Button>

          <Button
            type='button'
            variant='outlined'
            onClick={onCancel}
          >
            Cancel
          </Button>
        </Grid>
      </form>
    </Box>
  )
}

export default AbsenceForm