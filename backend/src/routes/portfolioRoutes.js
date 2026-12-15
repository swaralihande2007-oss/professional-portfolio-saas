import express from 'express';
import {
  addProject,
  addSkill,
  deleteProject,
  deleteSkill,
  getMyPortfolio,
  getPublicPortfolio,
  updateProfile,
  updateProject,
} from '../controllers/portfolioController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Private routes for the authenticated portfolio owner
router.get('/me', protect, getMyPortfolio);
router.put('/me/profile', protect, updateProfile);

router.post('/me/skills', protect, addSkill);
router.delete('/me/skills/:skillId', protect, deleteSkill);

router.post('/me/projects', protect, addProject);
router.put('/me/projects/:projectId', protect, updateProject);
router.delete('/me/projects/:projectId', protect, deleteProject);

// Public route accessible without authentication
router.get('/public/:identifier', getPublicPortfolio);

export default router;
