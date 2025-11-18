/**
 * Attachment Service
 * Handles all attachment-related operations including fetching and downloading attachments
 */

export interface Attachment {
  attachment_id: number;
  grievance_id: string;
  file_name: string;
  original_file_name: string;
  file_size: number;
  mime_type: string;
  uploaded_by: string;
  uploaded_at: string;
  is_deleted: boolean;
}

export interface AttachmentListResponse {
  success: boolean;
  message: string;
  data: {
    attachments: Attachment[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalRecords: number;
      recordsPerPage: number;
    };
    summary: {
      totalFiles: number;
      totalSizeMB: number;
      fileTypeDistribution: Record<string, number>;
    };
  };
}

class AttachmentService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:5000/api/v1';
  }

  /**
   * Get list of attachments for a grievance
   */
  async getAttachmentsByGrievanceId(
    grievanceId: string,
    token: string,
    page: number = 1,
    limit: number = 10
  ): Promise<AttachmentListResponse> {
    try {
      // Convert page and limit to strings as required by backend validation
      const response = await fetch(
        `${this.baseUrl}/attachments/${grievanceId}?page=${String(page)}&limit=${String(limit)}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error Response:', errorData);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: AttachmentListResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching attachments:', error);
      throw error;
    }
  }

  /**
   * Download an attachment by grievance ID and filename
   * This triggers a browser download
   */
  async downloadAttachment(
    grievanceId: string,
    filename: string,
    token: string
  ): Promise<void> {
    try {
      const downloadUrl = `${this.baseUrl}/attachments/download/${grievanceId}/${filename}`;
      
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the blob from the response
      const blob = await response.blob();
      
      // Create a temporary URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary anchor element and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading attachment:', error);
      throw error;
    }
  }

  /**
   * Get the view URL for an attachment (for PDFs, images, etc.)
   */
  getViewUrl(grievanceId: string, filename: string): string {
    return `${this.baseUrl}/attachments/files/${grievanceId}/${filename}`;
  }

  /**
   * Get the download URL for an attachment
   */
  getDownloadUrl(grievanceId: string, filename: string): string {
    return `${this.baseUrl}/attachments/download/${grievanceId}/${filename}`;
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Get file extension from filename
   */
  getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || '';
  }

  /**
   * Check if file is a PDF
   */
  isPDF(filename: string): boolean {
    return this.getFileExtension(filename) === 'pdf';
  }

  /**
   * Check if file is an image
   */
  isImage(filename: string): boolean {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    return imageExtensions.includes(this.getFileExtension(filename));
  }
}

export default new AttachmentService();
