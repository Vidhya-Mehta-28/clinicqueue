const Appointment = {
    Id: { type: 'number', required: true },
    appointmentDate: { type: 'string', required: true },
    timeSlot: { type: 'string', required: true },
    patientId: { type: 'string', required: true },
    status:{type:'string'},
    clinicId:{type:'number', required: true},
    createdAt: { type: 'string', required: true },
    queueEntry: { type: 'number', required: false, ref: 'QueueEntry' }
};