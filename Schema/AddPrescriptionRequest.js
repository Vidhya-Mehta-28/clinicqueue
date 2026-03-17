const AddPrescriptionRequest = {
    medicineName: { type: 'string', required: true,ref: 'PrescriptionMedicine' },
    notes: { type: 'string', required: true },
};