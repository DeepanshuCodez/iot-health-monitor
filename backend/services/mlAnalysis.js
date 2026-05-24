const Vital = require('../models/Vital');

/**
 * ML Analysis Service
 * Analyzes past vital records and generates health insights and predictions
 */

// Calculate statistical metrics
function calculateStats(data, field) {
  if (!data || data.length === 0) return null;
  
  const values = data.map(d => d[field]).filter(v => v != null);
  if (values.length === 0) return null;

  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  const sorted = [...values].sort((a, b) => a - b);
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];
  
  const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  
  const min = Math.min(...values);
  const max = Math.max(...values);
  
  return { mean, median, stdDev, min, max, count: values.length };
}

// Detect trends (increasing, decreasing, stable)
function detectTrend(data, field) {
  if (!data || data.length < 3) return 'insufficient_data';
  
  const values = data.map(d => d[field]).filter(v => v != null);
  if (values.length < 3) return 'insufficient_data';
  
  // Simple linear regression to detect trend
  const n = values.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = values.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * values[i], 0);
  const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  
  if (slope > 0.1) return 'increasing';
  if (slope < -0.1) return 'decreasing';
  return 'stable';
}

// Generate comprehensive recommendations based on analysis
function generateRecommendations(heartRateStats, spo2Stats, tempStats, trends, riskLevel, healthScore) {
  const recommendations = [];
  
  // Heart Rate Recommendations
  if (heartRateStats) {
    if (heartRateStats.mean > 100) {
      if (heartRateStats.mean > 120) {
        recommendations.push({
          priority: 'high',
          category: 'heartRate',
          title: 'High Heart Rate - Immediate Attention',
          message: `Your average heart rate is ${heartRateStats.mean.toFixed(1)} bpm, which is significantly elevated. This may indicate stress, dehydration, or cardiovascular issues.`,
          actions: [
            'Rest and avoid strenuous activities',
            'Stay hydrated and avoid caffeine',
            'Practice deep breathing exercises',
            'Consult a healthcare provider if it persists or if you experience chest pain, dizziness, or shortness of breath'
          ]
        });
      } else {
        recommendations.push({
          priority: 'moderate',
          category: 'heartRate',
          title: 'Elevated Heart Rate',
          message: `Your average heart rate is ${heartRateStats.mean.toFixed(1)} bpm, slightly above normal.`,
          actions: [
            'Reduce stress through meditation or relaxation techniques',
            'Limit caffeine and alcohol intake',
            'Ensure adequate sleep (7-9 hours per night)',
            'Monitor your heart rate during different activities',
            'Consider consulting a healthcare provider if this pattern continues'
          ]
        });
      }
    } else if (heartRateStats.mean < 60) {
      if (heartRateStats.mean < 50) {
        recommendations.push({
          priority: 'high',
          category: 'heartRate',
          title: 'Low Heart Rate - Medical Evaluation Recommended',
          message: `Your average heart rate is ${heartRateStats.mean.toFixed(1)} bpm, which is below normal. This could indicate excellent fitness or an underlying condition.`,
          actions: [
            'Monitor for symptoms like dizziness, fatigue, or fainting',
            'If you\'re an athlete, this may be normal',
            'Consult a healthcare provider for evaluation, especially if you experience symptoms',
            'Avoid medications that slow heart rate without medical supervision'
          ]
        });
      } else {
        recommendations.push({
          priority: 'low',
          category: 'heartRate',
          title: 'Low Heart Rate',
          message: `Your average heart rate is ${heartRateStats.mean.toFixed(1)} bpm, which may indicate good cardiovascular fitness.`,
          actions: [
            'If you\'re physically active, this is likely normal',
            'Monitor for any symptoms of fatigue or dizziness',
            'Continue regular exercise and healthy lifestyle habits'
          ]
        });
      }
    }
    
    // Heart Rate Variability
    if (heartRateStats.stdDev > 15) {
      recommendations.push({
        priority: 'moderate',
        category: 'heartRate',
        title: 'Irregular Heart Rate Pattern',
        message: 'Your heart rate shows high variability, which may indicate irregular patterns or stress.',
        actions: [
          'Keep a log of activities when heart rate spikes occur',
          'Practice stress management techniques',
          'Ensure consistent sleep schedule',
          'Consider consulting a cardiologist if irregular patterns persist'
        ]
      });
    }
    
    // Heart Rate Trends
    if (trends.heartRate === 'increasing' && heartRateStats.mean > 90) {
      recommendations.push({
        priority: 'moderate',
        category: 'trend',
        title: 'Increasing Heart Rate Trend',
        message: 'Your heart rate is showing an upward trend, which may indicate increasing stress or health concerns.',
        actions: [
          'Identify and address sources of stress',
          'Increase physical activity gradually if sedentary',
          'Review medications that might affect heart rate',
          'Schedule a check-up with your healthcare provider'
        ]
      });
    }
  }
  
  // SpO2 Recommendations
  if (spo2Stats) {
    if (spo2Stats.mean < 90) {
      recommendations.push({
        priority: 'high',
        category: 'spo2',
        title: 'Critical: Low Oxygen Saturation',
        message: `Your average SpO2 is ${spo2Stats.mean.toFixed(1)}%, which is critically low. This requires immediate medical attention.`,
        actions: [
          'Seek immediate medical attention or call emergency services',
          'Avoid strenuous activities',
          'Sit upright to improve breathing',
          'If you have a respiratory condition, use prescribed medications',
          'Monitor SpO2 levels closely'
        ]
      });
    } else if (spo2Stats.mean < 95) {
      recommendations.push({
        priority: 'moderate',
        category: 'spo2',
        title: 'Low Oxygen Saturation',
        message: `Your average SpO2 is ${spo2Stats.mean.toFixed(1)}%, which is below the normal range (95-100%).`,
        actions: [
          'Practice deep breathing exercises regularly',
          'Avoid smoking and exposure to pollutants',
          'Ensure good indoor air quality',
          'Consider consulting a pulmonologist if consistently below 95%',
          'Monitor for symptoms like shortness of breath or fatigue',
          'If you have respiratory conditions, ensure medications are taken as prescribed'
        ]
      });
    }
    
    // SpO2 Trends
    if (trends.spo2 === 'decreasing' && spo2Stats.mean < 96) {
      recommendations.push({
        priority: 'high',
        category: 'trend',
        title: 'Decreasing Oxygen Saturation - Urgent',
        message: 'Your SpO2 levels are showing a decreasing trend, which is a serious concern.',
        actions: [
          'Consult a healthcare provider immediately',
          'Avoid activities that worsen breathing',
          'Monitor for signs of respiratory distress',
          'Review any recent changes in environment or medications',
          'Consider emergency medical evaluation if symptoms worsen'
        ]
      });
    }
  }
  
  // Temperature Recommendations
  if (tempStats) {
    if (tempStats.mean > 38) {
      recommendations.push({
        priority: 'high',
        category: 'temperature',
        title: 'High Fever - Medical Attention Needed',
        message: `Your average temperature is ${tempStats.mean.toFixed(1)}°C, indicating a significant fever.`,
        actions: [
          'Rest and stay hydrated',
          'Take fever-reducing medication as directed by a healthcare provider',
          'Use cool compresses to help reduce temperature',
          'Monitor for other symptoms (cough, body aches, etc.)',
          'Consult a healthcare provider, especially if fever persists for more than 3 days',
          'Seek immediate care if you experience severe symptoms or difficulty breathing'
        ]
      });
    } else if (tempStats.mean > 37.2) {
      recommendations.push({
        priority: 'moderate',
        category: 'temperature',
        title: 'Elevated Temperature',
        message: `Your average temperature is ${tempStats.mean.toFixed(1)}°C, slightly above normal.`,
        actions: [
          'Monitor for other symptoms of illness',
          'Stay well-hydrated',
          'Get adequate rest',
          'Avoid overexertion',
          'If symptoms develop or temperature rises, consult a healthcare provider'
        ]
      });
    } else if (tempStats.mean < 35) {
      recommendations.push({
        priority: 'high',
        category: 'temperature',
        title: 'Low Body Temperature - Hypothermia Risk',
        message: `Your average temperature is ${tempStats.mean.toFixed(1)}°C, which is dangerously low.`,
        actions: [
          'Seek immediate medical attention',
          'Move to a warm environment',
          'Remove wet clothing and wrap in warm blankets',
          'Drink warm (not hot) fluids',
          'Avoid alcohol and caffeine',
          'Monitor for confusion, drowsiness, or shivering'
        ]
      });
    } else if (tempStats.mean < 36.1) {
      recommendations.push({
        priority: 'moderate',
        category: 'temperature',
        title: 'Low Body Temperature',
        message: `Your average temperature is ${tempStats.mean.toFixed(1)}°C, below normal range.`,
        actions: [
          'Ensure you\'re in a warm environment',
          'Wear appropriate clothing for the weather',
          'Monitor for symptoms of hypothermia',
          'If persistent, consult a healthcare provider'
        ]
      });
    }
    
    // Temperature Trends
    if (trends.temperature === 'increasing' && tempStats.mean > 37) {
      recommendations.push({
        priority: 'moderate',
        category: 'trend',
        title: 'Rising Temperature Trend',
        message: 'Your temperature is showing an increasing trend, which may indicate a developing fever.',
        actions: [
          'Monitor temperature regularly',
          'Rest and stay hydrated',
          'Watch for other symptoms',
          'Consider consulting a healthcare provider if the trend continues'
        ]
      });
    }
  }
  
  // General Health Recommendations based on overall status
  if (healthScore >= 80 && riskLevel === 'low' && recommendations.length === 0) {
    recommendations.push({
      priority: 'low',
      category: 'general',
      title: 'Excellent Health Status',
      message: 'Your vital signs are within normal ranges. Keep up the good work!',
      actions: [
        'Continue maintaining a healthy lifestyle',
        'Stay physically active (150 minutes of moderate exercise per week)',
        'Eat a balanced diet rich in fruits and vegetables',
        'Get 7-9 hours of quality sleep each night',
        'Stay hydrated (8-10 glasses of water daily)',
        'Manage stress through relaxation techniques',
        'Schedule regular health check-ups'
      ]
    });
  } else if (healthScore >= 60 && healthScore < 80) {
    recommendations.push({
      priority: 'low',
      category: 'general',
      title: 'Maintain Good Health Habits',
      message: 'Your overall health is good, but there\'s room for improvement.',
      actions: [
        'Focus on maintaining consistent healthy habits',
        'Monitor your vital signs regularly',
        'Stay active and maintain a healthy weight',
        'Prioritize sleep and stress management',
        'Stay hydrated and eat nutritious meals'
      ]
    });
  } else if (healthScore < 60) {
    recommendations.push({
      priority: 'moderate',
      category: 'general',
      title: 'Focus on Health Improvement',
      message: 'Your health metrics indicate areas that need attention.',
      actions: [
        'Consult with a healthcare provider for a comprehensive health assessment',
        'Follow the specific recommendations above for concerning vital signs',
        'Make lifestyle changes gradually and sustainably',
        'Set realistic health goals and track your progress',
        'Consider working with a healthcare professional to develop a health improvement plan'
      ]
    });
  }
  
  // Lifestyle Recommendations based on patterns
  if (heartRateStats && heartRateStats.stdDev > 12 && spo2Stats && spo2Stats.mean >= 95) {
    recommendations.push({
      priority: 'low',
      category: 'lifestyle',
      title: 'Stress Management',
      message: 'Your heart rate variability suggests you may benefit from stress reduction techniques.',
      actions: [
        'Practice mindfulness or meditation for 10-15 minutes daily',
        'Engage in regular physical activity',
        'Ensure adequate sleep (7-9 hours)',
        'Consider yoga or tai chi for stress relief',
        'Take regular breaks during work or study'
      ]
    });
  }
  
  // Ensure we always return at least one recommendation with actions
  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'low',
      category: 'general',
      title: 'General Health Maintenance',
      message: 'Your vital signs are being monitored. Continue maintaining good health habits.',
      actions: [
        'Monitor your vital signs regularly',
        'Maintain a balanced diet with plenty of fruits and vegetables',
        'Engage in regular physical activity (at least 150 minutes per week)',
        'Get 7-9 hours of quality sleep each night',
        'Stay hydrated by drinking 8-10 glasses of water daily',
        'Manage stress through relaxation techniques or hobbies',
        'Schedule regular health check-ups with your healthcare provider',
        'Avoid smoking and limit alcohol consumption'
      ]
    });
  }
  
  return recommendations;
}

