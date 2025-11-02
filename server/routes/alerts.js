const express = require('express');
const router = express.Router();

// Mock database
let alerts = [];

// SMS service (mock - replace with actual Twilio or local gateway)
const sendSMS = async (phoneNumber, message) => {
  console.log(`SMS to ${phoneNumber}: ${message}`);
  // In production, integrate with Twilio or local SMS gateway
  return { success: true, messageId: Date.now().toString() };
};

// Generate alerts based on attendance
router.post('/check-attendance', async (req, res) => {
  const { studentId, absenceCount, studentName, parentPhone } = req.body;
  
  const threshold = parseInt(process.env.ABSENCE_ALERT_THRESHOLD) || 3;
  
  if (absenceCount >= threshold) {
    const alert = {
      id: Date.now().toString(),
      type: 'attendance',
      severity: absenceCount >= 5 ? 'high' : 'medium',
      studentId,
      studentName,
      message: `${studentName} has been absent for ${absenceCount} days`,
      createdAt: new Date(),
      resolved: false
    };
    
    alerts.push(alert);
    
    // Send SMS to parent
    if (parentPhone) {
      const smsMessage = `Alert: Your child ${studentName} has been absent for ${absenceCount} days. Please contact the school.`;
      await sendSMS(parentPhone, smsMessage);
    }
    
    res.json({ alert, smsSent: !!parentPhone });
  } else {
    res.json({ message: 'No alert needed', absenceCount });
  }
});

// Generate learning progress alerts
router.post('/check-learning', async (req, res) => {
  const { studentId, averageScore, studentName, parentPhone } = req.body;
  
  const threshold = parseInt(process.env.LOW_PERFORMANCE_THRESHOLD) || 40;
  
  if (averageScore < threshold) {
    const alert = {
      id: Date.now().toString(),
      type: 'learning',
      severity: averageScore < 30 ? 'high' : 'medium',
      studentId,
      studentName,
      message: `${studentName}'s average score is ${averageScore}% - needs attention`,
      createdAt: new Date(),
      resolved: false
    };
    
    alerts.push(alert);
    
    // Send SMS to parent
    if (parentPhone) {
      const smsMessage = `Alert: ${studentName}'s academic performance needs attention. Average score: ${averageScore}%. Please meet with the teacher.`;
      await sendSMS(parentPhone, smsMessage);
    }
    
    res.json({ alert, smsSent: !!parentPhone });
  } else {
    res.json({ message: 'No alert needed', averageScore });
  }
});

// Get all alerts
router.get('/', (req, res) => {
  const { schoolId, resolved, severity } = req.query;
  let filtered = alerts;
  
  if (schoolId) {
    filtered = filtered.filter(a => a.schoolId === schoolId);
  }
  if (resolved !== undefined) {
    filtered = filtered.filter(a => a.resolved === (resolved === 'true'));
  }
  if (severity) {
    filtered = filtered.filter(a => a.severity === severity);
  }
  
  res.json(filtered);
});

// Resolve alert
router.put('/:id/resolve', (req, res) => {
  const index = alerts.findIndex(a => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Alert not found' });
  }
  
  alerts[index].resolved = true;
  alerts[index].resolvedAt = new Date();
  alerts[index].resolvedBy = req.body.resolvedBy;
  
  res.json(alerts[index]);
});

// Send custom SMS
router.post('/send-sms', async (req, res) => {
  const { phoneNumber, message } = req.body;
  
  try {
    const result = await sendSMS(phoneNumber, message);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
