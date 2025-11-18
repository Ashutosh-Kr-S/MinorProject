# AuthContext Integration Guide

This guide shows you how to integrate the AuthContext into your Next.js grievance portal application with dummy data support for development and testing.

## Features

✅ **Unified Authentication**: Handles both student and admin login with dummy data
✅ **Role-Based Access Control**: Different admin roles with JWT-based permissions
✅ **Type Safety**: Full TypeScript support with proper typing
✅ **Persistent Sessions**: Automatic localStorage persistence
✅ **JWT Token Handling**: Automatic JWT decoding for admin roles
✅ **Error Handling**: Comprehensive error management
✅ **Dummy Data Support**: Mock authentication for development
✅ **Protected Components**: Built-in authentication checks

## Quick Start

### 1. AuthContext Setup

The AuthContext is already configured with:

- JWT token decoding for admin roles
- Dummy data integration for testing
- TypeScript support
- Automatic localStorage persistence

### 2. Wrap Your App

Make sure your app is wrapped with AuthProvider in `layout.tsx`:

```typescript
import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
```

### 3. Use the useAuth Hook

Import and use the hook in your components:

```typescript
import { useAuth } from "@/context/AuthContext";

function MyComponent() {
  const { user, isAuthenticated, isStudent, isAdmin } = useAuth();

  if (!isAuthenticated()) {
    return <div>Please login</div>;
  }

  return <div>Welcome, {user.name}!</div>;
}
```

## Login Response Format

The AuthContext expects login responses in this format:

### Student Login Response

```typescript
{
  success: boolean;
  token: string;
  user: {
    rollNumber: string;
    name: string;
    email: string;
  };
  message?: string;
}
```

### Admin Login Response

```typescript
{
  success: boolean;
  token: string; // Contains JWT with admin info
  message?: string;
}
```

## Dummy Data Integration

For development and testing, use the mock functions from `dummyData.tsx`:

### Student Test Credentials

```typescript
// Roll: "41522063", Password: "maiduniyakapapa" (Surbhi Gupta)
// Roll: "240111008001", Password: "student123" (RAJESH KUMAR)
// Roll: "240111008025", Password: "student123" (SNEHA SHARMA)
```

### Admin Test Credentials

```typescript
// Email: "aman@gmail.com", Password: "admin123" (Aman Kumar - superadmin)
// Email: "admin@college.ac.in", Password: "admin123" (Admin User)
```

### Using Mock Functions

```typescript
import { mockStudentLogin, mockAdminLogin } from "@/context/dummyData";

// In student login component
const loginResponse = mockStudentLogin(formData.rollNumber, formData.password);

// In admin login component
const loginResponse = mockAdminLogin(formData.email, formData.password);
```

````

## Using the Auth Hook

### Basic Usage

```typescript
import { useAuth } from "@/context/AuthContext";

function MyComponent() {
  const {
    user,
    token,
    userType,
    loading,
    error,
    isAuthenticated,
    isStudent,
    isAdmin,
    getUserRole,
    getUserRoles,
    hasRole,
    isSuperAdmin,
    login,
    logout,
    clearError,
  } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated()) {
    return <div>Please login</div>;
  }

  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      {isStudent() && <p>Roll Number: {user.rollNumber}</p>}
      {isAdmin() && <p>Role: {getUserRole()}</p>}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
````

### Student-Specific Usage

```typescript
function StudentComponent() {
  const { user, isStudent } = useAuth();

  if (!isStudent()) {
    return <div>Access denied - Students only</div>;
  }

  const student = user as StudentUser;

  return (
    <div>
      <h2>Student Dashboard</h2>
      <p>Name: {student.name}</p>
      <p>Roll Number: {student.rollNumber}</p>
      <p>Email: {student.email}</p>
    </div>
  );
}
```

### Admin-Specific Usage

```typescript
function AdminComponent() {
  const { user, isAdmin, hasRole, isSuperAdmin } = useAuth();

  if (!isAdmin()) {
    return <div>Access denied - Admins only</div>;
  }

  const admin = user as AdminUser;

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <p>Name: {admin.name}</p>
      <p>Role: {admin.role}</p>

      {isSuperAdmin() && <section>Super Admin Controls</section>}

      {hasRole("campus") && <section>Campus Admin Controls</section>}
    </div>
  );
}
```

## Role-Based Access Control

### JWT Token Decoding

Admin roles are automatically extracted from JWT tokens:

```typescript
// JWT payload structure for admins
{
  adminId: "anupam",
  email: "aman@gmail.com",
  role: "superadmin",
  iat: 1755770950,
  exp: 1755857067
}
```

### Check Specific Roles

```typescript
const { hasRole, isSuperAdmin, getUserRole } = useAuth();

