import React, { useEffect, useState, useCallback } from 'react';
import { db } from '../lib/db';
import type { Student, Subject, SchoolConfig } from '../lib/db';
import { calculateResult, calculateRanks } from '../utils/processor';
import { ResultContext } from './ResultContextCore';
import { useAuth } from './AuthContext';

export const ResultProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [students, setStudentsState] = useState<Student[]>([]);
  const [subjects, setSubjectsState] = useState<Subject[]>([]);
  const [config, setConfigState] = useState<SchoolConfig>({
    id: 'default',
    userId: '',
    name: 'Your School Name',
    address: 'School Address',
    academicYear: '2080-2081',
    terminalName: 'Annual Examination',
    section: 'A',
    className: 'TEN',
    estdYear: '2061',
    issuedDate: '2082-03-30'
  });
  const [currentClass, setCurrentClassState] = useState<string>('TEN');
  const [availableClasses, setAvailableClasses] = useState<string[]>(['TEN']);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async (targetClass?: string) => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const c = await db.getConfig(currentUser.id);
      const activeClass = targetClass || c.className || currentClass;

      const [allClasses, s, sub, dbConfig] = await Promise.all([
        db.getAllClassNames(currentUser.id),
        db.getStudents(currentUser.id, activeClass),
        db.getSubjects(currentUser.id, activeClass),
        db.getConfig(currentUser.id)
      ]);

      // Auto-recalculate all students with the latest subject config to guarantee GPA is always correct
      const updatedStudents = s.map(student => calculateResult(student, sub));

      const ranked = calculateRanks(updatedStudents);
      setAvailableClasses(allClasses.length > 0 ? allClasses : [activeClass]);
      setCurrentClassState(activeClass);
      setStudentsState(ranked);
      setSubjectsState(sub);
      setConfigState(dbConfig || c);
      
      // Persist the recalculated results automatically in background
      if (updatedStudents.length > 0) {
        db.saveStudents(currentUser.id, ranked, activeClass).catch(console.error);
      }
    } catch (error) {
      console.error('Failed to load data from IndexedDB', error);
    } finally {
      setLoading(false);
    }
  }, [currentUser, currentClass]);

  useEffect(() => {
    if (currentUser) {
      refreshData();
    } else {
      // Clear state when user logs out
      setStudentsState([]);
      setSubjectsState([]);
      setAvailableClasses(['TEN']);
      setCurrentClassState('TEN');
      setLoading(false);
    }
  }, [currentUser?.id, refreshData]);

  const setCurrentClass = async (className: string) => {
    if (!currentUser) return;
    setCurrentClassState(className);
    await refreshData(className);
  };

  const setStudents = async (s: Student[]) => {
    if (!currentUser) return;
    const rankedStudents = calculateRanks(s);
    // Ensure all students have the correct className and userId
    const studentsWithClass = rankedStudents.map(student => ({
      ...student,
      className: currentClass,
      userId: currentUser.id
    }));
    await db.saveStudents(currentUser.id, studentsWithClass, currentClass);
    setStudentsState(studentsWithClass);
    
    // Update available classes if a new one was added
    const allClasses = await db.getAllClassNames(currentUser.id);
    setAvailableClasses(allClasses);
  };

  const setSubjects = async (sub: Subject[]) => {
    if (!currentUser) return;
    const subjectsWithClass = sub.map(s => ({
      ...s,
      className: currentClass,
      userId: currentUser.id,
      id: `${currentClass}_${s.id.split('_').slice(1).join('_') || s.id}` // Ensure unique ID per class
    }));
    await db.saveSubjects(currentUser.id, subjectsWithClass, currentClass);
    setSubjectsState(subjectsWithClass);
  };

  const setConfig = async (c: SchoolConfig) => {
    if (!currentUser) return;
    await db.saveConfig(currentUser.id, { ...c, userId: currentUser.id });
    setConfigState(c);
  };

  const resetData = async () => {
    if (!currentUser) return;
    await db.clearAll(currentUser.id);
    setStudentsState([]);
    setSubjectsState([]);
    setAvailableClasses([]);
  };

  const deleteClass = async (className: string) => {
    if (!currentUser) return;
    
    // Deleting via saveStudents/saveSubjects with empty arrays and specific className 
    // will clear them according to the db logic I implemented.
    await Promise.all([
      db.saveStudents(currentUser.id, [], className),
      db.saveSubjects(currentUser.id, [], className)
    ]);

    // Recalculate available classes
    const updatedClasses = await db.getAllClassNames(currentUser.id);
    setAvailableClasses(updatedClasses);

    // If we deleted the current class, switch to another one
    if (className === currentClass) {
      if (updatedClasses.length > 0) {
        await setCurrentClass(updatedClasses[0]);
      } else {
        // Fallback to default
        setCurrentClassState('TEN');
        await refreshData('TEN');
      }
    }
  };

  return (
    <ResultContext.Provider value={{
      students,
      subjects,
      config,
      currentClass,
      availableClasses,
      loading,
      setStudents,
      setSubjects,
      setConfig,
      setCurrentClass,
      refreshData,
      resetData,
      deleteClass
    }}>
      {children}
    </ResultContext.Provider>
  );
};
