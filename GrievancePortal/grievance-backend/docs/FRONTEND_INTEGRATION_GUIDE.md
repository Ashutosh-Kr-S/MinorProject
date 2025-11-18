# Frontend Integration Guide - DSEU Grievance Portal

## Quick Start Guide for Frontend Developers

### 🚀 Getting Started

#### Base URL
```typescript
const API_BASE_URL = 'http://localhost:5000/api/v1';
// Production: 'https://your-domain.com/api/v1'
```

#### Authentication Header
```typescript
const getAuthHeaders = (token: string) => ({
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
});
```

---

## 🔐 Authentication Implementation

### 1. Student Authentication

#### Check Roll Number Existence
```typescript
interface RollNumberCheckResponse {
  exists: boolean;
  message: string;
}

const checkRollNumber = async (rollNumber: string): Promise<RollNumberCheckResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/auth/rollNumber-exist/${rollNumber}`);
    return await response.json();
  } catch (error) {
    return { exists: false, message: 'Network error' };
  }
};

// Usage in React component
const handleRollNumberCheck = async (rollNumber: string) => {
  const result = await checkRollNumber(rollNumber);
  if (result.exists) {
    setStep('email-verification');
  } else {
    setError('Roll number not found');
  }
};
```

#### Verify Partial Email
```typescript
interface EmailVerificationResponse {
  isValid: boolean;
  message: string;
  partialEmail?: string;
}

const verifyPartialEmail = async (rollNumber: string, partialEmail: string): Promise<EmailVerificationResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/auth/verify-partial-email/${rollNumber}/${partialEmail}`);
    return await response.json();
  } catch (error) {
    return { isValid: false, message: 'Network error' };
  }
};

// Usage example
const handleEmailVerification = async (rollNumber: string, email: string) => {
  const result = await verifyPartialEmail(rollNumber, email);
  if (result.isValid) {
    setStep('login');
  } else {
    setError('Email verification failed');
  }
};
```

#### Student Login
```typescript
interface StudentLoginRequest {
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

const studentLogin = async (data: StudentLoginRequest): Promise<StudentLoginResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};

// React component example
const StudentLoginForm: React.FC = () => {
  const [formData, setFormData] = useState({ rollNumber: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await studentLogin(formData);
    
    if (result.success && result.token) {
      localStorage.setItem('studentToken', result.token);
      localStorage.setItem('userData', JSON.stringify(result.user));
      navigate('/dashboard');
    } else if (result.needsPasswordSetup) {
      navigate('/set-password');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input 
        type="text" 
        placeholder="Roll Number" 
        value={formData.rollNumber}
        onChange={(e) => setFormData({...formData, rollNumber: e.target.value})}
        required 
      />
      <input 
        type="password" 
        placeholder="Password" 
        value={formData.password}
        onChange={(e) => setFormData({...formData, password: e.target.value})}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};
```

#### Set Password (First-time users)
```typescript
interface SetPasswordRequest {
  rollNumber: string;
  newPassword: string;
}

interface SetPasswordResponse {
  success: boolean;
  message: string;
}

const setStudentPassword = async (data: SetPasswordRequest): Promise<SetPasswordResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/auth/set-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};
```

### 2. Admin Authentication

#### Admin Login Component
```typescript
interface AdminLoginRequest {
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

const adminLogin = async (data: AdminLoginRequest): Promise<AdminLoginResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};

// React component
const AdminLoginForm: React.FC = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await adminLogin(credentials);
    
    if (result.success && result.token) {
      localStorage.setItem('adminToken', result.token);
      localStorage.setItem('adminData', JSON.stringify(result.admin));
      navigate('/admin/dashboard');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input 
        type="email" 
        placeholder="Admin Email" 
        value={credentials.email}
        onChange={(e) => setCredentials({...credentials, email: e.target.value})}
        required 
      />
      <input 
        type="password" 
        placeholder="Password" 
        value={credentials.password}
        onChange={(e) => setCredentials({...credentials, password: e.target.value})}
        required 
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Admin Login'}
      </button>
    </form>
  );
};
```

---

## 📝 Grievance Management

### 1. Get Issue Categories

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

const getIssueCategories = async (): Promise<{success: boolean, data: IssueCategory[]}> => {
  try {
    const response = await fetch(`${API_BASE_URL}/issues`);
    return await response.json();
  } catch (error) {
    return { success: false, data: [] };
  }
};

