import numpy as np
import pandas as pd
from feature_mapper import map_form_to_features

def predict_health_risk(form_data, model, feature_names, encoders):
    """
    Main prediction function
    """
    
    # Step 1: Map form data to model features
    features = map_form_to_features(form_data, feature_names)
    
    # Step 2: Make prediction
    prediction = model.predict(features)
    probability = model.predict_proba(features)
    
    # Step 3: Calculate risk score (0-100%)
    risk_score = int(probability[0][1] * 100)
    
    # Step 4: Determine risk level
    if risk_score >= 70:
        risk_level = "CRITICAL"
        risk_color = "red"
    elif risk_score >= 50:
        risk_level = "HIGH"
        risk_color = "orange"
    elif risk_score >= 30:
        risk_level = "MODERATE"
        risk_color = "yellow"
    else:
        risk_level = "LOW"
        risk_color = "green"
    
    # Step 5: Calculate risk breakdown
    risk_breakdown = {
        "days_30": max(15, risk_score - 20),
        "days_60": max(20, risk_score - 10),
        "year_1": risk_score
    }
    
    # Step 6: Identify risk factors
    risk_factors = identify_risk_factors(form_data, risk_score)
    
    # Step 7: Predict possible conditions
    health_conditions = predict_conditions(form_data, risk_score)
    
    # Step 8: Calculate hospitalization risk
    hospitalization_risk = {
        "emergency_visit": max(10, int(risk_score * 0.5)),
        "planned_admission": max(15, int(risk_score * 0.6)),
        "icu_admission": max(5, int(risk_score * 0.2)),
        "overall": max(20, int(risk_score * 0.8))
    }
    
    # Step 9: Generate recommendations
    recommendations = generate_recommendations(form_data, risk_score, risk_factors)
    
    return {
        "overall_risk_score": risk_score,
        "risk_level": risk_level,
        "risk_color": risk_color,
        "risk_breakdown": risk_breakdown,
        "risk_factors": risk_factors,
        "health_conditions": health_conditions,
        "hospitalization_risk": hospitalization_risk,
        "recommendations": recommendations
    }


def identify_risk_factors(form_data, base_risk):
    """Identify key risk factors from form data"""
    factors = []
    
    # Smoking
    if form_data.get('smokingStatus') in ['Light', 'Moderate', 'Heavy']:
        impact = 25 if form_data['smokingStatus'] == 'Heavy' else 15
        factors.append({
            "factor": "Current Smoking",
            "impact": impact,
            "severity": "critical" if impact > 20 else "high",
            "description": "Smoking significantly increases cardiovascular risk",
            "icon": "🚬"
        })
    
    # Age
    age = int(form_data.get('age', 0))
    if age > 60:
        factors.append({
            "factor": f"Age Above 60 (Age: {age})",
            "impact": 10,
            "severity": "medium",
            "description": "Age-related cardiovascular risk factor",
            "icon": "🎂"
        })
    
    # Family history
    if form_data.get('familyHeartDisease'):
        factors.append({
            "factor": "Family History of Heart Disease",
            "impact": 18,
            "severity": "high",
            "description": "Genetic predisposition to heart conditions",
            "icon": "👨‍👩‍👧‍👦"
        })
    
    # Physical activity
    if form_data.get('physicalActivity') == 'Sedentary':
        factors.append({
            "factor": "Sedentary Lifestyle",
            "impact": 12,
            "severity": "medium",
            "description": "Low physical activity increases health risks",
            "icon": "💺"
        })
    
    # Stress
    if form_data.get('stressLevel') in ['High', 'Very High']:
        factors.append({
            "factor": "High Stress Level",
            "impact": 8,
            "severity": "medium",
            "description": "Chronic stress affects heart health",
            "icon": "😰"
        })
    
    # Diabetes
    if form_data.get('diabetes'):
        factors.append({
            "factor": "Diabetes",
            "impact": 20,
            "severity": "critical",
            "description": "Diabetes increases cardiovascular complications",
            "icon": "💉"
        })
    
    # Hypertension
    if form_data.get('hypertension'):
        factors.append({
            "factor": "Hypertension",
            "impact": 18,
            "severity": "high",
            "description": "High blood pressure damages blood vessels",
            "icon": "🩺"
        })
    
    # BMI
    bmi = float(form_data.get('bmi', 0)) if form_data.get('bmi') else None
    if bmi and bmi >= 30:
        factors.append({
            "factor": f"Obesity (BMI: {bmi})",
            "impact": 15,
            "severity": "high",
            "description": "Obesity increases cardiovascular strain",
            "icon": "⚖️"
        })
    
    return sorted(factors, key=lambda x: x['impact'], reverse=True)[:5]


