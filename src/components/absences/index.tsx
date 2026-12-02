import {
  Dialog,
  DialogTitle,
  DialogContent,
  Divider
} from '@mui/material'

import type { Employee, NewAbsence } from '../../types'
import AbsenceForm from './AbsenceForm'

type ModalProps = {
  modalOpen: boolean
  onClose: () => void
  onSubmit: (absence: NewAbsence) => void
  employees: Employee[]
}

const AbsenceModal = ({
  modalOpen,
  onClose,
  onSubmit,
  employees
}: ModalProps) => {
  return (
    <Dialog
      fullWidth
      maxWidth='sm'
      open={modalOpen}
      onClose={onClose}
    >
      <DialogTitle>
        Report employee absence
      </DialogTitle>

      <Divider />

      <DialogContent>
        <AbsenceForm
          employees={employees}
          onCancel={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  )
}

export default AbsenceModal