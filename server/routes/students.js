const express = require('express');
const router = express.Router();

// Mock database
let students = [];

// Get all students for a school
router.get('/', (req, res) => {
  const { schoolId, classId } = req.query;
  let filtered = students;
  
  if (schoolId) {
    filtered = filtered.filter(s => s.schoolId === schoolId);
  }
  if (classId) {
    filtered = filtered.filter(s => s.classId === classId);
  }
  
  res.json(filtered);
});

// Get single student
router.get('/:id', (req, res) => {
  const student = students.find(s => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({ error: 'Student not found' });
  }
  res.json(student);
});

// Add new student
router.post('/', (req, res) => {
  const student = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  students.push(student);
  res.status(201).json(student);
});

// Update student
router.put('/:id', (req, res) => {
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Student not found' });
  }
  
  students[index] = {
    ...students[index],
    ...req.body,
    updatedAt: new Date()
  };
  
  res.json(students[index]);
});

// Delete student
router.delete('/:id', (req, res) => {
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Student not found' });
  }
  
  students.splice(index, 1);
  res.json({ message: 'Student deleted successfully' });
});

module.exports = router;
