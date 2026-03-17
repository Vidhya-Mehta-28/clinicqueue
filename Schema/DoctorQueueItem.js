const DoctorQueueItem = {
  Id: { type: 'number', required: true },
  status: { type: 'string', required: true },
  tokenNumber: { type: 'number', required: true },
  patientName: { type: 'string', required: true },
  patientId: { type: 'string', required: true },
  appointmentID : { type: 'number', required: true }
};