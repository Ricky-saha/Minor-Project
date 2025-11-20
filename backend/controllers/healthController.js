import healthAssessmentModel from "../models/healthAssessmentModel.js";
import axios from "axios";
import mongoose from "mongoose";

// Flask ML API URL (change port if needed)
const ML_API_URL = "http://localhost:5001";

// ========================================
// 1. SUBMIT HEALTH ASSESSMENT & GET PREDICTION
// ========================================
export const submitHealthAssessment = async (req, res) => {
  try {
    const formData = req.body;
    const { patientId } = formData;

    console.log("📋 Received health assessment data for patient:", patientId);

    // Step 1: Call Flask ML API for prediction
    console.log("🤖 Calling ML API...");
    const mlResponse = await axios.post(`${ML_API_URL}/predict`, formData, {
      timeout: 30000 // 30 second timeout
    });

    if (!mlResponse.data) {
      throw new Error("No response from ML API");
    }

    console.log("✅ ML Prediction received:", mlResponse.data.risk_level);

    // Step 2: Save assessment to MongoDB
    const assessment = new healthAssessmentModel({
      patientId: new mongoose.Types.ObjectId(patientId),
      
      // Basic info
      age: formData.age,
      gender: formData.gender,
      height: formData.height,
      weight: formData.weight,
      bmi: formData.bmi,
      city: formData.city,
      
      // Lifestyle
      occupation: formData.occupation,
      workType: formData.workType,
      smokingStatus: formData.smokingStatus,
      drinkingHabits: formData.drinkingHabits,
      physicalActivity: formData.physicalActivity,
      dietType: formData.dietType,
      sleepHours: formData.sleepHours,
      stressLevel: formData.stressLevel,
      
      // Medical history
      diabetes: formData.diabetes,
      hypertension: formData.hypertension,
      thyroid: formData.thyroid,
      highCholesterol: formData.highCholesterol,
      heartDisease: formData.heartDisease,
      kidney: formData.kidney,
      liver: formData.liver,
      asthma: formData.asthma,
      obesity: formData.obesity,
      cancer: formData.cancer,
      familyHeartDisease: formData.familyHeartDisease,
      familyDiabetes: formData.familyDiabetes,
      familyHypertension: formData.familyHypertension,
      
      // Symptoms
      chestPain: formData.chestPain,
      shortnessOfBreath: formData.shortnessOfBreath,
      irregularHeartbeat: formData.irregularHeartbeat,
      dizziness: formData.dizziness,
      fatigue: formData.fatigue,
      swelling: formData.swelling,
      nausea: formData.nausea,
      sweating: formData.sweating,
      backPain: formData.backPain,
      jawPain: formData.jawPain,
      
      // ML Results
      mlResults: mlResponse.data
    });

    const savedAssessment = await assessment.save();
    console.log("💾 Assessment saved to database:", savedAssessment._id);

    // Step 3: Return results to frontend
    res.json({
      success: true,
      message: "Health assessment completed successfully",
      assessmentId: savedAssessment._id,
      results: mlResponse.data
    });

  } catch (error) {
    console.error("❌ Error in health assessment:", error.message);
    
    // Check if it's an ML API error
    if (error.code === 'ECONNREFUSED') {
      return res.json({
        success: false,
        message: "ML service is not running. Please start Flask API on port 5001"
      });
    }

    res.json({
      success: false,
      message: error.message || "Failed to process health assessment"
    });
  }
};

// ========================================
// 2. GET PATIENT'S ASSESSMENT HISTORY
// ========================================
export const getPatientAssessments = async (req, res) => {
  try {
    const { patientId } = req.params;

    const assessments = await healthAssessmentModel
      .find({ patientId: new mongoose.Types.ObjectId(patientId) })
      .sort({ assessmentDate: -1 });

    res.json({
      success: true,
      count: assessments.length,
      assessments: assessments.map(a => ({
        id: a._id,
        assessmentDate: a.assessmentDate,
        riskScore: a.mlResults?.overall_risk_score,
        riskLevel: a.mlResults?.risk_level,
        riskColor: a.mlResults?.risk_color,
        age: a.age,
        bmi: a.bmi
      }))
    });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ========================================
// 3. GET SPECIFIC ASSESSMENT DETAILS
// ========================================
export const getAssessmentDetails = async (req, res) => {
  try {
    const { assessmentId } = req.params;

    const assessment = await healthAssessmentModel
      .findById(assessmentId)
      .populate('patientId', 'name email phone image');

    if (!assessment) {
      return res.json({
        success: false,
        message: "Assessment not found"
      });
    }

    res.json({
      success: true,
      assessment: assessment
    });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ========================================
// 4. CHECK ML API HEALTH
// ========================================
export const checkMLApiHealth = async (req, res) => {
  try {
    const response = await axios.get(`${ML_API_URL}/health`, {
      timeout: 5000
    });

    res.json({
      success: true,
      message: "ML API is running",
      mlApiStatus: response.data
    });

  } catch (error) {
    res.json({
      success: false,
      message: "ML API is not running",
      error: error.message
    });
  }
};