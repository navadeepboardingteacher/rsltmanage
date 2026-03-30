import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';

export interface Student {
  id?: number;
  userId: string; // Isolated by user
  rollNumber: string;
  name: string;
  className: string;
  marks: Record<string, number>;
  attendance: number;
  totalMarks: number;
  percentage: number;
  status: 'PASS' | 'NG';
  grade: string;
  gpa: number;
  rank?: number;
}

export interface Subject {
  id: string;
  userId: string; // Isolated by user
  className: string;
  name: string;
  fullMarks: number;
  passMarks: number;
  creditHour: number;
  order: number;
  hasPractical?: boolean;
  thFullMarks?: number;
  inFullMarks?: number;
  showGPOnly?: boolean;
  showLGOnly?: boolean;
}

export interface ClassConfig {
  className: string;
  userId: string; // Isolated by user
  hasPractical: boolean;
  creditHours: Record<string, number>;
}

export interface CHPreset {
  name: string;
  userId: string; // Isolated by user
  creditHours: Record<string, number>;
}

export interface SchoolConfig {
  id: string; // Will store as userId_config
  userId: string;
  name: string;
  address: string;
  academicYear: string;
  terminalName: string;
  section: string;
  className: string;
  estdYear: string;
  issuedDate: string;
  logo?: string;
  preparedBySig?: string;
  principalSig?: string;
}

export interface PublicConfig {
  id: string;
  whatsapp: string;
  facebook: string;
  qrCode?: string; // Base64
  showContact: boolean;
  notes?: string;
}

interface ResultDB extends DBSchema {
  students: {
    key: number;
    value: Student;
    indexes: { 
      'by-roll': string;
      'by-class': string;
      'by-user': string;
    };
  };
  subjects: {
    key: string;
    value: Subject;
    indexes: { 
      'by-class': string;
      'by-user': string;
    };
  };
  config: {
    key: string;
    value: SchoolConfig;
    indexes: { 'by-user': string };
  };
  classConfigs: {
    key: string;
    value: ClassConfig;
    indexes: { 'by-user': string };
  };
  chPresets: {
    key: string;
    value: CHPreset;
    indexes: { 'by-user': string };
  };
  systemConfigs: {
    key: string;
    value: PublicConfig;
  };
}

const DB_NAME = 'school-result-db';
const DB_VERSION = 6; // Global Config version

export async function initDB(): Promise<IDBPDatabase<ResultDB>> {
  return openDB<ResultDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, _newVersion, transaction) {
      if (oldVersion < 1) {
        const studentStore = db.createObjectStore('students', {
          keyPath: 'id',
          autoIncrement: true,
        });
        studentStore.createIndex('by-roll', 'rollNumber', { unique: true });
        db.createObjectStore('subjects', { keyPath: 'id' });
        db.createObjectStore('config', { keyPath: 'id' });
      }
      
      if (oldVersion < 2) {
        const studentStore = transaction.objectStore('students');
        studentStore.createIndex('by-class', 'className');
        
        const subjectStore = transaction.objectStore('subjects');
        subjectStore.createIndex('by-class', 'className');
        
        if (!db.objectStoreNames.contains('classConfigs')) {
          db.createObjectStore('classConfigs', { keyPath: 'className' });
        }
      }

      if (oldVersion < 3) {
        const studentStore = transaction.objectStore('students');
        if (studentStore.indexNames.contains('by-roll')) {
          studentStore.deleteIndex('by-roll');
        }
        studentStore.createIndex('by-roll', 'rollNumber', { unique: false });
      }

      if (oldVersion < 4) {
        if (!db.objectStoreNames.contains('chPresets')) {
          db.createObjectStore('chPresets', { keyPath: 'name' });
        }
      }

      if (oldVersion < 5) {
        // Migration to version 5: Isolation by userId
        const stores = ['students', 'subjects', 'config', 'classConfigs', 'chPresets'] as const;
        
        for (const storeName of stores) {
          const store = transaction.objectStore(storeName);
          if (!store.indexNames.contains('by-user')) {
             store.createIndex('by-user', 'userId');
          }
        }

        // We can't actually migrate data easily in upgrade block for complex logic, 
        // but we can at least ensure the indexes are there. 
        // The default userId for migrated data will be '1' (admin).
      }

      if (oldVersion < 6) {
        if (!db.objectStoreNames.contains('systemConfigs')) {
          db.createObjectStore('systemConfigs', { keyPath: 'id' });
        }
      }
    },
  });
}