// Analyze health risk based on vitals
function analyzeHealthRisk(heartRateStats, spo2Stats, tempStats, trends) {
  let riskLevel = 'low';
  const concerns = [];
  
  // Heart Rate Analysis
  if (heartRateStats) {
    if (heartRateStats.mean > 100 || heartRateStats.mean < 60) {
      riskLevel = riskLevel === 'low' ? 'moderate' : riskLevel;
      concerns.push({
        type: 'heartRate',
        severity: heartRateStats.mean > 120 || heartRateStats.mean < 50 ? 'high' : 'moderate',
        message: `Heart rate average is ${heartRateStats.mean.toFixed(1)} bpm, which is ${heartRateStats.mean > 100 ? 'above' : 'below'} normal range (60-100 bpm)`
      });
    }
    
    if (heartRateStats.stdDev > 15) {
      concerns.push({
        type: 'heartRate',
        severity: 'moderate',
        message: 'High variability in heart rate detected. This may indicate irregular patterns.'
      });
    }
  }
  
  // SpO2 Analysis
  if (spo2Stats) {
    if (spo2Stats.mean < 95) {
      riskLevel = spo2Stats.mean < 90 ? 'high' : 'moderate';
      concerns.push({
        type: 'spo2',
        severity: spo2Stats.mean < 90 ? 'high' : 'moderate',
        message: `Average SpO2 is ${spo2Stats.mean.toFixed(1)}%, which is below normal (95-100%). This may indicate respiratory issues.`
      });
    }
  }
  
  // Temperature Analysis
  if (tempStats) {
    if (tempStats.mean > 37.2 || tempStats.mean < 36.1) {
      riskLevel = tempStats.mean > 38 || tempStats.mean < 35 ? 'high' : 'moderate';
      concerns.push({
        type: 'temperature',
        severity: tempStats.mean > 38 || tempStats.mean < 35 ? 'high' : 'moderate',
        message: `Average temperature is ${tempStats.mean.toFixed(1)}°C, which is ${tempStats.mean > 37.2 ? 'above' : 'below'} normal range (36.1-37.2°C)`
      });
    }
  }
  
  // Trend Analysis
  if (trends.heartRate === 'increasing' && heartRateStats && heartRateStats.mean > 90) {
    concerns.push({
      type: 'trend',
      severity: 'moderate',
      message: 'Heart rate shows an increasing trend, which may indicate stress or health concerns.'
    });
  }
  
  if (trends.spo2 === 'decreasing' && spo2Stats && spo2Stats.mean < 96) {
    riskLevel = riskLevel === 'low' ? 'moderate' : 'high';
    concerns.push({
      type: 'trend',
      severity: 'high',
      message: 'SpO2 shows a decreasing trend, which is concerning and requires immediate attention.'
    });
  }
  
  if (trends.temperature === 'increasing' && tempStats && tempStats.mean > 37) {
    concerns.push({
      type: 'trend',
      severity: 'moderate',
      message: 'Temperature shows an increasing trend, which may indicate developing fever.'
    });
  }
  
  return { riskLevel, concerns };
}