// React component
const IssueCategorySelect: React.FC<{onSelect: (category: IssueCategory) => void}> = ({ onSelect }) => {
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      const result = await getIssueCategories();
      if (result.success) {
        setCategories(result.data);
      }
      setLoading(false);
    };

    fetchCategories();
  }, []);

  if (loading) return <div>Loading categories...</div>;

  return (
    <select onChange={(e) => {
      const category = categories.find(c => c.issueCode === parseInt(e.target.value));
      if (category) onSelect(category);
    }}>
      <option value="">Select Issue Category</option>
      {categories.map(category => (
        <option key={category.issueCode} value={category.issueCode}>
          {category.issueTitle} ({category.category})
        </option>
      ))}
    </select>
  );
};
```

### 2. Create Grievance

```typescript
interface CreateGrievanceRequest {
  issueCode: number;
  subject: string;
  description: string;
  hasAttachments?: boolean;
}

interface GrievanceData {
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
}

interface CreateGrievanceResponse {
  success: boolean;
  message: string;
  data?: GrievanceData;
}

const createGrievance = async (data: CreateGrievanceRequest, token: string): Promise<CreateGrievanceResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/grievances`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};

// React component
const CreateGrievanceForm: React.FC = () => {
  const [formData, setFormData] = useState({
    issueCode: 0,
    subject: '',
    description: '',
    hasAttachments: false
  });
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem('studentToken');
    if (!token) {
      setError('Please login first');
      return;
    }

    const result = await createGrievance(formData, token);
    
    if (result.success && result.data) {
      alert(`Grievance created successfully! ID: ${result.data.grievanceId}`);
      navigate('/my-grievances');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <IssueCategorySelect onSelect={(category) => {
        setSelectedCategory(category);
        setFormData({...formData, issueCode: category.issueCode});
      }} />
      
      <input 
        type="text" 
        placeholder="Subject" 
        value={formData.subject}
        onChange={(e) => setFormData({...formData, subject: e.target.value})}
        required 
      />
      
      <textarea 
        placeholder="Description" 
        value={formData.description}
        onChange={(e) => setFormData({...formData, description: e.target.value})}
        rows={5}
        required 
      />
      
      <label>
        <input 
          type="checkbox" 
          checked={formData.hasAttachments}
          onChange={(e) => setFormData({...formData, hasAttachments: e.target.checked})}
        />
        I have attachments to upload
      </label>

      {selectedCategory && selectedCategory.requiredAttachments.length > 0 && (
        <div>
          <p>Required attachments for this category:</p>
          <ul>
            {selectedCategory.requiredAttachments.map((attachment, index) => (
              <li key={index}>{attachment}</li>
            ))}
          </ul>
        </div>
      )}

      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Submit Grievance'}
      </button>
    </form>
  );
};
```

### 3. Get Grievances List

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

interface PaginationInfo {
  current_page: number;
  per_page: number;
  total_records: number;
  total_pages: number;
}

interface PaginatedGrievancesResponse {
  success: boolean;
  message: string;
  data?: {
    grievances: GrievanceData[];
    pagination: PaginationInfo;
  };
}

