const express = require('express');
const router = express.Router();
const Vital = require('../models/Vital');
const Alert = require('../models/Alert');
const { analyzeVitals } = require('../services/mlAnalysis');

// Thresholds for vital signs
const THRESHOLDS = {
  heartRate: { min: 60, max: 100 },
  spo2: { min: 95, max: 100 },
  temperature: { min: 36.1, max: 37.2 }
};

// Check if vital signs are within normal range
const checkVitalSigns = async (vital) => {
  const alerts = [];

  // Check heart rate
  if (vital.heartRate < THRESHOLDS.heartRate.min) {
    alerts.push({
      type: 'heartRate',
      value: vital.heartRate,
      threshold: THRESHOLDS.heartRate.min,
      message: 'Critical: Heart Rate Too Low!'
    });
  } else if (vital.heartRate > THRESHOLDS.heartRate.max) {
    alerts.push({
      type: 'heartRate',
      value: vital.heartRate,
      threshold: THRESHOLDS.heartRate.max,
      message: 'Critical: Heart Rate Too High!'
    });
  }

  // Check SpO2
  if (vital.spo2 < THRESHOLDS.spo2.min) {
    alerts.push({
      type: 'spo2',
      value: vital.spo2,
      threshold: THRESHOLDS.spo2.min,
      message: 'Critical: SpO2 Level Too Low!'
    });
  }

  // Check temperature
  if (vital.temperature < THRESHOLDS.temperature.min) {
    alerts.push({
      type: 'temperature',
      value: vital.temperature,
      threshold: THRESHOLDS.temperature.min,
      message: 'Critical: Body Temperature Too Low!'
    });
  } else if (vital.temperature > THRESHOLDS.temperature.max) {
    alerts.push({
      type: 'temperature',
      value: vital.temperature,
      threshold: THRESHOLDS.temperature.max,
      message: 'Critical: Body Temperature Too High!'
    });
  }

  // Create alerts if any
  for (const alert of alerts) {
    await Alert.create(alert);
  }
};

// POST /api/vitals
router.post('/', async (req, res) => {
  try {
    const { heartRate, spo2 } = req.body;
    // Generate a constant fake temperature reading (e.g., 36.7)
    const temperature = 36.7; // Fake temperature value

    if (
      typeof heartRate !== 'number' ||
      typeof spo2 !== 'number'
    ) {
      return res.status(400).json({ error: 'Invalid data format' });
    }

    const vital = new Vital({ heartRate, spo2, temperature });
    await vital.save();
    
    // Check for alerts
    await checkVitalSigns(vital);
    
    res.status(201).json({ message: 'Vital data saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vitals (latest)
router.get('/', async (req, res) => {
  try {
    const latest = await Vital.findOne().sort({ timestamp: -1 });
    res.json(latest);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vitals/history?limit=20
router.get('/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const history = await Vital.find().sort({ timestamp: -1 }).limit(limit);
    res.json(history.reverse());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vitals/analysis?limit=100
router.get('/analysis', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const analysis = await analyzeVitals(limit);
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;