const QueueEntry = {
  Id: { type: 'number', required: true },
  tokenNumber: { type: 'number', required: true },
  status: { type: 'string', required: true, enum: ['waiting', 'in-progress', 'skipped', 'done'] },
  queueDate:{ type: 'string', required: true },
  appointmentID : { type: 'number', required: true },
  appointment:{type:'number', required: true},
};