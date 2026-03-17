const QueueUpdateRequest = {
  status: { type: 'string', required: true, enum: ['skipped', 'in-progress', 'done'] },
};