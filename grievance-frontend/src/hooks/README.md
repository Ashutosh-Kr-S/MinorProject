# Authentication Hooks

This folder contains all authentication-related custom hooks for better organization and reusability.

## Hooks Available

### `useAuth()`

Main authentication hook that provides access to all authentication functionality.

```tsx
import { useAuth } from "@/hooks/useAuth";

const MyComponent = () => {
  const { user, token, isAuthenticated, login, logout } = useAuth();
  // Use authentication data and functions
};
```

### `useStudent()`

Student-specific hook that provides type-safe access to student data.

```tsx
import { useStudent } from "@/hooks/useStudent";

const StudentDashboard = () => {
  const { student, rollNumber } = useStudent();
  // Only works if user is authenticated as a student
  // Provides direct access to student.name, rollNumber, etc.
};
```

### `useAdmin()`

Admin-specific hook that provides type-safe access to admin data.

```tsx
import { useAdmin } from "@/hooks/useAdmin";

const AdminPanel = () => {
  const { admin, adminId, adminRoles, campusId } = useAdmin();
  // Only works if user is authenticated as an admin
  // Provides direct access to admin.name, adminId, etc.
};
```

### `withAuth()` HOC

Higher-Order Component for protecting routes with authentication and role-based access control.

```tsx
import { withAuth } from "@/hooks/withAuth";

const ProtectedComponent = withAuth(MyComponent, {
  allowedRoles: ["admin", "super_admin"],
  fallback: UnauthorizedComponent,
});
```

## Usage Patterns

### Import from index (recommended)

```tsx
import { useAuth, useStudent, useAdmin, withAuth } from "@/hooks";
```

### Import individually

```tsx
import { useAuth } from "@/hooks/useAuth";
import { useStudent } from "@/hooks/useStudent";
import { useAdmin } from "@/hooks/useAdmin";
import { withAuth } from "@/hooks/withAuth";
```

## Benefits

- **Type Safety**: TypeScript knows exact user type in each hook
- **Role Enforcement**: Prevents wrong user types from accessing components
- **Cleaner Code**: No manual type casting or role checking
- **Better DX**: IDE autocomplete knows available properties
- **Runtime Safety**: Throws clear errors if misused
- **Centralized Management**: All hooks in one organized location
