import React, { useState, useEffect } from 'react';
import { getStudents, addLearningRecord, getLearningRecords } from '../utils/db';

function LearningProgress({ user }) {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [learningRecords, setLearningRecords] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    milestone: '',
    score: '',
    notes: ''
  });

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      loadLearningRecords();
    }
  }, [selectedStudent]);

  const loadStudents = async () => {
    const data = await getStudents({ schoolId: user.schoolId });
    setStudents(data);
  };

  const loadLearningRecords = async () => {
    const records = await getLearningRecords({ studentId: selectedStudent });
    setLearningRecords(records);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const record = {
      id: Date.now().toString(),
      studentId: selectedStudent,
      ...formData,
      score: formData.score ? parseFloat(formData.score) : null,
      schoolId: user.schoolId,
      recordedBy: user.id,
      createdAt: new Date().toISOString()
    };

    await addLearningRecord(record);
    await loadLearningRecords();
    
    setFormData({
      subject: '',
      milestone: '',
      score: '',
      notes: ''
    });
    setIsAdding(false);
  };

  const subjects = ['Mathematics', 'Science', 'English', 'Hindi', 'Social Studies', 'Other'];

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        Learning Progress
      </h1>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
          Select Student
        </label>
        <select
          className="input"
          value={selectedStudent}
          onChange={(e) => setSelectedStudent(e.target.value)}
        >
          <option value="">-- Select a student --</option>
          {students.map(student => (
            <option key={student.id} value={student.id}>
              {student.name} ({student.rollNumber})
            </option>
          ))}
        </select>
      </div>

      {selectedStudent && (
        <>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem'
          }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Learning Records</h2>
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="btn btn-primary"
            >
              {isAdding ? 'Cancel' : '+ Add Record'}
            </button>
          </div>

          {isAdding && (
            <div className="card" style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                Add Learning Record
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-2">
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                      Subject *
                    </label>
                    <select
                      className="input"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                    >
                      <option value="">-- Select subject --</option>
                      {subjects.map(subject => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                      Score (%)
                    </label>
                    <input
                      type="number"
                      className="input"
                      value={formData.score}
                      onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                      min="0"
                      max="100"
                      placeholder="0-100"
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                      Milestone/Topic *
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={formData.milestone}
                      onChange={(e) => setFormData({ ...formData, milestone: e.target.value })}
                      placeholder="e.g., Completed Chapter 5 - Fractions"
                      required
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                      Notes
                    </label>
                    <textarea
                      className="input"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows="3"
                      placeholder="Additional observations or comments"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Add Record
                </button>
              </form>
            </div>
          )}

          <div className="card">
            {learningRecords.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {learningRecords.map(record => (
                  <div
                    key={record.id}
                    style={{
                      padding: '1rem',
                      backgroundColor: 'var(--gray-50)',
                      borderRadius: '0.375rem',
                      borderLeft: '4px solid var(--primary)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                      <div>
                        <span className="badge badge-success" style={{ marginRight: '0.5rem' }}>
                          {record.subject}
                        </span>
                        {record.score !== null && (
                          <span className={`badge ${record.score >= 60 ? 'badge-success' : 'badge-warning'}`}>
                            Score: {record.score}%
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>
                        {new Date(record.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>
                      {record.milestone}
                    </h4>
                    {record.notes && (
                      <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                        {record.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-600)' }}>
                No learning records found. Click "Add Record" to get started.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default LearningProgress;
