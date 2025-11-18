import {
  Grievance,
  GrievanceApiResponse,
  LodgeGrievanceRequest,
  LodgeGrievanceResponse,
  SuperAdminGrievance,
  SuperAdminGrievancesApiResponse,
  MyGrievancesApiResponse,
  MyGrievance,
} from "@/types/grievance";
import { Issue, IssuesApiResponse } from "@/types/grievance-types";

const MY_GRIEVANCES_URL = process.env.NEXT_PUBLIC_MY_GRIEVANCES_URL;

// Mock data for development
const getMockGrievances = (rollNumber?: string): Grievance[] => [
  {
    id: 1,
    issuse_id: "GRV001",
    rollno: rollNumber || "22041520",
    campus: "G.B Pant DSEU Okhala-1",
    subject: "Library Book Return Issue",
    description:
      "Unable to return books due to system error in library management system. The system shows 'Book not found in database' error when I try to return the books.",
    issuse_type: "ACADEMIC",
    status: "RESOLVED",
    date: "2024-07-15T10:30:00Z",
    attachment: false,
    updatedAt: "2024-07-20T14:30:00Z",
    responses: [
      {
        id: 1,
        respondent: "Library Admin",
        message:
          "Thank you for reporting this issue. The database synchronization problem has been fixed.",
        timestamp: "2024-07-18T09:15:00Z",
        type: "response",
      },
    ],
    history: [
      {
        id: 1,
        timestamp: "2024-07-15T10:30:00Z",
        action: "SUBMITTED",
        actor: "Student",
        description: "Grievance submitted successfully",
        status: "SUBMITTED",
      },
      {
        id: 2,
        timestamp: "2024-07-18T09:15:00Z",
        action: "RESOLVED",
        actor: "Library Admin",
        description: "Issue resolved - database synchronized",
        status: "RESOLVED",
      },
    ],
  },
  {
    id: 2,
    issuse_id: "GRV002",
    rollno: rollNumber || "22041520",
    campus: "G.B Pant DSEU Okhala-1",
    subject: "Hostel Room Maintenance",
    description:
      "Air conditioning unit in my hostel room (Room 205, Block A) has not been working properly for the past week. The room temperature is uncomfortable for studying.",
    issuse_type: "NON-ACADEMIC",
    status: "IN_PROGRESS",
    date: "2024-07-10T09:15:00Z",
    attachment: true,
    updatedAt: "2024-07-18T11:45:00Z",
    responses: [
      {
        id: 1,
        respondent: "Hostel Warden",
        message:
          "We have forwarded your request to the maintenance team. They will visit your room within 24 hours.",
        timestamp: "2024-07-12T14:20:00Z",
        type: "response",
      },
    ],
    history: [
      {
        id: 1,
        timestamp: "2024-07-10T09:15:00Z",
        action: "SUBMITTED",
        actor: "Student",
        description: "Grievance submitted successfully",
        status: "SUBMITTED",
      },
      {
        id: 2,
        timestamp: "2024-07-11T14:30:00Z",
        action: "ACKNOWLEDGED",
        actor: "Hostel Administration",
        description: "Grievance acknowledged and assigned to maintenance team",
        status: "ACKNOWLEDGED",
      },
      {
        id: 3,
        timestamp: "2024-07-12T14:20:00Z",
        action: "IN_PROGRESS",
        actor: "Hostel Warden",
        description: "Maintenance team assigned to resolve the issue",
        status: "IN_PROGRESS",
      },
    ],
  },
  {
    id: 3,
    issuse_id: "GRV003",
    rollno: rollNumber || "22041520",
    campus: "G.B Pant DSEU Okhala-1",
    subject: "Exam Schedule Conflict",
    description:
      "I have two important exams scheduled at the same time on December 15th - Data Structures (10 AM) and Web Development (10 AM). This creates a scheduling conflict.",
    issuse_type: "EXAMINATION",
    status: "ACKNOWLEDGED",
    date: "2024-07-05T16:20:00Z",
    attachment: false,
    updatedAt: "2024-07-06T10:20:00Z",
    responses: [],
    history: [
      {
        id: 1,
        timestamp: "2024-07-05T16:20:00Z",
        action: "SUBMITTED",
        actor: "Student",
        description: "Grievance submitted successfully",
        status: "SUBMITTED",
      },
      {
        id: 2,
        timestamp: "2024-07-06T10:20:00Z",
        action: "ACKNOWLEDGED",
        actor: "Examination Department",
        description: "Grievance acknowledged and under review",
        status: "ACKNOWLEDGED",
      },
    ],
  },
  {
    id: 4,
    issuse_id: "GRV004",
    rollno: rollNumber || "22041520",
    campus: "G.B Pant DSEU Okhala-1",
    subject: "Fee Payment Gateway Error",
    description:
      "Encountered persistent errors while trying to pay semester fees through the online portal. Error message: 'Payment gateway timeout'. Tried multiple times with different cards.",
    issuse_type: "NON-ACADEMIC",
    status: "SUBMITTED",
    date: "2024-07-01T12:00:00Z",
    attachment: true,
    updatedAt: "2024-07-01T12:00:00Z",
    responses: [],
    history: [
      {
        id: 1,
        timestamp: "2024-07-01T12:00:00Z",
        action: "SUBMITTED",
        actor: "Student",
        description: "Grievance submitted successfully",
        status: "SUBMITTED",
      },
    ],
  },
  {
    id: 5,
    issuse_id: "GRV005",
    rollno: rollNumber || "22041520",
    campus: "G.B Pant DSEU Okhala-1",
    subject: "Course Registration Portal Issue",
    description:
      "Unable to register for elective courses due to portal showing 'Session expired' error even immediately after logging in. This is preventing me from completing my course registration.",
    issuse_type: "ACADEMIC",
    status: "REJECTED",
    date: "2024-06-28T14:45:00Z",
    attachment: false,
    updatedAt: "2024-07-02T09:30:00Z",
    responses: [
      {
        id: 1,
        respondent: "Academic Office",
        message:
          "The course registration deadline has passed. Please contact the academic office for late registration procedures.",
        timestamp: "2024-07-02T09:30:00Z",
        type: "response",
      },
    ],
    history: [
      {
        id: 1,
        timestamp: "2024-06-28T14:45:00Z",
        action: "SUBMITTED",
        actor: "Student",
        description: "Grievance submitted successfully",
        status: "SUBMITTED",
      },
      {
        id: 2,
        timestamp: "2024-07-01T11:20:00Z",
        action: "ACKNOWLEDGED",
        actor: "Academic Department",
        description: "Grievance reviewed by academic department",
        status: "ACKNOWLEDGED",
      },
      {
        id: 3,
        timestamp: "2024-07-02T09:30:00Z",
        action: "REJECTED",
        actor: "Academic Office",
        description: "Request rejected - registration deadline passed",
        status: "REJECTED",
      },
    ],
  },
  {
    id: 6,
    issuse_id: "GRV006",
    rollno: rollNumber || "22041520",
    campus: "G.B Pant DSEU Okhala-1",
    subject: "Scholarship Disbursement Delay",
    description:
      "My merit scholarship for this semester has not been disbursed yet, despite meeting all eligibility criteria and submitting required documents on time.",
    issuse_type: "NON-ACADEMIC",
    status: "REDIRECTED",
    date: "2024-06-20T11:30:00Z",
    attachment: true,
    updatedAt: "2024-06-25T16:45:00Z",
    responses: [
      {
        id: 1,
        respondent: "Student Affairs",
        message:
          "Your case has been forwarded to the Finance Department for processing.",
        timestamp: "2024-06-25T16:45:00Z",
        type: "response",
      },
    ],
    history: [
      {
        id: 1,
        timestamp: "2024-06-20T11:30:00Z",
        action: "SUBMITTED",
        actor: "Student",
        description: "Grievance submitted successfully",
        status: "SUBMITTED",
      },
      {
        id: 2,
        timestamp: "2024-06-22T09:15:00Z",
        action: "ACKNOWLEDGED",
        actor: "Student Affairs",
        description: "Grievance acknowledged by Student Affairs",
        status: "ACKNOWLEDGED",
      },
      {
        id: 3,
        timestamp: "2024-06-25T16:45:00Z",
        action: "REDIRECTED",
        actor: "Student Affairs",
        description:
          "Redirected to Finance Department for scholarship processing",
        status: "REDIRECTED",
      },
    ],
  },
];

