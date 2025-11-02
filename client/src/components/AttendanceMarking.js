import React, { useState, useEffect } from 'react';
import { getStudents, addAttendance, getAttendance } from '../utils/db';

function AttendanceMarking({ user }) {
  const [students, setStudents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    loadExistingAttendance();
  }, [selectedDate]);

  const loadStudents = async () => {
    const data = await getStudents({ schoolId: user.schoolId });
    setStudents(data);
    
    // Initialize attendance state
    const initialAttendance = {};
    data.forEach(student => {
      initialAttendance[student.id] = 'present';
    });
    setAttendance(initialAttendance);
  };

  const loadExistingAttendance = async () => {
    const records = await getAttendance({ date: selectedDate });
    const existingAttendance = {};
    records.forEach(record => {
      existingAttendance[record.studentId] = record.status;
    });
    setAttendance(prev => ({ ...prev, ...existingAttendance }));
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage('');

    try {
      for (const student of students) {
        const record = {
          id: `${student.id}_${selectedDate}_${Date.now()}`,
          studentId: student.id,
          date: selectedDate,
          status: attendance[student.id] || 'present',
          schoolId: user.schoolId,
          classId: student.classId,
          markedBy: user.id,
          createdAt: new Date().toISOString()
        };
        
        await addAttendance(record);
      }

      setMessage('✓ Attendance saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('❌ Error saving attendance: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const markAllPresent = () => {
    const allPresent = {};
    students.forEach(student => {
      allPresent[student.id] = 'present';
    });
    setAttendance(allPresent);
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        Mark Attendance
      </h1>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
              Select Date
            </label>
            <input
              type="date"
              className="input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
          <button
            type="button"
            onClick={markAllPresent}
            className="btn"
            style={{ backgroundColor: 'var(--success)', color: 'white', marginTop: '1.5rem' }}
          >
            Mark All Present
          </button>
        </div>
      </div>

      {message && (
        <div className="card" style={{
          backgroundColor: message.includes('✓') ? '#d1fae5' : '#fee2e2',
          color: message.includes('✓') ? '#065f46' : '#991b1b',
          marginBottom: '1rem'
        }}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="card">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--gray-200)' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Roll No.</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Student Name</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Present</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Absent</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Late</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Excused</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student.id} style={{ borderBottom: '1px solid var(--gray-200)' }}>
                    <td style={{ padding: '0.75rem' }}>{student.rollNumber || index + 1}</td>
                    <td style={{ padding: '0.75rem', fontWeight: '500' }}>{student.name}</td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <input
                        type="radio"
                        name={`attendance_${student.id}`}
                        value="present"
                        checked={attendance[student.id] === 'present'}
                        onChange={() => handleAttendanceChange(student.id, 'present')}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <input
                        type="radio"
                        name={`attendance_${student.id}`}
                        value="absent"
                        checked={attendance[student.id] === 'absent'}
                        onChange={() => handleAttendanceChange(student.id, 'absent')}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <input
                        type="radio"
                        name={`attendance_${student.id}`}
                        value="late"
                        checked={attendance[student.id] === 'late'}
                        onChange={() => handleAttendanceChange(student.id, 'late')}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <input
                        type="radio"
                        name={`attendance_${student.id}`}
                        value="excused"
                        checked={attendance[student.id] === 'excused'}
                        onChange={() => handleAttendanceChange(student.id, 'excused')}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {students.length === 0 && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-600)' }}>
              No students found. Please add students first.
            </div>
          )}
        </div>

        {students.length > 0 && (
          <button
            type="submit"
            className="btn btn-primary"
            style={{ marginTop: '1rem', width: '100%' }}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Attendance'}
          </button>
        )}
      </form>
    </div>
  );
}

export default AttendanceMarking;
