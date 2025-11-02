const express = require('express');
const router = express.Router();

// Mock database
let attendanceRecords = [];

// Mark attendance
router.post('/', (req, res) => {
  const { studentId, date, status, classId, schoolId, markedBy } = req.body;
  
  // Check if attendance already marked
  const existing = attendanceRecords.find(
    r => r.studentId === studentId && r.date === date
  );
  
  if (existing) {
    return res.status(400).json({ error: 'Attendance already marked for this date' });
  }
  
  const record = {
    id: Date.now().toString(),
    studentId,
    date,
    status, // present, absent, late, excused
    classId,
    schoolId,
    markedBy,
    createdAt: new Date()
  };
  
  attendanceRecords.push(record);
  res.status(201).json(record);
});

// Bulk mark attendance
router.post('/bulk', (req, res) => {
  const { records } = req.body;
  const created = [];
  
  records.forEach(record => {
    const existing = attendanceRecords.find(
      r => r.studentId === record.studentId && r.date === record.date
    );
    
    if (!existing) {
      const newRecord = {
        id: Date.now().toString() + Math.random(),
        ...record,
        createdAt: new Date()
      };
      attendanceRecords.push(newRecord);
      created.push(newRecord);
    }
  });
  
  res.status(201).json({ created: created.length, records: created });
});

// Get attendance records
router.get('/', (req, res) => {
  const { studentId, classId, schoolId, startDate, endDate } = req.query;
  let filtered = attendanceRecords;
  
  if (studentId) {
    filtered = filtered.filter(r => r.studentId === studentId);
  }
  if (classId) {
    filtered = filtered.filter(r => r.classId === classId);
  }
  if (schoolId) {
    filtered = filtered.filter(r => r.schoolId === schoolId);
  }
  if (startDate && endDate) {
    filtered = filtered.filter(r => r.date >= startDate && r.date <= endDate);
  }
  
  res.json(filtered);
});

// Get attendance summary
router.get('/summary/:studentId', (req, res) => {
  const { studentId } = req.params;
  const { startDate, endDate } = req.query;
  
  let records = attendanceRecords.filter(r => r.studentId === studentId);
  
  if (startDate && endDate) {
    records = records.filter(r => r.date >= startDate && r.date <= endDate);
  }
  
  const summary = {
    total: records.length,
    present: records.filter(r => r.status === 'present').length,
    absent: records.filter(r => r.status === 'absent').length,
    late: records.filter(r => r.status === 'late').length,
    excused: records.filter(r => r.status === 'excused').length,
    attendanceRate: 0
  };
  
  if (summary.total > 0) {
    summary.attendanceRate = ((summary.present + summary.late) / summary.total * 100).toFixed(2);
  }
  
  res.json(summary);
});

module.exports = router;