// Check for specific admin roles
if (hasRole("super")) {
  // Super admin content
}

if (hasRole("campus")) {
  // Campus admin content
}

if (hasRole("academic")) {
  // Academic admin content
}

// Get current role
const currentRole = getUserRole(); // "superadmin", "admin", etc.
```

### Available Admin Roles

Based on the dummy data:

- `superadmin` - Full system access
- `admin` - Standard admin access
- Custom roles can be added to the JWT token

### Type Definitions

```typescript
export type UserType = "student" | "admin";

export type StudentUser = {
  type: "student";
  rollNumber: string;
  name: string;
  email: string;
};

export type AdminUser = {
  type: "admin";
  id: string;
  name: string;
  email: string;
  role: string | string[];
  roles: string[];
};
```

## Component Protection

### Manual Authentication Checks

```typescript
export default function StudentDashboard() {
  const { user, isAuthenticated, isStudent } = useAuth();

  // Redirect if not authenticated or not a student
  if (!isAuthenticated() || !isStudent()) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600">
            You must be logged in as a student to access this page.
          </p>
        </div>
      </div>
    );
  }

  // Component content for authenticated students
  const student = user as StudentUser;

  return (
    <div>
      <h1>Welcome, {student.name}!</h1>
      <p>Roll Number: {student.rollNumber}</p>
    </div>
  );
}
```

### Admin Role Protection

```typescript
export default function AdminDashboard() {
  const { user, isAuthenticated, isAdmin, hasRole } = useAuth();

  if (!isAuthenticated() || !isAdmin()) {
    return <AccessDenied />;
  }

  const admin = user as AdminUser;

  return (
    <div>
      <h1>Admin Dashboard - {admin.name}</h1>

      {hasRole("superadmin") && <SuperAdminControls />}

      {hasRole("admin") && <StandardAdminControls />}
    </div>
  );
}
```

## Error Handling

```typescript
const { error, clearError } = useAuth();

// Display errors
{
  error && (
    <div className="error">
      {error}
      <button onClick={clearError}>Dismiss</button>
    </div>
  );
}
```

## Login Implementation Examples

### Student Login Component

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { mockStudentLogin } from "@/context/dummyData";

export default function StudentLogin() {
  const [formData, setFormData] = useState({
    rollNumber: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { login, error, clearError } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Get login response from dummy data
      const loginResponse = mockStudentLogin(
        formData.rollNumber,
        formData.password
      );

      if (!loginResponse.success) {
        throw new Error(loginResponse.message || "Login failed");
      }

      // Use AuthProvider login function
      await login(loginResponse, "student");

      // Redirect to student dashboard
      router.push("/student/dashboard");
    } catch (error) {
      console.error("Student login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <input
        type="text"
        value={formData.rollNumber}
        onChange={(e) =>
          setFormData({ ...formData, rollNumber: e.target.value })
        }
        placeholder="Roll Number"
      />
      <input
        type="password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        placeholder="Password"
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Signing in..." : "Sign In"}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
```

### Admin Login Component

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { mockAdminLogin } from "@/context/dummyData";

