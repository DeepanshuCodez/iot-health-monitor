const mongoose = require('mongoose');

const vitalSchema = new mongoose.Schema({
  heartRate: { type: Number, required: true },
  spo2: { type: Number, required: true },
  temperature: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Vital', vitalSchema);