def predict_conditions(form_data, risk_score):
    """Predict possible health conditions"""
    conditions = []
    
    base_prob = risk_score * 0.9
    
    conditions.append({
        "condition": "Coronary Artery Disease",
        "probability": min(90, int(base_prob)),
        "severity": "high" if base_prob > 50 else "medium",
        "description": "Narrowing or blockage of coronary arteries",
        "icon": "❤️",
        "symptoms": ["Chest pain", "Shortness of breath", "Fatigue"]
    })
    
    conditions.append({
        "condition": "Hypertensive Heart Disease",
        "probability": min(85, int(base_prob * 0.8)),
        "severity": "high" if base_prob > 60 else "medium",
        "description": "Heart damage due to high blood pressure",
        "icon": "🩺",
        "symptoms": ["Headaches", "Chest pain", "Fatigue"]
    })
    
    conditions.append({
        "condition": "Heart Failure",
        "probability": min(70, int(base_prob * 0.65)),
        "severity": "medium",
        "description": "Heart unable to pump blood efficiently",
        "icon": "💔",
        "symptoms": ["Swelling", "Fatigue", "Irregular heartbeat"]
    })
    
    conditions.append({
        "condition": "Arrhythmia",
        "probability": min(60, int(base_prob * 0.55)),
        "severity": "medium",
        "description": "Irregular heart rhythm",
        "icon": "💓",
        "symptoms": ["Palpitations", "Dizziness", "Chest discomfort"]
    })
    
    return sorted(conditions, key=lambda x: x['probability'], reverse=True)


def generate_recommendations(form_data, risk_score, risk_factors):
    """Generate personalized recommendations"""
    recommendations = []
    
    # Critical recommendations
    if risk_score >= 70:
        recommendations.append({
            "priority": "urgent",
            "category": "Medical Consultation",
            "recommendation": "Schedule appointment with cardiologist within 3-5 days",
            "icon": "🏥"
        })
        recommendations.append({
            "priority": "urgent",
            "category": "Diagnostic Tests",
            "recommendation": "ECG, Echocardiogram, and Cardiac Stress Test recommended",
            "icon": "📋"
        })
    
    # Smoking cessation
    if form_data.get('smokingStatus') in ['Light', 'Moderate', 'Heavy']:
        recommendations.append({
            "priority": "high",
            "category": "Lifestyle Changes",
            "recommendation": "Immediate smoking cessation program essential",
            "icon": "🚭"
        })
    
    # Physical activity
    if form_data.get('physicalActivity') == 'Sedentary':
        recommendations.append({
            "priority": "high",
            "category": "Physical Activity",
            "recommendation": "Start with 20-30 minutes daily walking, gradually increase",
            "icon": "🚶"
        })
    
    # Diet
    recommendations.append({
        "priority": "medium",
        "category": "Diet Modification",
        "recommendation": "Low sodium, heart-healthy diet with more fruits and vegetables",
        "icon": "🥗"
    })
    
    # Stress management
    if form_data.get('stressLevel') in ['High', 'Very High']:
        recommendations.append({
            "priority": "medium",
            "category": "Stress Management",
            "recommendation": "Practice meditation, yoga, or stress-reduction techniques",
            "icon": "🧘"
        })
    
    # Regular monitoring
    recommendations.append({
        "priority": "low",
        "category": "Regular Monitoring",
        "recommendation": "Blood pressure and heart rate monitoring at home",
        "icon": "📊"
    })
    
    return recommendations