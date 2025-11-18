// Re-export all authentication hooks for easier imports
export { useAuth, default as useAuthDefault } from "./useAuth";
export { useStudent, default as useStudentDefault } from "./useStudent";
export { useAdmin, default as useAdminDefault } from "./useAdmin";
export { withAuth, default as withAuthDefault } from "./withAuth";

// Export everything as named exports for convenience
export * from "./useAuth";
export * from "./useStudent";
export * from "./useAdmin";
export * from "./withAuth";
