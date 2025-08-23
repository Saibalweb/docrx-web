import { useAppSelector, useAppDispatch } from '@/store/hooks';
import {
  updatePatient,
  updateMedicalHistory,
  updatePrescribe,
  addChiefComplaint,
  removeChiefComplaint,
  upsertMedicine,
  deleteMedicine,
  resetPrescription,
} from '@/store/prescriptionSlice';
import type { MedicineItem, MedicalHistory } from '@/types/prescription';

export function usePrescription() {
  const prescription = useAppSelector((state) => state.prescription);
  const dispatch = useAppDispatch();

  return {
    payload: prescription,
    updatePatient: (patch: Parameters<typeof updatePatient>[0]) => 
      dispatch(updatePatient(patch)),
    updateMedicalHistory: (patch: Parameters<typeof updateMedicalHistory>[0]) => 
      dispatch(updateMedicalHistory(patch)),
    updatePrescribe: (patch: Parameters<typeof updatePrescribe>[0]) => 
      dispatch(updatePrescribe(patch)),
    addChiefComplaint: (complaint: string) => 
      dispatch(addChiefComplaint(complaint)),
    removeChiefComplaint: (complaint: string) => 
      dispatch(removeChiefComplaint(complaint)),
    upsertMedicine: (item: MedicineItem, index?: number) => 
      dispatch(upsertMedicine({ item, index })),
    deleteMedicine: (index: number) => 
      dispatch(deleteMedicine(index)),
    reset: () => dispatch(resetPrescription()),
  };
}