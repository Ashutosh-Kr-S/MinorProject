// Grievance related types
export interface Grievance {
  id: number;
  issuse_id: string;
  rollno: string;
  campus: string;
  subject: string;
  description: string;
  issuse_type: "ACADEMIC" | "NON-ACADEMIC" | "EXAMINATION";
  status:
    | "SUBMITTED"
    | "PENDING"
    | "ACKNOWLEDGED"
    | "IN_PROGRESS"
    | "RESOLVED"
    | "REJECTED"
    | "REDIRECTED";
  date: string;
  attachment?: boolean;
  attachments?: any[];
  responses?: any[];
  history?: any[];
  updatedAt?: string;
}

export interface GrievanceApiResponse {
  success: boolean;
  message: string;
  data: Grievance[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
  };
}

export interface SearchFilters {
  searchQuery: string;
  status: string;
  issueType: string;
  dateRange: {
    from: string;
    to: string;
  };
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  itemsPerPage: number;
}

// Lodge Grievance API types
export interface LodgeGrievanceRequest {
  subject: string;
  description: string;
  issueCode: number;
  campusId: number;
  hasAttachments: boolean;
}

export interface LodgeGrievanceResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    grievanceId: string;
    rollno: string;
    campusId: number;
    issueCode: number;
    subject: string;
    description: string;
    hasAttachments: boolean;
    createdAt: string;
  };
}

// SuperAdmin Grievance types - for displaying all grievances
export interface SuperAdminGrievance {
  id: number;
  grievanceid: string;
  rollno: string;
  campusid: number;
  issuecode: number;
  subject: string;
  description: string;
  hasattachments: boolean;
  createdat: string;
  updatedat: string;
  studentname: string;
  campusname: string;
  issuetitle: string;
  adminstatus:
    | "NEW"
    | "PENDING"
    | "ACKNOWLEDGED"
    | "IN_PROGRESS"
    | "RESOLVED"
    | "REJECTED"
    | "REDIRECTED";
  studentstatus:
    | "SUBMITTED"
    | "PENDING"
    | "ACKNOWLEDGED"
    | "IN_PROGRESS"
    | "RESOLVED"
    | "REJECTED"
    | "REDIRECTED"
    | "UNDER_REVIEW";
  lastupdate: string;
  lastrespondedby: string;
  // API returns both capitalized and lowercase versions
  Attachments?: Array<{
    id: number;
    grievanceid: string;
    filename: string;
    filepath: string;
    mimetype: string;
    filesize: number;
    uploadedat: string;
    uploadedby: string;
  }>;
  AttachmentCount?: number;
  attachments?: Array<{
    attachment_id: number;
    file_name: string;
    file_path: string;
    file_size: number;
    mime_type: string;
    uploaded_at: string;
    uploaded_by: string;
  }>;
  attachment_count?: number;
}

export interface SuperAdminGrievancesApiResponse {
  message: string;
  data: {
    grievances: SuperAdminGrievance[];
    pagination: {
      current_page: number;
      per_page: number;
      total_records: number;
      total_pages: number;
    };
  };
  success: boolean;
}

// New types for my-grievances API
export interface MyGrievanceDetails {
  id: number;
  grievance_id: string;
  roll_number: string;
  campus: string;
  issue_type: string;
  subject: string;
  description: string;
  admin_status:
    | "NEW"
    | "PENDING"
    | "ACKNOWLEDGED"
    | "IN_PROGRESS"
    | "RESOLVED"
    | "REJECTED"
    | "REDIRECTED";
  student_status:
    | "SUBMITTED"
    | "PENDING"
    | "ACKNOWLEDGED"
    | "IN_PROGRESS"
    | "RESOLVED"
    | "REJECTED"
    | "REDIRECTED";
  has_attachments: boolean;
  created_at: string;
  updated_at: string;
}

export interface MyGrievance {
  grievance_details: MyGrievanceDetails;
  latest_response: string;
  response_count: number;
  attachment_count?: number;
  attachments?: {
    attachment_id: number;
    file_name: string;
    file_size: number;
    mime_type: string;
    uploaded_at: string;
  }[];
}

export interface MyGrievancesApiResponse {
  message: string;
  data: {
    grievances: MyGrievance[];
    pagination: {
      current_page: number;
      per_page: number;
      total_records: number;
      total_pages: number;
    };
  };
  success: boolean;
}
