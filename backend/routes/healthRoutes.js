import express from "express";
import {
  submitHealthAssessment,
  getPatientAssessments,
  getAssessmentDetails,
  checkMLApiHealth
} from "../controllers/healthController.js";
import { requirePatient } from "../middlewares/auth.js";

const healthRouter = express.Router();

// Public route - check if ML API is running
healthRouter.get('/ml-status', checkMLApiHealth);

// Protected routes - require patient authentication
healthRouter.post('/submit-assessment', requirePatient, submitHealthAssessment);
healthRouter.get('/my-assessments/:patientId', requirePatient, getPatientAssessments);
healthRouter.get('/assessment/:assessmentId', requirePatient, getAssessmentDetails);

export default healthRouter;