export default function AdminLogin() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { login, error, clearError } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Get login response from dummy data
      const loginResponse = mockAdminLogin(formData.email, formData.password);

      if (!loginResponse.success) {
        throw new Error(loginResponse.message || "Login failed");
      }

      // Use AuthProvider login function
      await login(loginResponse, "admin");

      // Extract role from JWT for routing
      const base64Url = loginResponse.token.split(".")[1];
      const payload = JSON.parse(atob(base64Url));
      const adminRole = payload.role || "";

      // Redirect based on admin role
      if (adminRole.toLowerCase().includes("super")) {
        router.push("/admin/super-admin/dashboard");
      } else {
        router.push("/admin/dashboard");
      }
    } catch (error) {
      console.error("Admin login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        placeholder="Email"
      />
      <input
        type="password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        placeholder="Password"
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Signing in..." : "Sign In"}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
```

## Common Issues & Solutions

### TypeScript Type Assertions

When accessing user properties, use proper type assertions:

```typescript
// ❌ Avoid using 'as any'
const studentUser = user as any;

// ✅ Better: Use specific type assertion
const studentUser = user as StudentUser;

// ✅ Best: Use type guards
if (isStudent() && user?.type === "student") {
  const studentUser = user as StudentUser;
  // TypeScript now knows it's a StudentUser
}
```

### Fallback Values

Use proper fallback handling:

```typescript
// ❌ Basic fallback with ||
const studentName = studentUser?.name || "Student";

// ✅ Better: Use nullish coalescing
const studentName = studentUser?.name ?? "Student";

// ✅ Best: Handle different scenarios
const studentName = studentUser?.name || "Unknown Student";
const studentEmail = studentUser?.email || "No email provided";
const studentRollNumber = studentUser?.rollNumber || "No roll number";
```

### Authentication Checks

Always check authentication before accessing user data:

```typescript
export default function ProtectedComponent() {
  const { user, isAuthenticated, isStudent, loading } = useAuth();

  // Show loading state
  if (loading) {
    return <div>Loading...</div>;
  }

  // Check authentication
  if (!isAuthenticated() || !isStudent()) {
    return <AccessDenied />;
  }

  // Safe to access user data
  const student = user as StudentUser;
  return <div>Welcome, {student.name}!</div>;
}
```

## Error Handling

### Displaying Errors

```typescript
const { error, clearError } = useAuth();

return (
  <div>
    {error && (
      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
        <div className="flex items-center justify-between">
          <span className="text-red-800 text-sm">{error}</span>
          <button
            onClick={clearError}
            className="text-red-600 hover:text-red-800"
          >
            ×
          </button>
        </div>
      </div>
    )}
    {/* Rest of component */}
  </div>
);
```

### Loading States

```typescript
const { loading } = useAuth();

if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
    </div>
  );
}
```

## Tips and Best Practices

1. **Always check loading state**: Don't render auth-dependent content while loading
2. **Use proper type assertions**: Avoid `as any`, use specific types
3. **Handle errors gracefully**: Always display and handle auth errors
4. **Clear errors when appropriate**: Use `clearError()` when user starts typing
5. **Check authentication before data access**: Prevent undefined errors
6. **Use meaningful fallback values**: Don't just use empty strings

## File Structure

```
src/
├── context/
│   ├── AuthContext.tsx         # Main auth context
│   ├── dummyData.tsx           # Mock data for testing
│   └── README.md               # This file
├── hooks/
│   └── useAuth.ts              # Auth hook (imports from context)
└── components/
    ├── student/
    │   └── login.tsx           # Student login with dummy data
    └── admin/
        └── login.tsx           # Admin login with dummy data
```

## Testing Credentials

### Students

- **Surbhi Gupta**: Roll `41522063`, Password `maiduniyakapapa`
- **Rajesh Kumar**: Roll `240111008001`, Password `student123`
- **Sneha Sharma**: Roll `240111008025`, Password `student123`

### Admins

- **Aman Kumar**: Email `aman@gmail.com`, Password `admin123` (superadmin)
- **Admin User**: Email `admin@college.ac.in`, Password `admin123` (admin)

## Migration to Real API

When ready to switch from dummy data to real API:

1. **Remove dummy data imports**:

   ```typescript
   // Remove this line
   import { mockStudentLogin } from "@/context/dummyData";
   ```

2. **Replace mock calls with fetch**:

   ```typescript
   // Replace this
   const loginResponse = mockStudentLogin(rollNumber, password);

   // With this
   const response = await fetch("/api/student/login", {
     method: "POST",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify({ rollNumber, password }),
   });
   const loginResponse = await response.json();
   ```

3. **Update response handling** if needed to match your API format
