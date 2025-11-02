import React, { useState } from 'react';
import { getStudents, getAttendance, getLearningRecords } from '../utils/db';

function Reports({ user }) {
  const [reportType, setReportType] = useState('attendance');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateReport = async () => {
    setIsGenerating(true);
    
    try {
      const students = await getStudents({ schoolId: user.schoolId });
      
      if (reportType === 'attendance') {
        const attendance = await getAttendance({ startDate, endDate });
        
        const studentStats = students.map(student => {
          const studentAttendance = attendance.filter(a => a.studentId === student.id);
          const present = studentAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
          const total = studentAttendance.length;
          const rate = total > 0 ? ((present / total) * 100).toFixed(1) : 0;
          
          return {
            ...student,
            totalDays: total,
            present,
            absent: studentAttendance.filter(a => a.status === 'absent').length,
            attendanceRate: rate
          };
        });
        
        setReportData({
          type: 'attendance',
          period: { startDate, endDate },
          students: studentStats,
          summary: {
            totalStudents: students.length,
            averageAttendance: (studentStats.reduce((sum, s) => sum + parseFloat(s.attendanceRate), 0) / students.length).toFixed(1)
          }
        });
      } else if (reportType === 'learning') {
        const studentStats = await Promise.all(students.map(async student => {
          const records = await getLearningRecords({ studentId: student.id });
          const scores = records.filter(r => r.score !== null).map(r => r.score);
          const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 0;
          
          return {
            ...student,
            totalRecords: records.length,
            averageScore: avgScore,
            subjects: [...new Set(records.map(r => r.subject))]
          };
        }));
        
        setReportData({
          type: 'learning',
          students: studentStats,
          summary: {
            totalStudents: students.length,
            averageScore: (studentStats.reduce((sum, s) => sum + parseFloat(s.averageScore), 0) / students.length).toFixed(1)
          }
        });
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const exportReport = () => {
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report_${reportType}_${Date.now()}.json`;
    link.click();
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        Reports
      </h1>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>
          Generate Report
        </h3>
        
        <div className="grid grid-2">
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
              Report Type
            </label>
            <select
              className="input"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="attendance">Attendance Report</option>
              <option value="learning">Learning Progress Report</option>
            </select>
          </div>
        </div>

        {reportType === 'attendance' && (
          <div className="grid grid-2" style={{ marginTop: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                Start Date
              </label>
              <input
                type="date"
                className="input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                End Date
              </label>
              <input
                type="date"
                className="input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        )}

        <button
          onClick={generateReport}
          className="btn btn-primary"
          style={{ marginTop: '1rem' }}
          disabled={isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      {reportData && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>
              {reportData.type === 'attendance' ? 'Attendance Report' : 'Learning Progress Report'}
            </h3>
            <button onClick={exportReport} className="btn" style={{ backgroundColor: 'var(--success)', color: 'white' }}>
              📥 Export Report
            </button>
          </div>

          <div style={{
            padding: '1rem',
            backgroundColor: 'var(--gray-50)',
            borderRadius: '0.375rem',
            marginBottom: '1.5rem'
          }}>
            <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Summary</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>Total Students</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{reportData.summary.totalStudents}</div>
              </div>
              {reportData.type === 'attendance' && (
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>Average Attendance</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{reportData.summary.averageAttendance}%</div>
                </div>
              )}
              {reportData.type === 'learning' && (
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>Average Score</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{reportData.summary.averageScore}%</div>
                </div>
              )}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--gray-200)' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Student Name</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Roll No.</th>
                  {reportData.type === 'attendance' && (
                    <>
                      <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Total Days</th>
                      <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Present</th>
                      <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Absent</th>
                      <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Rate</th>
                    </>
                  )}
                  {reportData.type === 'learning' && (
                    <>
                      <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Records</th>
                      <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600' }}>Avg Score</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Subjects</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {reportData.students.map(student => (
                  <tr key={student.id} style={{ borderBottom: '1px solid var(--gray-200)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '500' }}>{student.name}</td>
                    <td style={{ padding: '0.75rem' }}>{student.rollNumber}</td>
                    {reportData.type === 'attendance' && (
                      <>
                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>{student.totalDays}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>{student.present}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>{student.absent}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                          <span className={`badge ${parseFloat(student.attendanceRate) >= 75 ? 'badge-success' : 'badge-danger'}`}>
                            {student.attendanceRate}%
                          </span>
                        </td>
                      </>
                    )}
                    {reportData.type === 'learning' && (
                      <>
                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>{student.totalRecords}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                          <span className={`badge ${parseFloat(student.averageScore) >= 60 ? 'badge-success' : 'badge-warning'}`}>
                            {student.averageScore}%
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem' }}>{student.subjects.join(', ')}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;