export class GrievanceService {
  /**
   * Fetch all grievances for the current student
   */
  static async getStudentGrievances(token: string): Promise<Grievance[]> {
    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Return mock data
      return getMockGrievances();

      // TODO: Uncomment when ready to use real API
      /*
      const response = await fetch(MY_GRIEVANCES_URL, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: GrievanceApiResponse = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch grievances');
      }

      return data.data || [];
      */
    } catch (error) {
      console.error("Error fetching student grievances:", error);
      throw error;
    }
  }

  /**
   * Search grievances by query
   */
  static async searchGrievances(
    token: string,
    query: string,
    filters?: { status?: string; issueType?: string }
  ): Promise<Grievance[]> {
    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Get mock data and filter it
      const allGrievances = getMockGrievances();

      return allGrievances.filter((grievance) => {
        const matchesSearch =
          !query ||
          grievance.subject.toLowerCase().includes(query.toLowerCase()) ||
          grievance.issuse_id.toLowerCase().includes(query.toLowerCase()) ||
          grievance.description.toLowerCase().includes(query.toLowerCase());

        const matchesStatus =
          !filters?.status || grievance.status === filters.status;
        const matchesType =
          !filters?.issueType || grievance.issuse_type === filters.issueType;

        return matchesSearch && matchesStatus && matchesType;
      });

      // TODO: Uncomment when ready to use real API
      /*
      const searchParams = new URLSearchParams();
      if (query) searchParams.append('search', query);
      if (filters?.status) searchParams.append('status', filters.status);
      if (filters?.issueType) searchParams.append('issueType', filters.issueType);

      const response = await fetch(`${MY_GRIEVANCES_URL}?${searchParams.toString()}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: GrievanceApiResponse = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to search grievances');
      }

      return data.data || [];
      */
    } catch (error) {
      console.error("Error searching grievances:", error);
      throw error;
    }
  }

  /**
   * Get grievance by ID
   */
  static async getGrievanceById(
    token: string,
    grievanceId: string
  ): Promise<Grievance | null> {
    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Find grievance by ID in mock data
      const allGrievances = getMockGrievances();
      const grievance = allGrievances.find((g) => g.issuse_id === grievanceId);

      return grievance || null;

      // TODO: Uncomment when ready to use real API
      /*
      const response = await fetch(`${MY_GRIEVANCES_URL}/${grievanceId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch grievance');
      }

      return data.data || null;
      */
    } catch (error) {
      console.error("Error fetching grievance by ID:", error);
      throw error;
    }
  }

  /**
   * Fetch all issues from the external API
   */
  static async getIssues(): Promise<Issue[]> {
    try {
      const response = await fetch(
        "https://grievanceportal.vercel.app/api/v1/issues",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: IssuesApiResponse = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch issues");
      }

      return data.data?.issues || [];
    } catch (error) {
      console.error("Error fetching issues:", error);
      throw error;
    }
  }

  /**
   * Submit a new grievance using the lodge API
   */
  static async lodgeGrievance(
    token: string,
    grievanceData: LodgeGrievanceRequest
  ): Promise<LodgeGrievanceResponse> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

      if (!baseUrl) {
        throw new Error("Base URL is not configured");
      }

      const response = await fetch(`${baseUrl}/grievances`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(grievanceData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: LodgeGrievanceResponse = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to submit grievance");
      }

      return data;
    } catch (error) {
      console.error("Error submitting grievance:", error);
      throw error;
    }
  }

  /**
   * Get grievances for a specific page (SuperAdmin only)
   */
  static async getGrievancesPage(
    token: string,
    page: number = 1
  ): Promise<SuperAdminGrievancesApiResponse> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

      if (!baseUrl) {
        throw new Error("Base URL is not configured");
      }

      const response = await fetch(`${baseUrl}/grievances?page=${page}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: SuperAdminGrievancesApiResponse = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching grievances page:", error);
      throw error;
    }
  }

  /**
   * Get all grievances across all pages (SuperAdmin only)
   */
  static async getAllGrievances(token: string): Promise<SuperAdminGrievance[]> {
    try {
      let allGrievances: SuperAdminGrievance[] = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const pageData = await this.getGrievancesPage(token, currentPage);

        if (pageData.data && pageData.data.grievances) {
          allGrievances = [...allGrievances, ...pageData.data.grievances];
          totalPages = pageData.data.pagination?.total_pages || 1;
        }

        currentPage++;
      } while (currentPage <= totalPages);

      return allGrievances;
    } catch (error) {
      console.error("Error fetching all grievances:", error);
      throw error;
    }
  }

  /**
   * Get my grievances (Student only)
   */
  static async getMyGrievances(
    token: string,
    page: number = 1,
    perPage: number = 10
  ): Promise<MyGrievancesApiResponse> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

      if (!baseUrl) {
        throw new Error("Base URL is not configured");
      }

      const response = await fetch(
        `${baseUrl}/grievances/my-grievances?page=${page}&per_page=${perPage}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MyGrievancesApiResponse = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch my grievances");
      }

      return data;
    } catch (error) {
      console.error("Error fetching my grievances:", error);
      throw error;
    }
  }
}

export default GrievanceService;
