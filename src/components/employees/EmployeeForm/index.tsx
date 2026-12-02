import { Dialog, DialogTitle, Divider, DialogContent } from '@mui/material'
import EmployeeForm from './EmployeeForm'
import type { NewEmployee } from '../../../types'

type ModalProps = {
  modalOpen: boolean,
  onClose: () => void,
  onSubmit: (employee: NewEmployee) => void
}

const EmployeeModal = ({ modalOpen, onClose, onSubmit }: ModalProps) => (
  <Dialog fullWidth={true} open={modalOpen} onClose={onClose}>
    <DialogTitle>New Employee</DialogTitle>
    <Divider />
    <DialogContent>
      <EmployeeForm onCancel={onClose} onSubmit={onSubmit}/>
    </DialogContent>
  </Dialog>
)

export default EmployeeModal