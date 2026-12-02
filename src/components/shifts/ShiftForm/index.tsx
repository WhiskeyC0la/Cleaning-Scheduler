import { Dialog, DialogTitle, Divider, DialogContent } from '@mui/material'
import ShiftForm from './ShiftForm'
import type { NewCleaningShift, Employee, CleaningSite } from '../../../types'

type ModalProps = {
  modalOpen: boolean,
  onClose: () => void,
  onSubmit: (shift: NewCleaningShift) => void,
  employees: Employee[],
  cleaningSites: CleaningSite[]
}

const ShiftModal = ({ modalOpen, onClose, onSubmit, employees, cleaningSites }: ModalProps) => (
  <Dialog fullWidth={true} open={modalOpen} onClose={onClose}>
    <DialogTitle>New Employee</DialogTitle>
    <Divider />
    <DialogContent>
      <ShiftForm onCancel={onClose} onSubmit={onSubmit} employees={employees} cleaningSites={cleaningSites}/>
    </DialogContent>
  </Dialog>
)

export default ShiftModal