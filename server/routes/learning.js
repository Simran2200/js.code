const express = require('express');
const router = express.Router();

// Mock database
let learningRecords = [];

// Add learning milestone
router.post('/', (req, res) => {
  const record = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date()
  };
  learningRecords.push(record);
  res.status(201).json(record);
});

// Get learning records
router.get('/', (req, res) => {
  const { studentId, subject, classId, schoolId } = req.query;
  let filtered = learningRecords;
  
  if (studentId) {
    filtered = filtered.filter(r => r.studentId === studentId);
  }
  if (subject) {
    filtered = filtered.filter(r => r.subject === subject);
  }
  if (classId) {
    filtered = filtered.filter(r => r.classId === classId);
  }
  if (schoolId) {
    filtered = filtered.filter(r => r.schoolId === schoolId);
  }
  
  res.json(filtered);
});

// Get learning progress summary
router.get('/progress/:studentId', (req, res) => {
  const { studentId } = req.params;
  const records = learningRecords.filter(r => r.studentId === studentId);
  
  const bySubject = {};
  records.forEach(record => {
    if (!bySubject[record.subject]) {
      bySubject[record.subject] = {
        subject: record.subject,
        milestones: [],
        averageScore: 0,
        totalAssessments: 0
      };
    }
    bySubject[record.subject].milestones.push(record);
    if (record.score !== undefined) {
      bySubject[record.subject].totalAssessments++;
    }
  });
  
  // Calculate averages
  Object.keys(bySubject).forEach(subject => {
    const scores = bySubject[subject].milestones
      .filter(m => m.score !== undefined)
      .map(m => m.score);
    
    if (scores.length > 0) {
      bySubject[subject].averageScore = 
        (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2);
    }
  });
  
  res.json({
    studentId,
    totalRecords: records.length,
    bySubject: Object.values(bySubject)
  });
});

// Update learning record
router.put('/:id', (req, res) => {
  const index = learningRecords.findIndex(r => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Record not found' });
  }
  
  learningRecords[index] = {
    ...learningRecords[index],
    ...req.body,
    updatedAt: new Date()
  };
  
  res.json(learningRecords[index]);
});

module.exports = router;