const getGrievances = async (query: GetGrievancesQuery = {}, token: string): Promise<PaginatedGrievancesResponse> => {
  try {
    const queryString = new URLSearchParams(
      Object.entries(query)
        .filter(([_, v]) => v !== undefined)
        .map(([k, v]) => [k, String(v)])
    ).toString();
    
    const response = await fetch(`${API_BASE_URL}/grievances?${queryString}`, {
      headers: getAuthHeaders(token)
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};

// React component for grievance list
const GrievanceList: React.FC = () => {
  const [grievances, setGrievances] = useState<GrievanceData[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchGrievances = async (page: number = 1) => {
    setLoading(true);
    const token = localStorage.getItem('studentToken') || localStorage.getItem('adminToken');
    
    if (!token) {
      setError('Please login first');
      return;
    }

    const result = await getGrievances({ page, limit: 10 }, token);
    
    if (result.success && result.data) {
      setGrievances(result.data.grievances);
      setPagination(result.data.pagination);
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchGrievances(currentPage);
  }, [currentPage]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  if (loading) return <div>Loading grievances...</div>;

  return (
    <div>
      <h2>Grievances</h2>
      
      {grievances.length === 0 ? (
        <p>No grievances found.</p>
      ) : (
        <>
          <div className="grievance-list">
            {grievances.map(grievance => (
              <div key={grievance.id} className="grievance-card">
                <h3>{grievance.subject}</h3>
                <p><strong>ID:</strong> {grievance.grievanceId}</p>
                <p><strong>Issue Code:</strong> {grievance.issueCode}</p>
                <p><strong>Description:</strong> {grievance.description}</p>
                <p><strong>Created:</strong> {new Date(grievance.createdAt).toLocaleDateString()}</p>
                {grievance.hasAttachments && <span className="badge">Has Attachments</span>}
              </div>
            ))}
          </div>

          {pagination && pagination.total_pages > 1 && (
            <div className="pagination">
              <button 
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Previous
              </button>
              
              <span>Page {currentPage} of {pagination.total_pages}</span>
              
              <button 
                disabled={currentPage === pagination.total_pages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
```

### 4. Get My Grievances (Student)

```typescript
const getMyGrievances = async (token: string): Promise<PaginatedGrievancesResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/grievances/my-grievances`, {
      headers: getAuthHeaders(token)
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};

// React component
const MyGrievances: React.FC = () => {
  const [grievances, setGrievances] = useState<GrievanceData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyGrievances = async () => {
      const token = localStorage.getItem('studentToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const result = await getMyGrievances(token);
      if (result.success && result.data) {
        setGrievances(result.data.grievances);
      }
      setLoading(false);
    };

    fetchMyGrievances();
  }, []);

  if (loading) return <div>Loading your grievances...</div>;

  return (
    <div>
      <h2>My Grievances</h2>
      {grievances.length === 0 ? (
        <p>You haven't submitted any grievances yet.</p>
      ) : (
        <div className="my-grievances">
          {grievances.map(grievance => (
            <div key={grievance.id} className="grievance-item">
              <h3>{grievance.subject}</h3>
              <p><strong>Grievance ID:</strong> {grievance.grievanceId}</p>
              <p><strong>Status:</strong> <span className="status">Submitted</span></p>
              <p><strong>Submitted:</strong> {new Date(grievance.createdAt).toLocaleDateString()}</p>
              <button onClick={() => navigate(`/grievance/${grievance.id}`)}>
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
```

---

## 🏛️ Admin Dashboard Implementation

### 1. Admin Dashboard Data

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

const getAdminDashboard = async (token: string): Promise<{success: boolean, data?: AdminDashboardData}> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
      headers: getAuthHeaders(token)
    });
    return await response.json();
  } catch (error) {
    return { success: false };
  }
};

// React component
const AdminDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        navigate('/admin/login');
        return;
      }

      const result = await getAdminDashboard(token);
      if (result.success && result.data) {
        setDashboardData(result.data);
      }
      setLoading(false);
    };

    fetchDashboard();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (!dashboardData) return <div>Failed to load dashboard data.</div>;

  return (
    <div className="admin-dashboard">
      <header>
        <h1>Admin Dashboard</h1>
        <div className="admin-info">
          <p><strong>Welcome, {dashboardData.adminInfo.Name}</strong></p>
          <p>Role: {dashboardData.adminInfo.Role}</p>
          {dashboardData.adminInfo.Department && (
            <p>Department: {dashboardData.adminInfo.Department}</p>
          )}
        </div>
      </header>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-number">{dashboardData.statistics.totalUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Total Students</h3>
          <p className="stat-number">{dashboardData.statistics.totalStudents}</p>
        </div>
        <div className="stat-card">
          <h3>System Status</h3>
          <p className={`status ${dashboardData.systemStatus.status}`}>
            {dashboardData.systemStatus.status.toUpperCase()}
          </p>
        </div>
      </div>

      <div className="recent-activities">
        <h3>Recent Activities</h3>
        {dashboardData.recentActivities.length === 0 ? (
          <p>No recent activities.</p>
        ) : (
          <ul>
            {dashboardData.recentActivities.map((activity, index) => (
              <li key={index}>{activity}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
```

### 2. Department Admin Grievances

```typescript
const getDepartmentGrievances = async (token: string): Promise<{success: boolean, data?: GrievanceData[]}> => {
  try {
    const response = await fetch(`${API_BASE_URL}/dept-admin/grievances`, {
      headers: getAuthHeaders(token)
    });
    return await response.json();
  } catch (error) {
    return { success: false };
  }
};

// Add response to grievance
const addGrievanceResponse = async (grievanceId: string, responseText: string, token: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/dept-admin/grievances/${grievanceId}/response`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify({ responseText })
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};

// React component for department admin
const DepartmentAdminGrievances: React.FC = () => {
  const [grievances, setGrievances] = useState<GrievanceData[]>([]);
  const [selectedGrievance, setSelectedGrievance] = useState<GrievanceData | null>(null);
  const [responseText, setResponseText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGrievances = async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const result = await getDepartmentGrievances(token);
      if (result.success && result.data) {
        setGrievances(result.data);
      }
      setLoading(false);
    };

    fetchGrievances();
  }, []);

  const handleAddResponse = async () => {
    if (!selectedGrievance || !responseText.trim()) return;

    const token = localStorage.getItem('adminToken');
    if (!token) return;

    const result = await addGrievanceResponse(selectedGrievance.grievanceId, responseText, token);
    if (result.success) {
      alert('Response added successfully!');
      setResponseText('');
      setSelectedGrievance(null);
      // Refresh grievances list
      window.location.reload();
    }
  };

  if (loading) return <div>Loading grievances...</div>;

  return (
    <div className="dept-admin-grievances">
      <h2>Department Grievances</h2>
      
      <div className="grievances-grid">
        {grievances.map(grievance => (
          <div key={grievance.id} className="grievance-card">
            <h3>{grievance.subject}</h3>
            <p><strong>ID:</strong> {grievance.grievanceId}</p>
            <p><strong>Student:</strong> {grievance.rollno}</p>
            <p><strong>Created:</strong> {new Date(grievance.createdAt).toLocaleDateString()}</p>
            <p>{grievance.description}</p>
            
            <button onClick={() => setSelectedGrievance(grievance)}>
              Add Response
            </button>
          </div>
        ))}
      </div>

      {selectedGrievance && (
        <div className="response-modal">
          <div className="modal-content">
            <h3>Add Response to: {selectedGrievance.subject}</h3>
            <textarea
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Enter your response..."
              rows={4}
            />
            <div className="modal-actions">
              <button onClick={handleAddResponse}>Add Response</button>
              <button onClick={() => setSelectedGrievance(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

## 📎 File Upload Implementation

### 1. File Upload Component

```typescript
interface FileUploadProps {
  grievanceId: string;
  onUploadComplete: (fileData: any) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ grievanceId, onUploadComplete }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
  const maxFileSize = 10 * 1024 * 1024; // 10MB

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (!file) return;

    if (!allowedTypes.includes(file.type)) {
      alert('Only PDF, DOC, DOCX, JPG, and PNG files are allowed.');
      return;
    }

    if (file.size > maxFileSize) {
      alert('File size must be less than 10MB.');
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    const token = localStorage.getItem('studentToken');
    
    const formData = new FormData();
    formData.append('grievanceId', grievanceId);
    formData.append('file', selectedFile);

    try {
      const xhr = new XMLHttpRequest();
      
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setUploadProgress((e.loaded / e.total) * 100);
        }
      };

      const uploadPromise = new Promise((resolve, reject) => {
        xhr.onload = () => resolve(xhr.response);
        xhr.onerror = () => reject(new Error('Upload failed'));
        
        xhr.open('POST', `${API_BASE_URL}/attachments/upload`);
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.send(formData);
      });

      const response = await uploadPromise;
      const result = JSON.parse(response as string);
      
      if (result.success) {
        onUploadComplete(result.data);
        setSelectedFile(null);
        setUploadProgress(0);
        alert('File uploaded successfully!');
      } else {
        alert('Upload failed: ' + result.message);
      }
    } catch (error) {
      alert('Upload failed: Network error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="file-upload">
      <input
        type="file"
        onChange={handleFileSelect}
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
      />
      
      {selectedFile && (
        <div className="file-info">
          <p><strong>Selected:</strong> {selectedFile.name}</p>
          <p><strong>Size:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
        </div>
      )}

      {uploading && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <p>{uploadProgress.toFixed(0)}% uploaded</p>
        </div>
      )}

      <button 
        onClick={handleUpload}
        disabled={!selectedFile || uploading}
      >
        {uploading ? 'Uploading...' : 'Upload File'}
      </button>
    </div>
  );
};
```

### 2. Get Grievance Attachments

```typescript
interface AttachmentData {
  id: number;
  grievanceId: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
}

const getGrievanceAttachments = async (grievanceId: string, token: string): Promise<{success: boolean, data?: AttachmentData[]}> => {
  try {
    const response = await fetch(`${API_BASE_URL}/attachments/grievance/${grievanceId}`, {
      headers: getAuthHeaders(token)
    });
    return await response.json();
  } catch (error) {
    return { success: false };
  }
};

// Download file
const downloadAttachment = async (attachmentId: number, token: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/attachments/${attachmentId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = ''; // Browser will use filename from response
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    }
  } catch (error) {
    alert('Download failed');
  }
};
```

---

## 🔒 Authentication Context (React)

### 1. Auth Context Implementation

```typescript
interface User {
  rollno?: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'DEPT_ADMIN' | 'CAMPUS_ADMIN' | 'SUPER_ADMIN';
  campusId?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (userData: User, authToken: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Check for stored authentication
    const storedToken = localStorage.getItem('studentToken') || localStorage.getItem('adminToken');
    const storedUser = localStorage.getItem('userData') || localStorage.getItem('adminData');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (userData: User, authToken: string) => {
    setUser(userData);
    setToken(authToken);
    
    if (userData.role === 'STUDENT') {
      localStorage.setItem('studentToken', authToken);
      localStorage.setItem('userData', JSON.stringify(userData));
    } else {
      localStorage.setItem('adminToken', authToken);
      localStorage.setItem('adminData', JSON.stringify(userData));
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('studentToken');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('adminData');
  };

  const value = {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!token,
    isAdmin: user?.role !== 'STUDENT'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

### 2. Protected Routes

```typescript
const ProtectedRoute: React.FC<{children: React.ReactNode, adminOnly?: boolean}> = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (adminOnly && !isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return <>{children}</>;
};

// Usage in routes
const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<StudentLoginForm />} />
          <Route path="/admin/login" element={<AdminLoginForm />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <StudentDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/admin/dashboard" element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/create-grievance" element={
            <ProtectedRoute>
              <CreateGrievanceForm />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};
```

---

## 🎨 CSS Styling Examples

```css
/* Authentication Forms */
.auth-form {
  max-width: 400px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  background: white;
}

.auth-form input {
  width: 100%;
  padding: 12px;
  margin: 10px 0;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.auth-form button {
  width: 100%;
  padding: 12px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.3s;
}

.auth-form button:hover {
  background: #0056b3;
}

.auth-form button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* Grievance Cards */
.grievance-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  margin: 15px 0;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.grievance-card h3 {
  color: #333;
  margin-bottom: 10px;
}

.grievance-card .badge {
  background: #28a745;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
}

/* Dashboard Stats */
.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin: 20px 0;
}

.stat-card {
  background: white;
  padding: 25px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  color: #007bff;
  margin: 10px 0;
}

/* File Upload */
.file-upload {
  border: 2px dashed #ccc;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  margin: 20px 0;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin: 10px 0;
}

.progress-fill {
  height: 100%;
  background: #007bff;
  transition: width 0.3s ease;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin: 30px 0;
}

.pagination button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}

.pagination button:hover:not(:disabled) {
  background: #f8f9fa;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive Design */
@media (max-width: 768px) {
  .dashboard-stats {
    grid-template-columns: 1fr;
  }
  
  .grievance-card {
    margin: 10px;
    padding: 15px;
  }
  
  .auth-form {
    margin: 20px;
    padding: 20px;
  }
}
```

---

## 🔧 Utility Functions

```typescript
// Date formatting
export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// File size formatting
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// API error handling
export const handleApiError = (error: any): string => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

// Token validation
export const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
};

// Role-based access check
export const hasPermission = (userRole: string, requiredRoles: string[]): boolean => {
  return requiredRoles.includes(userRole);
};
```

---

## 📱 Mobile Responsiveness

```typescript
// Custom hook for responsive design
const useResponsive = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  return { isMobile, isTablet };
};

// Usage in components
const GrievanceList: React.FC = () => {
  const { isMobile } = useResponsive();
  
  return (
    <div className={`grievance-list ${isMobile ? 'mobile' : ''}`}>
      {/* Component content */}
    </div>
  );
};
```

---

This comprehensive frontend integration guide provides everything needed to build a complete React-based frontend for the DSEU Grievance Portal. All API endpoints are documented with working examples, error handling, and responsive design considerations.
