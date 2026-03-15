import {
    onValue,
    push,
    ref,
    remove,
    serverTimestamp,
    set,
    update,
} from "firebase/database";
import { createContext, useContext, useEffect, useState } from "react";
import { realtimeDb } from "../firebase";

const SchedulingContext = createContext();

export const useScheduling = () => {
  const context = useContext(SchedulingContext);
  if (!context) {
    throw new Error("useScheduling must be used within a SchedulingProvider");
  }
  return context;
};

// Get Thailand timezone date
const getThailandDate = () => {
  const now = new Date();
  // Convert to Thailand timezone (UTC+7)
  const thailandTime = new Date(
    now.getTime() + 7 * 60 * 60 * 1000 + now.getTimezoneOffset() * 60 * 1000,
  );
  return thailandTime;
};

export const SchedulingProvider = ({ children }) => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add new exam to schedule
  const addExam = async (examData, userEmail) => {
    if (!userEmail) return false;

    try {
      const db = realtimeDb;
      const examsRef = ref(db, "examSchedule");

      // Ensure exam date is in Thailand timezone
      const examDate = new Date(examData.date);
      const thailandExamDate = new Date(
        examDate.getTime() +
          7 * 60 * 60 * 1000 +
          examDate.getTimezoneOffset() * 60 * 1000,
      );

      const newExam = {
        id: push(examsRef).key,
        title: examData.title,
        subject: examData.subject,
        date: thailandExamDate.toISOString(),
        time: examData.time,
        duration: examData.duration,
        room: examData.room,
        teacher: userEmail,
        teacherName: examData.teacherName || "Teacher",
        description: examData.description || "",
        type: "exam",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        timezone: "Asia/Bangkok",
      };

      await set(ref(db, `examSchedule/${newExam.id}`), newExam);
      console.log(
        "Scheduling: Exam added successfully with Thailand time",
        newExam.id,
      );
      return true;
    } catch (error) {
      console.error("Error adding exam:", error);
      return false;
    }
  };

  // Update existing exam
  const updateExam = async (examId, examData, userEmail) => {
    if (!userEmail) return false;

    try {
      const db = realtimeDb;
      const examRef = ref(db, `examSchedule/${examId}`);

      const updatedExam = {
        ...examData,
        updatedAt: serverTimestamp(),
        updatedBy: userEmail,
      };

      await update(examRef, updatedExam);
      console.log("Scheduling: Exam updated successfully", examId);
      return true;
    } catch (error) {
      console.error("Error updating exam:", error);
      return false;
    }
  };

  // Delete exam
  const deleteExam = async (examId, userEmail) => {
    if (!userEmail) return false;

    try {
      const db = realtimeDb;
      await remove(ref(db, `examSchedule/${examId}`));
      console.log("Scheduling: Exam deleted successfully", examId);
      return true;
    } catch (error) {
      console.error("Error deleting exam:", error);
      return false;
    }
  };

  // Get exams for specific date
  const getExamsForDate = (date) => {
    return exams.filter((exam) => {
      // Convert exam date to Thailand timezone for comparison
      const examDate = new Date(exam.date);
      const thailandExamDate = new Date(
        examDate.getTime() +
          7 * 60 * 60 * 1000 +
          examDate.getTimezoneOffset() * 60 * 1000,
      );

      // Convert input date to Thailand timezone for comparison
      const inputDate = new Date(date);
      const thailandInputDate = new Date(
        inputDate.getTime() +
          7 * 60 * 60 * 1000 +
          inputDate.getTimezoneOffset() * 60 * 1000,
      );

      return (
        thailandExamDate.toDateString() === thailandInputDate.toDateString()
      );
    });
  };

  // Get upcoming exams (next 30 days)
  const getUpcomingExams = () => {
    const today = getThailandDate();
    const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    return exams
      .filter((exam) => {
        // Convert exam date to Thailand timezone
        const examDate = new Date(exam.date);
        const thailandExamDate = new Date(
          examDate.getTime() +
            7 * 60 * 60 * 1000 +
            examDate.getTimezoneOffset() * 60 * 1000,
        );

        return thailandExamDate >= today && thailandExamDate <= nextMonth;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  // Get exams by teacher
  const getExamsByTeacher = (teacherEmail) => {
    return exams.filter((exam) => exam.teacher === teacherEmail);
  };

  // Listen to exam schedule changes
  useEffect(() => {
    const db = realtimeDb;
    const examsRef = ref(db, "examSchedule");

    const unsubscribe = onValue(examsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const examsList = Object.entries(data).map(([id, exam]) => ({
        id,
        ...exam,
      }));

      setExams(examsList);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    exams,
    loading,
    addExam,
    updateExam,
    deleteExam,
    getExamsForDate,
    getUpcomingExams,
    getExamsByTeacher,
  };

  return (
    <SchedulingContext.Provider value={value}>
      {children}
    </SchedulingContext.Provider>
  );
};