// Generate overall health score (0-100)
function calculateHealthScore(heartRateStats, spo2Stats, tempStats, riskLevel) {
  let score = 100;
  
  if (heartRateStats) {
    const hrDeviation = Math.abs(heartRateStats.mean - 80) / 80; // 80 is ideal
    score -= Math.min(hrDeviation * 30, 30);
  }
  
  if (spo2Stats) {
    const spo2Deviation = Math.max(0, 95 - spo2Stats.mean) / 5; // 95 is minimum normal
    score -= spo2Deviation * 40;
  }
  
  if (tempStats) {
    const tempDeviation = Math.max(
      Math.abs(tempStats.mean - 36.6) / 1.5, // 36.6 is ideal
      0
    );
    score -= Math.min(tempDeviation * 20, 20);
  }
  
  // Adjust based on risk level
  if (riskLevel === 'high') score -= 20;
  else if (riskLevel === 'moderate') score -= 10;
  
  return Math.max(0, Math.min(100, Math.round(score)));
}

// Main analysis function
async function analyzeVitals(limit = 100) {
  try {
    // Fetch historical vitals
    const vitals = await Vital.find()
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
    
    if (!vitals || vitals.length === 0) {
      return {
        error: 'No vital records found',
        message: 'Please collect some vital data before generating a report.'
      };
    }
    
    // Reverse to get chronological order
    const chronologicalVitals = vitals.reverse();
    
    // Calculate statistics for each vital sign
    const heartRateStats = calculateStats(chronologicalVitals, 'heartRate');
    const spo2Stats = calculateStats(chronologicalVitals, 'spo2');
    const tempStats = calculateStats(chronologicalVitals, 'temperature');
    
    // Detect trends
    const trends = {
      heartRate: detectTrend(chronologicalVitals, 'heartRate'),
      spo2: detectTrend(chronologicalVitals, 'spo2'),
      temperature: detectTrend(chronologicalVitals, 'temperature')
    };
    
    // Analyze health risk
    const riskAnalysis = analyzeHealthRisk(heartRateStats, spo2Stats, tempStats, trends);
    
    // Calculate overall health score
    const healthScore = calculateHealthScore(heartRateStats, spo2Stats, tempStats, riskAnalysis.riskLevel);
    
    // Generate comprehensive recommendations
    const recommendations = generateRecommendations(
      heartRateStats, 
      spo2Stats, 
      tempStats, 
      trends, 
      riskAnalysis.riskLevel, 
      healthScore
    );
    
    // Generate summary
    const summary = {
      totalRecords: chronologicalVitals.length,
      analysisPeriod: {
        start: chronologicalVitals[0].timestamp,
        end: chronologicalVitals[chronologicalVitals.length - 1].timestamp
      },
      healthScore,
      riskLevel: riskAnalysis.riskLevel,
      overallStatus: healthScore >= 80 ? 'excellent' : healthScore >= 60 ? 'good' : healthScore >= 40 ? 'fair' : 'poor'
    };
    
    return {
      summary,
      statistics: {
        heartRate: heartRateStats,
        spo2: spo2Stats,
        temperature: tempStats
      },
      trends,
      concerns: riskAnalysis.concerns,
      recommendations: recommendations,
      generatedAt: new Date()
    };
  } catch (error) {
    console.error('ML Analysis Error:', error);
    return {
      error: 'Analysis failed',
      message: error.message
    };
  }
}

module.exports = {
  analyzeVitals
};

