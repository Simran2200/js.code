import { openDB } from 'idb';

const DB_NAME = 'AttendanceTrackerDB';
const DB_VERSION = 1;

export const initDB = async () => {
  const db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Students store
      if (!db.objectStoreNames.contains('students')) {
        const studentStore = db.createObjectStore('students', { keyPath: 'id' });
        studentStore.createIndex('schoolId', 'schoolId');
        studentStore.createIndex('classId', 'classId');
      }

      // Attendance store
      if (!db.objectStoreNames.contains('attendance')) {
        const attendanceStore = db.createObjectStore('attendance', { keyPath: 'id' });
        attendanceStore.createIndex('studentId', 'studentId');
        attendanceStore.createIndex('date', 'date');
        attendanceStore.createIndex('synced', 'synced');
      }

      // Learning records store
      if (!db.objectStoreNames.contains('learning')) {
        const learningStore = db.createObjectStore('learning', { keyPath: 'id' });
        learningStore.createIndex('studentId', 'studentId');
        learningStore.createIndex('subject', 'subject');
        learningStore.createIndex('synced', 'synced');
      }

      // Alerts store
      if (!db.objectStoreNames.contains('alerts')) {
        const alertStore = db.createObjectStore('alerts', { keyPath: 'id' });
        alertStore.createIndex('studentId', 'studentId');
        alertStore.createIndex('resolved', 'resolved');
      }

      // Sync queue
      if (!db.objectStoreNames.contains('syncQueue')) {
        db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
      }
    },
  });
  return db;
};

export const getDB = async () => {
  return await openDB(DB_NAME, DB_VERSION);
};

// Student operations
export const addStudent = async (student) => {
  const db = await getDB();
  student.synced = false;
  await db.add('students', student);
  await addToSyncQueue('students', 'add', student);
};

export const getStudents = async (filters = {}) => {
  const db = await getDB();
  let students = await db.getAll('students');
  
  if (filters.schoolId) {
    students = students.filter(s => s.schoolId === filters.schoolId);
  }
  if (filters.classId) {
    students = students.filter(s => s.classId === filters.classId);
  }
  
  return students;
};

export const updateStudent = async (id, updates) => {
  const db = await getDB();
  const student = await db.get('students', id);
  const updated = { ...student, ...updates, synced: false };
  await db.put('students', updated);
  await addToSyncQueue('students', 'update', updated);
};

// Attendance operations
export const addAttendance = async (record) => {
  const db = await getDB();
  record.synced = false;
  await db.add('attendance', record);
  await addToSyncQueue('attendance', 'add', record);
};

export const getAttendance = async (filters = {}) => {
  const db = await getDB();
  let records = await db.getAll('attendance');
  
  if (filters.studentId) {
    records = records.filter(r => r.studentId === filters.studentId);
  }
  if (filters.startDate && filters.endDate) {
    records = records.filter(r => r.date >= filters.startDate && r.date <= filters.endDate);
  }
  
  return records;
};

// Learning operations
export const addLearningRecord = async (record) => {
  const db = await getDB();
  record.synced = false;
  await db.add('learning', record);
  await addToSyncQueue('learning', 'add', record);
};

export const getLearningRecords = async (filters = {}) => {
  const db = await getDB();
  let records = await db.getAll('learning');
  
  if (filters.studentId) {
    records = records.filter(r => r.studentId === filters.studentId);
  }
  if (filters.subject) {
    records = records.filter(r => r.subject === filters.subject);
  }
  
  return records;
};

// Alert operations
export const addAlert = async (alert) => {
  const db = await getDB();
  await db.add('alerts', alert);
};

export const getAlerts = async (filters = {}) => {
  const db = await getDB();
  let alerts = await db.getAll('alerts');
  
  if (filters.resolved !== undefined) {
    alerts = alerts.filter(a => a.resolved === filters.resolved);
  }
  
  return alerts;
};

export const resolveAlert = async (id) => {
  const db = await getDB();
  const alert = await db.get('alerts', id);
  alert.resolved = true;
  alert.resolvedAt = new Date().toISOString();
  await db.put('alerts', alert);
};

// Sync queue operations
export const addToSyncQueue = async (store, operation, data) => {
  const db = await getDB();
  await db.add('syncQueue', {
    store,
    operation,
    data,
    timestamp: new Date().toISOString()
  });
};

export const getSyncQueue = async () => {
  const db = await getDB();
  return await db.getAll('syncQueue');
};

export const clearSyncQueue = async () => {
  const db = await getDB();
  const tx = db.transaction('syncQueue', 'readwrite');
  await tx.objectStore('syncQueue').clear();
};

// Sync with server
export const syncWithServer = async () => {
  if (!navigator.onLine) {
    return { success: false, message: 'Device is offline' };
  }

  try {
    const queue = await getSyncQueue();
    
    if (queue.length === 0) {
      return { success: true, message: 'Nothing to sync' };
    }

    // Group data by store
    const dataToSync = {
      students: [],
      attendance: [],
      learning: [],
      alerts: []
    };

    queue.forEach(item => {
      if (dataToSync[item.store]) {
        dataToSync[item.store].push(item.data);
      }
    });

    // Send to server
    const response = await fetch('/api/sync/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        data: dataToSync,
        deviceId: getDeviceId(),
        lastSyncTime: localStorage.getItem('lastSyncTime')
      })
    });

    if (response.ok) {
      await clearSyncQueue();
      localStorage.setItem('lastSyncTime', new Date().toISOString());
      return { success: true, message: 'Sync completed successfully' };
    }

    return { success: false, message: 'Sync failed' };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

const getDeviceId = () => {
  let deviceId = localStorage.getItem('deviceId');
  if (!deviceId) {
    deviceId = 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('deviceId', deviceId);
  }
  return deviceId;
};
