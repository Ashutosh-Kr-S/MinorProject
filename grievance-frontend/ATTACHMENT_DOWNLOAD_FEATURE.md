# Attachment Download Feature

## Overview
This feature allows both students and admins to download attachments associated with grievances. The implementation includes secure authentication, proper authorization, and a user-friendly interface.

## Components

### 1. Attachment Service (`src/services/attachment.service.ts`)
A comprehensive service that handles all attachment operations:
- **getAttachmentsByGrievanceId**: Fetches list of attachments for a specific grievance
- **downloadAttachment**: Downloads attachment with proper authentication
- **getViewUrl**: Returns URL for viewing attachments (PDFs, images)
- **getDownloadUrl**: Returns download URL for attachments
- **formatFileSize**: Utility to format file sizes for display
- **File type checking utilities**: isPDF(), isImage(), getFileExtension()

### 2. PDFViewer Component (Student) (`src/components/student/PDFViewer.tsx`)
Enhanced PDF viewer with download functionality:
- View PDF attachments inline
- Download attachments with authentication
- Loading states and error handling
- Responsive design

### 3. AdminAttachmentList Component (`src/components/admin/AdminAttachmentList.tsx`)
Admin-specific component for viewing and downloading attachments:
- Displays all attachments for a grievance
- Shows file metadata (size, upload date, uploader)
- Individual download buttons for each attachment
- View PDF files in new tab
- Loading and error states

## Updated Pages

### Student Pages
- **History Page** (`src/app/student/history/page.tsx`): Uses PDFViewer component to display and download attachments

### Admin Pages
All SuperAdmin pages now support viewing and downloading attachments:
- **New Grievances** (`src/app/(admin)/Superadmin/new/page.tsx`)
- **Pending Grievances** (`src/app/(admin)/Superadmin/pending/page.tsx`)
- **Resolved Grievances** (`src/app/(admin)/Superadmin/resolve/page.tsx`)
- **Rejected Grievances** (`src/app/(admin)/Superadmin/rejected/page.tsx`)

## Backend API Endpoints

### View Attachment
```
GET /api/v1/attachments/files/:grievanceId/:filename
```
- Public endpoint for viewing files inline (e.g., PDFs)
- Sets Content-Disposition to 'inline'

### Download Attachment
```
GET /api/v1/attachments/download/:grievanceId/:filename
```
- Requires JWT authentication
- Students can only download their own grievance attachments
- Admins can download any attachment
- Triggers browser download with Content-Disposition: 'attachment'

### List Attachments
```
GET /api/v1/attachments/:grievanceId
```
- Requires admin JWT authentication
- Returns paginated list of attachments
- Includes metadata and statistics

## Security Features

1. **Authentication**: All download requests require valid JWT token
2. **Authorization**: 
   - Students can only access attachments for their own grievances
   - Admins can access all attachments
3. **Access Control**: Backend validates grievance ownership before serving files
4. **Secure File Handling**: Uses proper file streaming and path validation

## Usage

### For Students
1. Navigate to "My Grievances" page
2. Click on a grievance with attachments
3. Click the "View" icon to view PDF inline
4. Click the "Download" icon to download the attachment

### For Admins
1. Navigate to any grievance list page (New, Pending, Resolved, Rejected)
2. Click "View Details" on a grievance
3. If the grievance has attachments, they will be displayed in the "Attachments" section
4. Click "View" to open PDF in new tab
5. Click "Download" to download the attachment

## Environment Variables
Make sure the following environment variable is set in `.env`:
```
NEXT_PUBLIC_BASE_URL=http://localhost:5000/api/v1
```

## File Upload Location
Attachments are stored in the backend at:
```
uploads/[grievanceId]/[filename]
```

## Features

✅ Secure authentication and authorization
✅ Download with proper file name preservation
✅ Loading states during download
✅ Error handling and user feedback
✅ Support for PDFs and images
✅ File metadata display (size, upload date, uploader)
✅ Responsive UI design
✅ Admin and student role-based access

## Testing

To test the download functionality:

1. **Student Flow**:
   - Login as a student
   - Submit a grievance with attachments
   - Go to "My Grievances"
   - View and download your attachments

2. **Admin Flow**:
   - Login as admin
   - Navigate to any grievance with attachments
   - View details modal
   - View and download attachments

## Notes

- The download uses proper blob handling to ensure compatibility with all browsers
- Authentication tokens are automatically included in download requests
- The UI provides visual feedback during download operations
- File sizes are formatted for easy reading (Bytes, KB, MB, GB)
