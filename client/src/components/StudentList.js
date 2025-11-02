import React, { useState, useEffect } from 'react';
import { getStudents, addStudent, updateStudent } from '../utils/db';

function StudentList({ user }) {
  const [students, setStudents] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    classId: '',
    parentName: '',
    parentPhone: '',
    address: ''
  });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    const data = await getStudents({ schoolId: user.schoolId });
    setStudents(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const student = {
      id: Date.now().toString(),
      ...formData,
      schoolId: user.schoolId,
      createdAt: new Date().toISOString()
    };

    await addStudent(student);
    await loadStudents();
    
    setFormData({
      name: '',
      rollNumber: '',
      classId: '',
      parentName: '',
      parentPhone: '',
      address: ''
    });
    setIsAdding(false);
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Students</h1>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="btn btn-primary"
        >
          {isAdding ? 'Cancel' : '+ Add Student'}
        </button>
      </div>

      {isAdding && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            Add New Student
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-2">
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                  Student Name *
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                  Roll Number
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.rollNumber}
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                  Class/Grade
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.classId}
                  onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                  placeholder="e.g., 5th Grade"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                  Parent Name
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                  Parent Phone
                </label>
                <input
                  type="tel"
                  className="input"
                  value={formData.parentPhone}
                  onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                  placeholder="+91-9876543210"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                  Address
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Add Student
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--gray-200)' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Roll No.</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Name</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Class</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Parent Name</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Parent Phone</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} style={{ borderBottom: '1px solid var(--gray-200)' }}>
                  <td style={{ padding: '0.75rem' }}>{student.rollNumber}</td>
                  <td style={{ padding: '0.75rem', fontWeight: '500' }}>{student.name}</td>
                  <td style={{ padding: '0.75rem' }}>{student.classId}</td>
                  <td style={{ padding: '0.75rem' }}>{student.parentName}</td>
                  <td style={{ padding: '0.75rem' }}>{student.parentPhone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {students.length === 0 && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-600)' }}>
            No students found. Click "Add Student" to get started.
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentList;
