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
  RadioGroup,
  Radio,
  FormControlLabel,
  Alert
} from '@mui/material'

import type { NewEmployee, TimeInterval } from '../../../types'
import { minutesToTime, intervalsOverlap, timeToMinutes } from '../../../utils/time'

const timeOptions: number[] = []

for (let minutes = 0; minutes <= 1440; minutes += 30) {
  timeOptions.push(minutes)
}

type FormProps = {
  onCancel: () => void
  onSubmit: (employee: NewEmployee) => void
}

const EmployeeForm = ({ onCancel, onSubmit }: FormProps) => {
  const [newName, setNewName] = useState('')
  const [availabilityMode, setAvailabilityMode] = useState('unrestricted')
  const [startTime, setStartTime] = useState(480)
  const [endTime, setEndTime] = useState(960)
  const [availability, setAvailability] = useState<TimeInterval[]>([])
  const [maxDailyHours, setMaxDailyHours] = useState<number>(8)
  const [error, setError] = useState('')

  const onNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNewName(event.target.value)
  }

  const handleStartTimeChange = (newStart: number) => {
    setStartTime(newStart)
    if (endTime <= newStart) {
      setEndTime(newStart + 30)
    }
  }

  const handleAddInterval = () => {
    setError('')

    const newInterval: TimeInterval = {
      start: startTime,
      end: endTime
    }

    if (newInterval.start >= newInterval.end) {
      setError('Start time must be earlier than end time')
      return
    }

    const hasOverlap = availability.some(interval =>
      intervalsOverlap(interval, newInterval)
    )

    if (hasOverlap) {
      setError('Availability intervals must not overlap')
      return
    }

    setAvailability(previous => [...previous, newInterval])
  }

  const handleRemoveInterval = (start: number) => {
    setAvailability(previous =>
      previous.filter(interval => interval.start !== start)
    )
    setError('')
  }

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!newName.trim()) {
      setError('Employee name is required')
      return
    }

    if (!Number.isFinite(maxDailyHours)
      || maxDailyHours < 0.5
      || maxDailyHours > 12
      || !Number.isInteger(maxDailyHours * 2)
    ) {
      setError('Invalid maximum daily working hours')
      return
    }

    if (availabilityMode === 'restricted' && availability.length === 0) {
      setError('Add at least one availability interval')
      return
    }

    const newEmployee: NewEmployee = {
      name: newName.trim(),
      maxDailyMinutes: timeToMinutes(maxDailyHours),
      availability: availabilityMode === 'unrestricted'
        ? undefined
        : availability
    }

    onSubmit(newEmployee)
  }

  return (
    <Box>
      <form onSubmit={handleSubmit}>
        <InputLabel>* - required field</InputLabel>

        <InputLabel htmlFor='name-label' sx={{ marginTop: 1 }}>
          Name*
        </InputLabel>

        <TextField
          id='name-label'
          size='small'
          fullWidth
          required
          type='text'
          value={newName}
          onChange={onNameChange}
        />

        <InputLabel htmlFor='daily-hours' sx={{ marginTop: 1 }}>
          Maximum daily working hours*
        </InputLabel>

        <TextField
          id='daily-hours'
          type='number'
          size='small'
          fullWidth
          required
          value={maxDailyHours}
          onChange={event => setMaxDailyHours(Number(event.target.value))}
          slotProps={{
            htmlInput: {
              min: 0.5,
              max: 12,
              step: 0.5
            }
          }}
        />

        <InputLabel sx={{ marginTop: 2 }}>
          Employee availability:
        </InputLabel>

        <RadioGroup
          value={availabilityMode}
          onChange={event => {
            setAvailabilityMode(event.target.value)
            setError('')
          }}
        >
          <FormControlLabel
            value='unrestricted'
            control={<Radio />}
            label='Available without restrictions'
          />

          <FormControlLabel
            value='restricted'
            control={<Radio />}
            label='Set availability intervals'
          />
        </RadioGroup>

        {availabilityMode === 'restricted' && (
          <Box>
            <Grid container spacing={2} sx={{ marginTop: 1 }}>
              <Grid size={6}>
                <InputLabel id='start-label'>
                  Starts
                </InputLabel>

                <Select
                  fullWidth
                  size='small'
                  labelId='start-label'
                  id='start'
                  value={startTime}
                  onChange={event =>
                    handleStartTimeChange(Number(event.target.value))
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
                <InputLabel id='end-label'>
                  Ends
                </InputLabel>

                <Select
                  fullWidth
                  size='small'
                  labelId='end-label'
                  id='end'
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

            <Button
              sx={{ marginTop: 2 }}
              type='button'
              variant='contained'
              color='info'
              onClick={handleAddInterval}
            >
              Add interval
            </Button>

            {availability.map(interval => (
              <Box
                key={interval.start}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 1,
                  padding: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1
                }}
              >
                <span>
                  {minutesToTime(interval.start)}
                  {' - '}
                  {minutesToTime(interval.end)}
                </span>

                <Button
                  type='button'
                  color='error'
                  size='small'
                  onClick={() =>
                    handleRemoveInterval(interval.start)
                  }
                >
                  Remove
                </Button>
              </Box>
            ))}
          </Box>
        )}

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

export default EmployeeForm