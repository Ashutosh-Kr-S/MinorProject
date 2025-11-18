import { useAuth } from "./useAuth";
import type { StudentUser } from "@/context/AuthContext";

/**
 * Custom hook for student-specific functionality
 * Provides direct access to student data and properties
 * @throws {Error} If used by non-student users
 */
export const useStudent = () => {
  const auth = useAuth();

  if (!auth.isStudent()) {
    throw new Error("useStudent can only be used by authenticated students");
  }

  const student = auth.user as StudentUser;

  return {
    student,
    rollNumber: student.rollNumber,
    ...auth,
  };
};

export default useStudent;
