import type { CleaningSite, SiteStats } from '../../../types'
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

type SiteStatisticProps = {
  cleaningSites: CleaningSite[],
  weekDays: Date[],
  siteStats: SiteStats
}

const CleaningSiteStatistics = ({ cleaningSites, weekDays, siteStats }: SiteStatisticProps) => {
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
        Cleaning site statistics
      </Typography>

      <Typography
        variant='body2'
        sx={{
          color: 'text.secondary',
          mb: 2
        }}
      >
        Scheduled cleanings and durations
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
              <TableCell>Site</TableCell>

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

              <TableCell align='center'>Cleanings</TableCell>

              <TableCell align='center'>Total hours</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cleaningSites.map(site => {
              const stats = siteStats[site.id]
              return (
                <TableRow key={site.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {site.name}
                  </TableCell>

                  {weekDays.map(day => {
                    const date = formatDate(day)
                    const minutes = stats?.days[date]?.minutes ?? 0
                    const count = stats?.days[date]?.count ?? 0
                    return (
                      <TableCell key={date} align='center'>
                        {count === 0 ? '—' : (
                          <>
                            <Typography variant='body2'>
                              {minutesToHours(minutes)}
                            </Typography>

                            <Typography
                              variant='caption'
                              sx={{ color: 'text.secondary' }}
                            >
                              {count} {count === 1 ? 'shift' : 'shifts'}
                            </Typography>
                          </>
                        )}
                      </TableCell>
                    )
                  })}

                  <TableCell
                    align='center'
                    sx={{ fontWeight: 600 }}
                  >
                    {stats?.totalCount ?? 0}
                  </TableCell>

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

export default CleaningSiteStatistics
