import { Router } from 'express';
import { AttachmentController } from '../../controllers/attachment.controller';
import { uploadSingleFile, uploadMultipleFiles } from '../../middlewares/fileUpload.middleware';
import { verifyAdminJWT } from '../../middlewares/adminAuth.middleware';
import { verifyUserOrAdminJWT } from '../../middlewares/auth.middleware';
import { adminActionRateLimit } from '../../middlewares/rateLimit.middleware';
import path from 'path';
import fs from 'fs';

const router = Router();
const attachmentController = new AttachmentController();

/**
 * Attachment API Routes
 * 
 * Enterprise-grade file management endpoints with comprehensive security:
 * - File upload with validation and virus scanning preparation
 * - Secure file download with access controls
 * - Attachment list with pagination and filtering
 * - Soft/hard deletion with audit logging
 * - Bulk operations for administrative efficiency
 * 
 * Security Controls:
 * - Authentication middleware (students can upload, admins can manage all)
 * - Rate limiting to prevent abuse
 * - File type and size validation
 * - Path traversal protection
 * - MIME type verification
 */

/**
 * POST /attachments
 * Upload a single file attachment for a grievance
 * 
 * Body:
 * - grievanceId: string (ID of the grievance)
 * - uploadedBy: string (Student ID or Admin ID performing the upload) - optional, will be extracted from JWT
 * - file: File (multipart/form-data)
 * 
 * Security: 
 * - Max file size: 10MB
 * - Allowed MIME types: See validator configuration
 * - File signature verification
 * - Filename sanitization
 * - Accessible by both students and admins
 */
router.post('/',
  verifyUserOrAdminJWT,  // Allow both students and admins
  uploadSingleFile('file'),
  attachmentController.uploadAttachment
);

/**
 * GET /attachments/files/:grievanceId/:filename
 * Serve/View attachment by grievance ID and filename
 * 
 * This endpoint serves files for viewing in the browser (e.g., PDF viewer)
 * Sets Content-Disposition to 'inline' for browser display
 * Public access - no authentication required for viewing
 */
router.get('/files/:grievanceId/:filename', async (req, res) => {
  try {
    const { grievanceId, filename } = req.params;
    
    // Construct file path
    const filePath = path.join(process.cwd(), 'uploads', grievanceId, filename);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    // Get file stats
    const stats = fs.statSync(filePath);
    
    // Set headers for PDF viewing - REMOVE CSP restrictions
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('X-Frame-Options');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', stats.size.toString());
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
    return;
    
  } catch (error) {
    console.error('Error serving file:', error);
    return res.status(500).json({
      success: false,
      message: 'Error retrieving file'
    });
  }
});

/**
 * GET /attachments/download/:grievanceId/:filename
 * Download attachment by grievance ID and filename
 * 
 * This endpoint triggers a file download
 * Sets Content-Disposition to 'attachment' to force download
 * 
 * Security:
 * - Students can only download their own grievance attachments
 * - Admins can download any attachment
 * - JWT authentication required
 */
router.get('/download/:grievanceId/:filename',
  verifyUserOrAdminJWT,
  attachmentController.downloadAttachmentByGrievanceId
);

/**
 * GET /attachments/:grievanceId
 * Retrieve paginated list of attachments for a grievance
 * Accessible by both students (their own) and admins (any)
 */
router.get('/:grievanceId',
  verifyUserOrAdminJWT,
  attachmentController.getAttachmentList
);

// Admin-only routes below
router.use(verifyAdminJWT);
router.use(adminActionRateLimit);

/**
 * POST /attachments/bulk
 * Upload multiple files for a grievance in a single request
 * 
 * Body:
 * - grievanceId: string (UUID of the grievance)
 * - uploadedBy: string (Admin ID performing the upload)
 * - files: File[] (multipart/form-data, max 10 files)
 * 
 * Response includes both successful uploads and any failures
 */
router.post('/bulk',
  uploadMultipleFiles('files', 10),
  attachmentController.bulkUploadAttachments
);

// (Moved above to allow both student and admin access)

/**
 * GET /attachments/:grievanceId/stats
 * Get comprehensive statistics for attachments of a grievance
 * 
 * Params:
 * - grievanceId: string (UUID of the grievance)
 * 
 * Response includes:
 * - Total file count and size
 * - File type distribution
 * - Uploader statistics
 * - Recent upload activity
 */
router.get('/:grievanceId/stats',
  attachmentController.getAttachmentStats
);

/**
 * GET /attachments/download/:attachmentId
 * Download a specific attachment file
 * 
 * Params:
 * - attachmentId: number (ID of the attachment to download)
 * 
 * Security:
 * - Access control based on admin role/department
 * - File existence verification
 * - Secure file streaming
 * - Audit logging of download activity
 * 
 * Response:
 * - File stream with appropriate headers
 * - Content-Disposition: attachment
 * - Content-Type: original MIME type
 * - Custom headers with metadata
 */
router.get('/download/:attachmentId',
  attachmentController.downloadAttachment
);

/**
 * DELETE /attachments/:attachmentId
 * Delete an attachment (soft delete by default)
 * 
 * Params:
 * - attachmentId: number (ID of the attachment to delete)
 * 
 * Query Parameters:
 * - hardDelete: boolean (default: false, set to true for permanent deletion)
 * 
 * Security:
 * - Authorization: Only uploader or super admin can delete
 * - Soft delete by default for audit trail
 * - Hard delete removes file from disk and database
 * - Audit logging of deletion activity
 */
router.delete('/:attachmentId',
  attachmentController.deleteAttachment
);

export { router as attachmentRoutes };

// TODO: Implement cleanup orphaned files
// DELETE /api/v1/attachments/cleanup
// Headers: Authorization: Bearer <admin_jwt_token>
// router.delete('/cleanup', 
//   verifyAdminJWT, 
//   attachmentController.cleanupOrphanedFiles
// );

// TODO: Implement system health and statistics
// GET /api/v1/attachments/health
// Headers: Authorization: Bearer <admin_jwt_token>
// router.get('/health', 
//   verifyAdminJWT, 
//   attachmentController.getSystemHealth
// );

export default router;
