# DSEU Grievance Portal - Complete API Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Authentication & Authorization](#authentication--authorization)
3. [Database Schema](#database-schema)
4. [API Endpoints](#api-endpoints)
5. [Frontend Integration Guide](#frontend-integration-guide)
6. [Testing Documentation](#testing-documentation)
7. [Error Handling](#error-handling)
8. [Security Implementation](#security-implementation)

---

## System Overview

### Architecture
- **Backend:** Node.js + TypeScript + Express.js
- **Database:** PostgreSQL with foreign key constraints
- **Authentication:** JWT tokens with role-based access control
- **File Storage:** Local file system with structured paths
- **API Version:** v1 (http://localhost:5000/api/v1)

### User Roles
| Role | Description | Access Level |
|------|-------------|--------------|
| `STUDENT` | Students who can submit grievances | Limited access to own data |
| `DEPT_ADMIN` | Department administrators (Academic/Exam) | Department-specific grievances |
| `CAMPUS_ADMIN` | Campus administrators | Campus-wide grievances |
| `SUPER_ADMIN` | System administrators | Full system access |

### Key Features
- **Student Grievance Submission** with file attachments
- **Multi-level Admin Hierarchy** (Department → Campus → Super Admin)
- **Real-time Tracking** system with status updates
- **Role-based Dashboard** with statistics
- **Secure File Management** with validation
- **Comprehensive Audit Logging**

---

## Authentication & Authorization

### Student Authentication Flow
```typescript
// 1. Check Roll Number Existence
GET /api/v1/users/auth/rollNumber-exist/{rollNumber}

// 2. Verify Partial Email
GET /api/v1/users/auth/verify-partial-email/{rollNumber}/{partialEmail}

// 3. Student Login (First time sets password)
POST /api/v1/users/auth/login
{
  "rollNumber": "CS2025001",
  "password": "userPassword123" // Optional for first login
}

// 4. Set Password (First time users)
POST /api/v1/users/auth/set-password
{
  "rollNumber": "CS2025001",
  "newPassword": "userPassword123"
}
```

### Admin Authentication Flow
```typescript
// 1. Admin Login
POST /api/v1/admin/auth/login
{
  "email": "admin@dseu.ac.in",
  "password": "admin123"
}

// 2. Set/Change Admin Password
POST /api/v1/admin/auth/set-password
{
  "email": "admin@dseu.ac.in",
  "newPassword": "newPassword123"
}
```

### JWT Token Usage
```typescript
// Headers for authenticated requests
{
  "Authorization": "Bearer {jwt_token}",
  "Content-Type": "application/json"
}
```

---

## Database Schema

### Core Tables Structure

#### 1. CampusInfo
```sql
CREATE TABLE CampusInfo (
    CampusId SERIAL PRIMARY KEY,
    CampusCode VARCHAR(50) UNIQUE NOT NULL,
    CampusName VARCHAR(255) NOT NULL,
    CreatedAt TIMESTAMP DEFAULT NOW(),
    UpdatedAt TIMESTAMP DEFAULT NOW()
);
```

#### 2. PersonalInfo (Students)
```sql
CREATE TABLE PersonalInfo (
    Id SERIAL,
    RollNo VARCHAR(50) PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    Email VARCHAR(255) NOT NULL,
    Phone VARCHAR(20),
    Password VARCHAR(255),
    IsVerified BOOLEAN DEFAULT FALSE,
    AdmissionYear INTEGER,
    Gender VARCHAR(10),
    CampusId INTEGER NOT NULL,
    CreatedAt TIMESTAMP DEFAULT NOW(),
    UpdatedAt TIMESTAMP DEFAULT NOW()
);
```

#### 3. Admin
```sql
CREATE TABLE Admin (
    ID SERIAL,
    AdminId VARCHAR(50) PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    Email VARCHAR(255) NOT NULL,
    Phone VARCHAR(20),
    Password VARCHAR(255),
    Role VARCHAR(50) CHECK (Role IN ('DEPT_ADMIN', 'CAMPUS_ADMIN', 'SUPER_ADMIN')),
    Department VARCHAR(20) CHECK (Department IN ('ACADEMIC', 'EXAM', 'CAMPUS', 'SYSTEM')),
    IsVerified BOOLEAN DEFAULT FALSE,
    IsActive BOOLEAN DEFAULT TRUE,
    LastLogin TIMESTAMP,
    CreatedAt TIMESTAMP DEFAULT NOW(),
    UpdatedAt TIMESTAMP DEFAULT NOW(),
    CampusId INTEGER
);
```

#### 4. IssueList (Grievance Categories)
```sql
CREATE TABLE IssueList (
    Id SERIAL PRIMARY KEY,
    IssueCode INTEGER UNIQUE NOT NULL,
    IssueTitle TEXT NOT NULL,
    RequiredAttachments TEXT[], -- Array of required attachment types
    IssueLevel VARCHAR(20) CHECK (IssueLevel IN ('CAMPUS_LEVEL', 'UNIVERSITY_LEVEL')),
    Category VARCHAR(20) CHECK (Category IN ('ACADEMIC', 'EXAM', 'OTHER')),
    IsActive BOOLEAN DEFAULT TRUE,
    CreatedAt TIMESTAMP DEFAULT NOW(),
    UpdatedAt TIMESTAMP DEFAULT NOW()
);
```

#### 5. Grievance
```sql
CREATE TABLE Grievance (
   Id SERIAL PRIMARY KEY,
   GrievanceId VARCHAR(50) UNIQUE NOT NULL, -- Format: GRV-YYYY-NNNNNN
   RollNo VARCHAR(50) NOT NULL,
   CampusId INTEGER NOT NULL,
   IssueCode INTEGER NOT NULL,
   Subject VARCHAR(255) NOT NULL,
   Description TEXT NOT NULL,
   HasAttachments BOOLEAN DEFAULT FALSE,
   CreatedAt TIMESTAMP DEFAULT NOW(),
   UpdatedAt TIMESTAMP DEFAULT NOW()
);
```

#### 6. Tracking (Status Updates)
```sql
CREATE TABLE Tracking (
    Id SERIAL PRIMARY KEY,
    GrievanceId VARCHAR(50) NOT NULL,
    ResponseText TEXT NOT NULL,
    AdminStatus VARCHAR(20) CHECK (AdminStatus IN ('NEW', 'PENDING', 'REDIRECTED', 'RESOLVED', 'REJECTED')),
    ResponseBy VARCHAR(50),
    ResponseAt TIMESTAMP DEFAULT NOW(),
    RedirectTo VARCHAR(50),
    RedirectReason TEXT
);
```

#### 7. Attachment
```sql
CREATE TABLE Attachment (
    Id SERIAL PRIMARY KEY,
    GrievanceId VARCHAR(50) NOT NULL,
    FileName VARCHAR(255) NOT NULL,
    FilePath TEXT NOT NULL,
    MimeType VARCHAR(100) NOT NULL,
    FileSize INTEGER NOT NULL,
    UploadedAt TIMESTAMP DEFAULT NOW(),
    UploadedBy VARCHAR(50) NOT NULL
);
```

---

## API Endpoints

### 🔐 Authentication APIs

#### Student Authentication
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `GET` | `/users/auth/rollNumber-exist/{rollNumber}` | Check if roll number exists | None |
| `GET` | `/users/auth/verify-partial-email/{rollNumber}/{email}` | Verify partial email | None |
| `POST` | `/users/auth/login` | Student login | None |
| `POST` | `/users/auth/set-password` | Set student password | None |

#### Admin Authentication
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `GET` | `/admin/migrate` | Database migration status | None |
| `POST` | `/admin/auth/login` | Admin login | None |
| `POST` | `/admin/auth/set-password` | Set admin password | None |
| `GET` | `/admin/profile` | Get admin profile | Admin JWT |
| `GET` | `/admin/dashboard` | Get admin dashboard | Admin JWT |

### 📝 Grievance Management APIs

#### Core Grievance Operations
| Method | Endpoint | Description | Authentication | Role Access |
|--------|----------|-------------|----------------|-------------|
| `POST` | `/grievances` | Create new grievance | Student JWT | Student only |
| `GET` | `/grievances/{id}` | Get specific grievance | User/Admin JWT | Own data / Admin |
| `GET` | `/grievances` | Get grievances list | User/Admin JWT | Filtered by role |
| `PUT` | `/grievances/{id}` | Update grievance metadata | Admin JWT | Admin only |
| `DELETE` | `/grievances/{id}` | Soft delete grievance | Admin JWT | Admin only |

#### Student-Specific Operations
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `GET` | `/grievances/my-grievances` | Get user's grievances | Student JWT |
| `GET` | `/grievances/by-rollno/{rollno}` | Get grievances by roll number | Student JWT |

#### Search Operations
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `GET` | `/grievances/search/{issue_id}` | Search by issue ID | User/Admin JWT |
| `GET` | `/grievances/issue/{issue_id}` | Get by issue ID | User/Admin JWT |
| `GET` | `/grievances/grievance/{grievanceId}` | Get by grievance ID | User/Admin JWT |

#### Admin Response Operations
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `POST` | `/grievances/{id}/response` | Add admin response | Admin JWT |
| `PUT` | `/grievances/{id}/redirect` | Redirect grievance | Admin JWT |
| `PUT` | `/grievances/{id}/student-status` | Update student status | Admin JWT |

### 🏛️ Admin Role-Specific APIs

#### Department Admin (`DEPT_ADMIN`)
| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| `GET` | `/dept-admin/grievances` | Get department grievances | `academic`, `exam`, `campus`, `superadmin` |
| `POST` | `/dept-admin/grievances/{id}/response` | Add response | `academic`, `exam`, `campus`, `superadmin` |
| `PUT` | `/dept-admin/grievances/{id}/reject` | Reject grievance | `academic`, `exam`, `campus`, `superadmin` |
| `PUT` | `/dept-admin/grievances/{id}/redirect` | Redirect grievance | `academic`, `exam`, `campus`, `superadmin` |
| `PUT` | `/dept-admin/grievances/{id}/status` | Update status | `academic`, `exam`, `campus`, `superadmin` |
| `GET` | `/dept-admin/stats` | Department statistics | `academic`, `exam`, `campus`, `superadmin` |

#### Campus Admin (`CAMPUS_ADMIN`)
| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| `GET` | `/campus-admin/grievances` | Get campus grievances | `campus` |
| `PATCH` | `/campus-admin/grievances/{id}/status` | Update grievance status | `campus` |
| `POST` | `/campus-admin/grievances/{id}/redirect` | Redirect to department | `campus` |
| `POST` | `/campus-admin/grievances/{id}/resolve` | Resolve grievance | `campus` |
| `GET` | `/campus-admin/dashboard` | Campus dashboard | `campus` |

#### Super Admin (`SUPER_ADMIN`)
| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| `POST` | `/super-admin/admins` | Create admin | `superadmin` |
| `GET` | `/super-admin/admins` | Get all admins | `superadmin` |
| `GET` | `/super-admin/admins/campus/{campusId}` | Get campus admins | `superadmin` |
| `POST` | `/super-admin/admins/assign-campus` | Assign campus to admin | `superadmin` |
| `PUT` | `/super-admin/admins/{adminId}` | Update admin | `superadmin` |
| `DELETE` | `/super-admin/admins/{adminId}` | Delete admin | `superadmin` |
| `GET` | `/super-admin/stats/campus-admin` | Campus admin stats | `superadmin` |
| `GET` | `/super-admin/campus-issues` | All campus issues | `superadmin` |
| `GET` | `/super-admin/department-issues` | All department issues | `superadmin` |
| `GET` | `/super-admin/all-issues` | All system issues | Multiple roles |
| `GET` | `/super-admin/new-grievances` | New grievances | Multiple roles |
| `GET` | `/super-admin/audit-logs` | Admin audit logs | `superadmin` |

### 📊 Tracking APIs
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `POST` | `/tracking` | Create tracking entry | Admin JWT |
| `GET` | `/tracking/{id}` | Get tracking history | Admin JWT |
| `GET` | `/tracking/{id}/status` | Get current status | Admin JWT |

### 📎 Attachment APIs
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `POST` | `/attachments/upload` | Upload file | User/Admin JWT |
| `GET` | `/attachments/{id}` | Download file | User/Admin JWT |
| `DELETE` | `/attachments/{id}` | Delete file | User/Admin JWT |
| `GET` | `/attachments/grievance/{grievanceId}` | Get grievance attachments | User/Admin JWT |

### 📋 Issue List APIs
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `GET` | `/issues` | Get active issue categories | None |
| `GET` | `/issues/{code}` | Get specific issue | None |
| `POST` | `/issues` | Create issue category | Admin JWT |
| `PUT` | `/issues/{code}` | Update issue category | Admin JWT |
| `DELETE` | `/issues/{code}` | Delete issue category | Admin JWT |

---

## Frontend Integration Guide

### 1. Authentication Implementation

#### Student Login Component
```typescript
interface StudentLoginData {
  rollNumber: string;
  password?: string; // Optional for first-time login
}

interface StudentLoginResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    rollno: string;
    name: string;
    email: string;
    campusId: number;
  };
  needsPasswordSetup?: boolean;
}

// API Call Example
const loginStudent = async (data: StudentLoginData): Promise<StudentLoginResponse> => {
  const response = await fetch('/api/v1/users/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
};
```

#### Admin Login Component
```typescript
interface AdminLoginData {
  email: string;
  password: string;
}

interface AdminLoginResponse {
  success: boolean;
  message: string;
  token?: string;
  admin?: {
    id: string;
    name: string;
    email: string;
    role: 'DEPT_ADMIN' | 'CAMPUS_ADMIN' | 'SUPER_ADMIN';
    campusId: number | null;
  };
}

// API Call Example
const loginAdmin = async (data: AdminLoginData): Promise<AdminLoginResponse> => {
  const response = await fetch('/api/v1/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
};
```

### 2. Grievance Management

#### Create Grievance Form
```typescript
interface CreateGrievanceData {
  issueCode: number;
  subject: string;
  description: string;
  hasAttachments?: boolean;
}

interface GrievanceResponse {
  success: boolean;
  message: string;
  data?: {
    grievanceId: string;
    id: number;
    rollno: string;
    campusId: number;
    issueCode: number;
    subject: string;
    description: string;
    hasAttachments: boolean;
    createdAt: string;
    updatedAt: string;
  };
}

// API Call Example
const createGrievance = async (data: CreateGrievanceData, token: string): Promise<GrievanceResponse> => {
  const response = await fetch('/api/v1/grievances', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  return response.json();
};
```

#### Grievance List Component
```typescript
interface GetGrievancesQuery {
  page?: number;
  limit?: number;
  rollno?: string; // Admin only
  issueCode?: number;
  campusId?: number;
  sortBy?: 'createdAt' | 'updatedAt' | 'subject';
  sortOrder?: 'ASC' | 'DESC';
}

interface PaginatedGrievancesResponse {
  success: boolean;
  message: string;
  data?: {
    grievances: Grievance[];
    pagination: {
      current_page: number;
      per_page: number;
      total_records: number;
      total_pages: number;
    };
  };
}

// API Call Example
const getGrievances = async (query: GetGrievancesQuery, token: string): Promise<PaginatedGrievancesResponse> => {
  const queryString = new URLSearchParams(query as Record<string, string>).toString();
  const response = await fetch(`/api/v1/grievances?${queryString}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};
```

### 3. Admin Dashboard Implementation

#### Admin Dashboard Data
```typescript
interface AdminDashboardData {
  adminInfo: {
    AdminId: string;
    Name: string;
    Email: string;
    Role: string;
    CampusId: number | null;
    Department: string | null;
    IsActive: boolean;
  };
  statistics: {
    totalUsers: number;
    totalStudents: number;
    recentLogins: any[];
  };
  recentActivities: any[];
  systemStatus: {
    status: string;
    lastUpdated: string;
  };
}

// API Call Example
const getAdminDashboard = async (token: string): Promise<{success: boolean, data: AdminDashboardData}> => {
  const response = await fetch('/api/v1/admin/dashboard', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};
```

### 4. File Upload Implementation

#### File Upload Component
```typescript
interface FileUploadData {
  grievanceId: string;
  file: File;
}

interface FileUploadResponse {
  success: boolean;
  message: string;
  data?: {
    id: number;
    grievanceId: string;
    fileName: string;
    filePath: string;
    mimeType: string;
    fileSize: number;
    uploadedAt: string;
  };
}

// API Call Example
const uploadFile = async (data: FileUploadData, token: string): Promise<FileUploadResponse> => {
  const formData = new FormData();
  formData.append('grievanceId', data.grievanceId);
  formData.append('file', data.file);

  const response = await fetch('/api/v1/attachments/upload', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  return response.json();
};
```

### 5. Issue Categories Management

#### Issue List Component
```typescript
interface IssueCategory {
  id: number;
  issueCode: number;
  issueTitle: string;
  requiredAttachments: string[];
  issueLevel: 'CAMPUS_LEVEL' | 'UNIVERSITY_LEVEL';
  category: 'ACADEMIC' | 'EXAM' | 'OTHER';
  isActive: boolean;
}

// API Call Example
const getIssueCategories = async (): Promise<{success: boolean, data: IssueCategory[]}> => {
  const response = await fetch('/api/v1/issues');
  return response.json();
};
```

---

## Testing Documentation

### Available Test Collections
1. **`Admin_API_Updated.postman_collection.json`** - Complete admin API testing
2. **`Auth-Grievance-API.postman_collection.json`** - Combined auth and grievance testing
3. **`Attachment_API.postman_collection.json`** - File upload/download testing
4. **`Tracking_API_Updated.postman_collection.json`** - Tracking system testing
5. **`IssueList_API_Updated.postman_collection.json`** - Issue categories testing

### Test Scripts
- **`comprehensive-admin-test.js`** - Complete admin API validation
- **`test-admin-postman.ps1`** - PowerShell testing script
- **`test-admin-api.js`** - Node.js admin testing

### Running Tests
```bash
# Start the server
npm start

# Run comprehensive admin tests
node comprehensive-admin-test.js

# Run PowerShell tests
.\test-admin-postman.ps1
```

---

## Error Handling

### Standard Error Response Format
```typescript
interface ErrorResponse {
  success: false;
  message: string;
  status?: number;
  error?: string;
  details?: any;
}
```

### HTTP Status Codes
| Code | Description | Usage |
|------|-------------|-------|
| `200` | Success | Successful operation |
| `201` | Created | Resource created successfully |
| `400` | Bad Request | Invalid input data |
| `401` | Unauthorized | Authentication required/invalid |
| `403` | Forbidden | Insufficient permissions |
| `404` | Not Found | Resource not found |
| `409` | Conflict | Duplicate resource |
| `422` | Unprocessable Entity | Validation errors |
| `500` | Internal Server Error | Server error |

### Common Error Scenarios
```typescript
// Authentication Errors
{
  "success": false,
  "message": "Invalid email or password",
  "status": 401
}

// Authorization Errors
{
  "success": false,
  "message": "Admin privileges required",
  "status": 403
}

// Validation Errors
{
  "success": false,
  "message": "Validation failed",
  "status": 422,
  "details": {
    "errors": [
      {
        "field": "email",
        "message": "Valid email is required"
      }
    ]
  }
}
```

---

## Security Implementation

### JWT Token Structure
```typescript
interface JWTPayload {
  // Student Token
  rollNumber?: string;
  email?: string;
  role?: 'STUDENT';
  
  // Admin Token
  adminId?: string;
  email?: string;
  role?: 'DEPT_ADMIN' | 'CAMPUS_ADMIN' | 'SUPER_ADMIN';
  name?: string;
  campusId?: number;
  
  iat: number; // Issued at
  exp: number; // Expires at (24 hours)
}
```

### Password Security
- **Hashing:** bcrypt with salt rounds
- **Requirements:** Minimum 8 characters
- **Admin Passwords:** Stored securely, can be reset by super admin

### File Upload Security
- **Allowed Types:** PDF, DOC, DOCX, JPG, PNG
- **File Size:** Maximum 10MB per file
- **Path Validation:** Secure file path generation
- **Access Control:** Role-based file access

### API Rate Limiting
- **Admin Actions:** Limited to prevent abuse
- **File Uploads:** Restricted by user role
- **Authentication:** Retry limits on failed attempts

---

## Environment Configuration

### Required Environment Variables
```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/grievance_portal
DB_HOST=localhost
DB_PORT=5432
DB_NAME=grievance_portal
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5000
NODE_ENV=development

# File Upload Configuration
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# Email Configuration (if needed)
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_USER=your_email@domain.com
SMTP_PASS=your_email_password
```

---

## Production Deployment Checklist

### ✅ Security
- [ ] Change default admin credentials
- [ ] Set strong JWT secret
- [ ] Configure HTTPS
- [ ] Set up CORS properly
- [ ] Implement rate limiting
- [ ] Enable audit logging

### ✅ Database
- [ ] Set up production database
- [ ] Run database migrations
- [ ] Set up database backups
- [ ] Configure connection pooling
- [ ] Set up monitoring

### ✅ File Storage
- [ ] Configure secure file storage
- [ ] Set up file backup
- [ ] Implement virus scanning
- [ ] Set proper file permissions

### ✅ Monitoring
- [ ] Set up error tracking
- [ ] Configure performance monitoring
- [ ] Set up logging system
- [ ] Configure health checks

---

## Support & Maintenance

### Contact Information
- **Technical Lead:** [Your Name]
- **Documentation:** This file and Postman collections
- **API Testing:** Use provided Postman collections
- **Issue Tracking:** GitHub repository issues

### Version History
- **v1.0.0** - Initial release with complete API functionality
- **Last Updated:** September 1, 2025

### Additional Resources
- **Postman Collections:** Available in `/postman/` directory
- **Database Schema:** See `Database/init.sql`
- **Test Scripts:** Multiple testing scripts available
- **API Testing Results:** See `ADMIN_API_TESTING_COMPLETE.md`

---

**This documentation provides everything needed for frontend integration. All APIs are tested and production-ready. Refer to the Postman collections for detailed API testing examples.**
