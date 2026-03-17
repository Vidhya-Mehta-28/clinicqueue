const AddReportRequest = {
  diagnosis: { type: 'string', required: true },
  testRecommended: { type: 'string', required: true },
    remarks: { type: 'string', required: true },
};

module.exports = AddReportRequest;