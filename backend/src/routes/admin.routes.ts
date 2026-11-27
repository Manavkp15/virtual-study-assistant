import { Router } from 'express';
import {
  getAdminOverview,
  createSubject,
  updateSubject,
  deleteSubject,
  createChapter,
  createTopic,
  getQuestions,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  getAdminTests,
  createTest,
  deleteTest,
  getAdminTestResults,
  getAdminTestResultDetail,
  deleteAdminTestResult,
  deleteStudent,
  clearStudentProfiles,
  getTeachers,
  updateTeacherSubject
} from '../controllers/adminController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get('/overview', getAdminOverview);
router.get('/teachers', getTeachers);
router.put('/teachers/:id/subject', updateTeacherSubject);
router.delete('/students/:id', deleteStudent);
router.delete('/students', clearStudentProfiles);
router.post('/subjects', createSubject);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

router.post('/chapters', createChapter);
router.post('/topics', createTopic);

router.get('/questions', getQuestions);
router.post('/questions', addQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);

// Test Management & Results Routes for Teachers & Admins
router.get('/tests', getAdminTests);
router.post('/tests', createTest);
router.delete('/tests/:id', deleteTest);
router.get('/test-results', getAdminTestResults);
router.get('/test-results/:id', getAdminTestResultDetail);
router.delete('/test-results/:id', deleteAdminTestResult);

export default router;
