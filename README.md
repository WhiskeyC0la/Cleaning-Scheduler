# Cleaning Scheduler

A small web application for planning cleaning shifts, managing employee availability and finding replacements when employees are absent.

**Live demo:** [Cleaning Scheduler](https://cleaning-scheduler-s6no.onrender.com)

## Project idea

Cleaning companies need to organize daily work at different cleaning sites. Each site has its own cleaning duration and allowed cleaning hours. Employees also have different working hours and daily working time limits.

One of the problems is unexpected employee absence. When an employee cannot come to work, a supervisor needs to find another available employee or change the cleaning time.

Checking all these conditions manually can take time, especially when several employees or cleaning sites are involved.

The main purpose of this application is to make this process easier and help the supervisor find possible solutions.

## Main features

### Cleaning schedule

- Weekly calendar with planned cleaning shifts.
- Navigation between weeks.
- Adding and deleting cleaning shifts.
- Automatic validation when creating a new shift.
- Visual indication of shifts that require a replacement.

### Employee management

- Adding new employees.
- Setting employee availability.
- Setting maximum daily working hours.
- Supporting employees with unrestricted availability or several available time intervals.

### Absence management

- Reporting full-day or partial-day absences.
- Automatically identifying cleaning shifts affected by an absence.
- Keeping the original assignment until a replacement is selected.

### Finding replacements

The application searches for possible replacements in two steps:

1. First, it searches for another employee who can perform the cleaning at the original time.
2. If no direct replacement is available, it searches for alternative cleaning times on the same day.

When searching for alternatives, the application also checks if the original employee can perform the cleaning at another time.

Alternative assignments are sorted by the time difference from the original shift. This helps the supervisor find a solution with the smallest possible change to the schedule.

The supervisor can review the available options and confirm a replacement. If no suitable option is found, the application informs the supervisor about it.

### Statistics

The application provides two statistical tables for the selected week:

**Employee workload**

- Scheduled working hours for each employee per day.
- Total scheduled working hours per week.

**Cleaning site statistics**

- Number of planned cleaning shifts per day and per week.
- Total cleaning duration per day and per week.

Statistics are automatically recalculated when shifts are added, deleted or reassigned.

The statistics show scheduled working hours, not actual completed working hours.

## Validation rules

Before creating a shift or confirming a replacement, the application checks:

- Employee and cleaning site existence.
- Correct cleaning duration and time interval.
- Allowed cleaning hours at the site.
- Employee availability.
- Employee absences.
- Maximum daily working hours.
- Overlapping employee shifts.
- Duplicate cleaning shifts.

The same validation logic is used when creating shifts, searching for replacements and confirming replacements. This helps keep the business rules consistent and avoids repeating the same logic in different parts of the application.

## Technical decisions

### Application structure

The business logic is separated from the user interface. React components are mainly responsible for displaying information and handling user actions.

Services contain the main application logic, including validation, replacement search and statistics calculations.

Utility functions are used for common operations with dates and time intervals.

This structure makes the code easier to maintain and allows the business logic to be tested separately from the user interface.

### Time representation

Internally, time is represented as the number of minutes from the beginning of the day.

For example:

- 08:00 = 480 minutes
- 12:00 = 720 minutes
- 24:00 = 1440 minutes

This makes it easier to calculate cleaning duration, compare time intervals, check overlapping shifts and calculate working hours.

Time values are converted into a readable format when displayed in the user interface.

### Statistics calculation

Employee statistics, cleaning site statistics and cleaning shifts grouped by date are calculated in a single pass through the array of shifts.

Statistics are not stored separately. They are calculated from the current schedule.

This avoids the need to manually update statistical data every time the schedule changes.

### Data storage

The application uses browser localStorage to save employees, cleaning shifts and absences.

This allows users to refresh the page or close the browser without losing their changes.

The application also includes a Reset demo button that restores the original demonstration data.

## Project scope and limitations

The application is a demonstration of a possible solution, not a complete cleaning management system.

Some parts were intentionally simplified to keep the project focused on the main business problem.

- There is no backend or database. Local storage is sufficient for demonstrating the main functionality.
- Cleaning sites are predefined and cannot be edited through the user interface.
- Employees can be added, but editing and deleting employees are not implemented.
- Registered absences cannot currently be edited or cancelled.
- Cleaning shifts must start and end on the same calendar day. Overnight shifts are not supported.
- Alternative cleaning times are searched in 30-minute steps.
- Travel time and distance between cleaning sites are not taken into account.
- The application does not automatically reorganize the entire schedule. It searches for solutions for individual affected shifts.
- Final decisions are made by the supervisor, not automatically by the application.

These limitations could be addressed in a larger version of the application.

## Technologies

- React
- TypeScript
- Material UI (MUI)
- Vite
- Vitest
- ESLint

## Project structure

- `src/components/` — user interface components, pages, forms and dialogs.
- `src/services/` — business logic, validation, replacement search and statistics.
- `src/utils/` — date and time utility functions.
- `src/types/` — TypeScript types and interfaces.
- `src/data/` — initial demonstration data.
- `src/hooks/` — reusable React hooks.
- `src/tests/fixtures/` — test data.
- `src/theme.ts` — Material UI theme and common styles.

## Running the application locally

Node.js and npm are required.

Install dependencies:

    npm ci

Start the development server:

    npm run dev

Create a production build:

    npm run build

Preview the production build:

    npm run preview

## Testing

The project includes 59 automated tests written with Vitest.

The tests cover:

- Time and date utility functions.
- Cleaning shift validation.
- Employee availability and working time limits.
- Absence registration.
- Identification of affected shifts.
- Direct and alternative replacement search.
- Applying replacements and deleting shifts.
- Employee and cleaning site statistics.
- Statistics updates after schedule changes.

Run all tests:

    npm run test

Run tests in watch mode:

    npm run test:watch

Check the code with ESLint:

    npm run lint

## Demo scenarios

The application includes four employees, seven cleaning sites, fourteen cleaning shifts and three registered absences.

The initial cleaning schedule is available for 4 and 5 January 2027.

Three different situations are included in the demonstration data:

| Date | Cleaning site | Situation |
| --- | --- | --- |
| 04.01.2027 | Site D | A replacement is available at the original time. |
| 05.01.2027 | Site A | A replacement requires changing the cleaning time. |
| 05.01.2027 | Site D | No suitable replacement is available. |

These scenarios demonstrate how the application works under different scheduling conditions.

Users can also create their own shifts, add employees, report absences and observe how the schedule and statistics change.

The Reset demo button can be used to restore the initial situation.

## Possible future improvements

- Backend API and database.
- User authentication and access control.
- Full employee and cleaning site management.
- Recurring cleaning schedules.
- Support for overnight shifts.
- Travel time between cleaning sites.
- More advanced schedule optimization.
- Tracking completed cleaning shifts and actual working hours.
- User interface and integration tests.

## Conclusion

The main goal of this project is to demonstrate how software can help solve everyday scheduling problems in a cleaning company.

The application helps reduce manual work, identify scheduling conflicts, find possible replacements and provide a better overview of employee workload and planned cleaning activities.
