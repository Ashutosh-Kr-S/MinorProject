import {Router} from 'express';
import { verifyJWT } from '../../middlewares/userAuth.middleware';
import { verifyAdminJWT } from '../../middlewares/adminAuth.middleware';
import { verifyUserOrAdminJWT } from '../../middlewares/auth.middleware';
import { uploadMultipleFiles, uploadMultipleFilesOptional } from '../../middlewares/fileUpload.middleware';
import { 
  createGrievance,
  createGrievanceWithAttachments,
  getGrievanceById,
  getAllGrievances,
  getMyGrievances,
  addResponse,
  redirectGrievance,
  getGrievancesByRollNo,
  getGrievanceByGrievanceId,
  getGrievanceStats,
  updateStudentStatus,
  updateGrievanceStatus
} from '../../controllers/grievance.controller';
// import { validateGrievance } from '../../middlewares/grievance.middleware';

const router = Router();

// Statistics routes (moved up for better organization)
router.get('/stats', verifyAdminJWT, getGrievanceStats);       // Get grievance statistics for admin dashboard

// Student routes (require authentication)
router.post('/', verifyJWT, createGrievance);
router.post('/with-attachments', verifyJWT, uploadMultipleFilesOptional('files', 10), createGrievanceWithAttachments);
router.get('/my', verifyJWT, getMyGrievances);                              // User's own grievances (shorter route)
router.get('/my-grievances', verifyJWT, getMyGrievances);                   // Legacy route support

// Search routes
router.get('/search/:issue_id', getGrievanceByGrievanceId);    // Search by issue_id (matches collection)
router.get('/issue/:issue_id', getGrievanceByGrievanceId);     // Search by issue_id (alternative)
router.get('/grievance/:grievanceId', getGrievanceByGrievanceId);  // Get by grievance_id

// Admin routes for managing grievances
router.get('/admin/all', verifyAdminJWT, getAllGrievances);                 // Get all grievances for admin dashboard (new route)
router.get('/', verifyAdminJWT, getAllGrievances);                          // Get all grievances for admin dashboard (original route)
router.get('/by-rollno/:rollno', verifyAdminJWT, getGrievancesByRollNo);    // Get grievances by roll number - Admin only

// General routes (must be after specific routes to avoid conflicts)
router.get('/:id', getGrievanceById);                      // Get by grievance id
// Admin/Response routes
router.post('/:grievanceId/response', verifyAdminJWT, addResponse);           // Add admin response
router.put('/:grievanceId/redirect', verifyAdminJWT, redirectGrievance);      // Redirect grievance to different admin
router.put('/:grievanceId/student-status', verifyAdminJWT, updateStudentStatus);  // Update student status

// Legacy route (deprecated)
router.put('/:id', verifyJWT, updateGrievanceStatus);                  // Update grievance - Auth required
export default router;