// Migration and Data Access Logic
export const db = {
  async getStudents(userId: string, className?: string) {
    const d = await initDB();
    const students = await d.getAllFromIndex('students', 'by-user', userId);
    
    // Fallback: If no userId records exist yet, try to find records without userId 
    // (migrated legacy data) and assign them to admin '1'
    if (students.length === 0 && userId === '1') {
      const all = await d.getAll('students');
      const legacy = all.filter(s => !s.userId);
      if (legacy.length > 0) {
        return className ? legacy.filter(s => s.className === className) : legacy;
      }
    }

    if (className) {
      return students.filter(s => s.className === className);
    }
    return students;
  },

  async saveStudents(userId: string, students: Student[], className?: string) {
    const d = await initDB();
    const tx = d.transaction('students', 'readwrite');
    
    // Efficiently handle removals while preserving IDs for updates.
    const incomingIds = new Set(students.filter(s => s.id !== undefined).map(s => s.id));
    const index = tx.store.index('by-user');
    let cursor = await index.openCursor(IDBKeyRange.only(userId));
    
    while (cursor) {
      const s = cursor.value;
      if ((!className || s.className === className) && s.id !== undefined && !incomingIds.has(s.id)) {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }

    // Now put all incoming students. put() will update if ID exists, or add if it doesn't.
    for (const student of students) {
      await tx.store.put({ ...student, userId });
    }
    await tx.done;
  },

  async getSubjects(userId: string, className?: string) {
    const d = await initDB();
    let subjects = await d.getAllFromIndex('subjects', 'by-user', userId);

    // Legacy migration check
    if (subjects.length === 0 && userId === '1') {
      const all = await d.getAll('subjects');
      subjects = all.filter(s => !s.userId);
    }

    if (className) {
      subjects = subjects.filter(s => s.className === className);
    }
    return subjects.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  async saveSubjects(userId: string, subjects: Subject[], className?: string) {
    const d = await initDB();
    const tx = d.transaction('subjects', 'readwrite');
    
    const incomingIds = new Set(subjects.map(s => s.id));
    const index = tx.store.index('by-user');
    let cursor = await index.openCursor(IDBKeyRange.only(userId));
    
    while (cursor) {
      const s = cursor.value;
      if ((!className || s.className === className) && !incomingIds.has(s.id)) {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }

    for (const subject of subjects) {
      await tx.store.put({ ...subject, userId });
    }
    await tx.done;
  },

  async getClassConfigs(userId: string) {
    const d = await initDB();
    let configs = await d.getAllFromIndex('classConfigs', 'by-user', userId);
    
    if (configs.length === 0 && userId === '1') {
      const all = await d.getAll('classConfigs');
      configs = all.filter(c => !c.userId);
    }
    
    return configs;
  },

  async getClassConfig(userId: string, className: string) {
    const d = await initDB();
    const configs = await d.getAllFromIndex('classConfigs', 'by-user', userId);
    const config = configs.find(c => c.className === className);
    
    if (!config && userId === '1') {
      return d.get('classConfigs', className);
    }
    return config;
  },

  async saveClassConfig(userId: string, config: ClassConfig) {
    const d = await initDB();
    await d.put('classConfigs', { ...config, userId });
  },

  async getConfig(userId: string) {
    const d = await initDB();
    const configs = await d.getAllFromIndex('config', 'by-user', userId);
    
    let config = configs[0];
    
    if (!config && userId === '1') {
      const all = await d.getAll('config');
      config = all.find(c => !c.userId || c.userId === '1') as SchoolConfig;
    }

    return config || { 
      id: `${userId}_default`, 
      userId,
      name: 'Your School Name', 
      address: 'School Address', 
      academicYear: '2080-2081',
      terminalName: 'Annual Examination',
      section: 'A',
      className: 'TEN',
      estdYear: '2061',
      issuedDate: '2082-03-30'
    };
  },

  async saveConfig(userId: string, config: SchoolConfig) {
    const d = await initDB();
    await d.put('config', { ...config, userId, id: config.id || `${userId}_config` });
  },

  async getAllClassNames(userId: string) {
    const students = await this.getStudents(userId);
    const classes = new Set(students.map(s => s.className));
    return Array.from(classes).sort();
  },

  async clearAll(userId: string) {
    const d = await initDB();
    const stores = ['students', 'subjects', 'config', 'classConfigs', 'chPresets'] as const;
    
    for (const storeName of stores) {
      const tx = d.transaction(storeName, 'readwrite');
      const index = tx.store.index('by-user');
      let cursor = await index.openCursor(IDBKeyRange.only(userId));
      while (cursor) {
        await cursor.delete();
        cursor = await cursor.continue();
      }
      await tx.done;
    }
  },

  async getCHPresets(userId: string) {
    const d = await initDB();
    let presets = await d.getAllFromIndex('chPresets', 'by-user', userId);
    
    if (presets.length === 0 && userId === '1') {
      const all = await d.getAll('chPresets');
      presets = all.filter(p => !p.userId);
    }
    
    return presets;
  },

  async saveCHPreset(userId: string, preset: CHPreset) {
    const d = await initDB();
    await d.put('chPresets', { ...preset, userId });
  },

  async deleteCHPreset(userId: string, name: string) {
    const d = await initDB();
    const tx = d.transaction('chPresets', 'readwrite');
    const index = tx.store.index('by-user');
    let cursor = await index.openCursor(IDBKeyRange.only(userId));
    while (cursor) {
      if (cursor.value.name === name) {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }
    await tx.done;
  },

  async getPublicConfig() {
    const d = await initDB();
    const config = await d.get('systemConfigs', 'public_contact');
    return config || {
      id: 'public_contact',
      whatsapp: '+9779868356763',
      facebook: 'https://www.facebook.com/krysn.cam',
      showContact: true,
      notes: 'Buy full database access now!'
    };
  },

  async savePublicConfig(config: PublicConfig) {
    const d = await initDB();
    await d.put('systemConfigs', { ...config, id: 'public_contact' });
  }
};
