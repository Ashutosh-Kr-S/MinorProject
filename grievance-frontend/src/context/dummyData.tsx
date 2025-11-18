// ===================== SIMPLE DUMMY DATA FOR LOGIN =====================

// Test credentials for students
const testStudents = [
  {
    rollNumber: "41522063",
    password: "Oggy",
    name: "Surbhi Gupta",
    email: "Surbhi@gmail.com",
  },
  {
    rollNumber: "41522017",
    password: "yo",
    name: "Ashutosh Kumar Sahu",
    email: "rajesh@student.ac.in",
  },
  {
    rollNumber: "231632043002",
    password: "abbayaar",
    name: "Aman",
    email: "aman@gmail.com",
  },
];

// Test credentials for admins
const testAdmins = [
  {
    adminId: "aman",
    password: "admin123",
    name: "Aman Kumar",
    email: "aman@gmail.com",
    role: "Campus academic",
  },
  {
    adminId: "admin001",
    password: "admin123",
    name: "Admin User",
    email: "admin@college.ac.in",
    role: "admin",
  },
];

// ===================== MOCK LOGIN FUNCTIONS =====================

// Mock Student Login Response
export const mockStudentLogin = (rollNumber: string, password: string) => {
  const student = testStudents.find(
    (s) => s.rollNumber === rollNumber && s.password === password
  );

  if (!student) {
    return {
      success: false,
      token: "",
      message: "Invalid roll number or password",
    };
  }

  return {
    success: true,
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xsTnVtYmVyIjoiMjQwMTExMDA4MDY2IiwibmFtZSI6IlBSSVlBIEJJU1dBUyIsImVtYWlsIjoidGhhcnNoaXQwODEyQGdtYWlsLmNvbSIsImlhdCI6MTc1NTc3MDY2NywiZXhwIjoxNzU1ODU3MDY3fQ.6AC9xrn_DordaoZQDTfOOQNypaKs4Tb07MniaRKgyqU",
    user: {
      rollNumber: student.rollNumber,
      name: student.name,
      email: student.email,
    },
  };
};

// Mock Admin Login Response
export const mockAdminLogin = (email: string, password: string) => {
  const admin = testAdmins.find(
    (a) => a.email === email && a.password === password
  );

  if (!admin) {
    return {
      success: false,
      token: "",
      message: "Invalid email or password",
    };
  }

  // Create JWT token with admin info
  const tokenPayload = {
    adminId: admin.adminId,
    email: admin.email,
    role: admin.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
  };

  const mockToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
    JSON.stringify(tokenPayload)
  )}.mock-signature`;

  return {
    success: true,
    token: mockToken,
  };
};
