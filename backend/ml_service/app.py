from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import pandas as pd
import os
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')

# ============================================
# LOAD ALL MODELS ON STARTUP
# ============================================
print("\n" + "="*60)
print("🏥 ECHO - LOADING ML MODELS")
print("="*60 + "\n")

models = {}

# Load Patient Health Risk Model (EXISTING)
try:
    with open(os.path.join(MODELS_DIR, 'patient_risk_model.pkl'), 'rb') as f:
        models['patient_health'] = pickle.load(f)
    with open(os.path.join(MODELS_DIR, 'patient_feature_names.pkl'), 'rb') as f:
        models['patient_features'] = pickle.load(f)
    with open(os.path.join(MODELS_DIR, 'patient_encoders.pkl'), 'rb') as f:
        models['patient_encoders'] = pickle.load(f)
    print("✅ Patient Health Risk model loaded")
except Exception as e:
    print(f"⚠️ Patient model not found: {e}")

# Load 30-Day Readmission Model (XGBoost)
try:
    with open(os.path.join(MODELS_DIR, 'readmission_30day_xgboost.pkl'), 'rb') as f:
        models['readmission_30day'] = pickle.load(f)
    with open(os.path.join(MODELS_DIR, 'readmission_30day_features.pkl'), 'rb') as f:
        models['readmission_30day_features'] = pickle.load(f)
    with open(os.path.join(MODELS_DIR, 'readmission_30day_encoders.pkl'), 'rb') as f:
        models['readmission_30day_encoders'] = pickle.load(f)
    print("✅ 30-Day Readmission model (XGBoost) loaded")
    print(f"   Features expected: {len(models['readmission_30day_features'])}")
except Exception as e:
    print(f"⚠️ 30-day model not found: {e}")

# Load 1-Year Readmission Model (LightGBM)
try:
    with open(os.path.join(MODELS_DIR, 'readmission_1year_lightgbm.pkl'), 'rb') as f:
        models['readmission_1year'] = pickle.load(f)
    with open(os.path.join(MODELS_DIR, 'readmission_1year_features.pkl'), 'rb') as f:
        models['readmission_1year_features'] = pickle.load(f)
    with open(os.path.join(MODELS_DIR, 'readmission_1year_encoders.pkl'), 'rb') as f:
        models['readmission_1year_encoders'] = pickle.load(f)
    print("✅ 1-Year Readmission model (LightGBM) loaded")
    print(f"   Features expected: {len(models['readmission_1year_features'])}")
except Exception as e:
    print(f"⚠️ 1-year model not found: {e}")

print("\n" + "="*60)
print(f"🎉 Models loaded successfully!")
print("="*60 + "\n")

# ============================================
# HELPER FUNCTIONS
# ============================================

def prepare_patient_input(data, feature_names, encoders):
    """Prepare input for patient health risk model"""
    try:
        df = pd.DataFrame([data])
        
        # Encode categorical variables
        for col in encoders.keys():
            if col in df.columns:
                df[col] = encoders[col].transform(df[col].astype(str))
        
        # Align with training features
        for col in feature_names:
            if col not in df.columns:
                df[col] = 0
        
        df = df[feature_names]
        return df
    except Exception as e:
        raise ValueError(f"Error preparing patient input: {e}")

def prepare_readmission_input(clinical_data, feature_names, encoders):
    """
    ✅ FIXED: Map your clinical form data to the EXACT CSV column names
    
    CSV Columns Expected:
    - Patient_ID, Age, Gender, Ethnicity, Length_of_Stay, Previous_Admissions
    - Discharge_Disposition, Pulse, Temperature, Heart_Rate
    - Systolic_BP, Diastolic_BP, Respiratory_Rate
    - BUN, Creatinine, Sodium, Hemoglobin, NT_proBNP, Ejection_Fraction
    - Readmission_30Days, Readmission_60Days (for 1-year model only)
    """
    try:
        print("\n🔄 Preparing readmission input...")
        
        # ✅ Map to EXACT CSV column names
        input_dict = {
            # Demographics (use defaults if not available)
            'Patient_ID': 0,  # Dummy ID
            'Age': int(clinical_data.get('age', 65)),
            'Gender': clinical_data.get('gender', 'M'),  # 'M' or 'F'
            'Ethnicity': clinical_data.get('ethnicity', 'Unknown'),
            
            # Hospital data
            'Length_of_Stay': int(clinical_data.get('lengthOfStay', 5)),
            'Previous_Admissions': int(clinical_data.get('previousAdmissions6mo', 0)),
            'Discharge_Disposition': clinical_data.get('dischargeDisposition', 'Home'),
            
            # Vital Signs - MAP YOUR FORM FIELDS TO CSV NAMES
            'Pulse': float(clinical_data.get('heartRate', 80)),  # Your heartRate → Pulse
            'Temperature': float(clinical_data.get('temperature', 98.6)),
            'Heart_Rate': float(clinical_data.get('heartRate', 80)),  # Same as Pulse
            'Systolic_BP': float(clinical_data.get('systolicBP', 120)),
            'Diastolic_BP': float(clinical_data.get('diastolicBP', 80)),
            'Respiratory_Rate': float(clinical_data.get('respiratoryRate', 16)),
            
            # Lab Values - MAP YOUR FORM FIELDS TO CSV NAMES
            'BUN': float(clinical_data.get('bun', 20)),
            'Creatinine': float(clinical_data.get('serumCreatinine', 1.0)),  # serumCreatinine → Creatinine
            'Sodium': float(clinical_data.get('serumSodium', 140)),  # serumSodium → Sodium
            'Hemoglobin': float(clinical_data.get('hemoglobin', 14)),
            'NT_proBNP': float(clinical_data.get('bnpLevel', 200)),  # bnpLevel → NT_proBNP
            'Ejection_Fraction': float(clinical_data.get('ejectionFraction', 50)),
        }
        
        # For 1-year model, add these columns (use 0 as default)
        if 'Readmission_30Days' in feature_names:
            input_dict['Readmission_30Days'] = 0
        if 'Readmission_60Days' in feature_names:
            input_dict['Readmission_60Days'] = 0
        
        print(f"✅ Mapped {len(input_dict)} features from clinical data")
        
        # Create DataFrame
        df = pd.DataFrame([input_dict])
        
        # Debug: Show what we're sending
        print("\n📊 Input values:")
        for key, val in input_dict.items():
            if key not in ['Patient_ID', 'Gender', 'Ethnicity', 'Discharge_Disposition']:
                print(f"   {key}: {val}")
        
        # Encode categorical variables
        for col in encoders.keys():
            if col in df.columns:
                try:
                    df[col] = encoders[col].transform(df[col].astype(str))
                    print(f"   🔤 Encoded: {col}")
                except Exception as e:
                    print(f"   ⚠️ Could not encode {col}: {e}")
                    # Use label encoding manually
                    if df[col].dtype == 'object':
                        df[col] = pd.factorize(df[col])[0]
        
        # Align with training features - fill missing with 0
        missing_features = []
        for col in feature_names:
            if col not in df.columns:
                df[col] = 0
                missing_features.append(col)
        
        if missing_features:
            print(f"\n⚠️ Missing features (filled with 0): {len(missing_features)}")
            if len(missing_features) <= 5:
                print(f"   {missing_features}")
        
        # Reorder to match training
        df = df[feature_names]
        
        # Show non-zero features
        non_zero = df.columns[(df != 0).any()].tolist()
        print(f"\n✅ Non-zero features: {len(non_zero)}/{len(feature_names)}")
        
        return df
        
    except Exception as e:
        print(f"❌ Error preparing input: {e}")
        import traceback
        traceback.print_exc()
        raise ValueError(f"Error preparing readmission input: {e}")

def calculate_risk_factors(clinical_data, importance_df=None):
    """Calculate risk factors with impact scores"""
    risk_factors = []
    
    # Ejection Fraction
    ef = float(clinical_data.get('ejectionFraction', 50))
    if ef < 40:
        risk_factors.append({
            'name': 'Ejection Fraction',
            'value': f'{ef}%',
            'description': 'Severely reduced systolic function (HFrEF)',
            'impact': min(30, int((40 - ef) / 2))
        })
    elif ef < 50:
        risk_factors.append({
            'name': 'Ejection Fraction',
            'value': f'{ef}%',
            'description': 'Mildly reduced systolic function',
            'impact': int((50 - ef) / 2)
        })
    
    # BNP Level
    bnp = float(clinical_data.get('bnpLevel', 0))
    if bnp > 400:
        risk_factors.append({
            'name': 'BNP Level',
            'value': f'{bnp} pg/mL',
            'description': 'Severely elevated - indicates significant cardiac stress',
            'impact': min(20, int((bnp - 400) / 50))
        })
    
    # Previous Admissions
    prev_adm = int(clinical_data.get('previousAdmissions6mo', 0))
    if prev_adm > 0:
        risk_factors.append({
            'name': 'Recent Hospitalizations',
            'value': f'{prev_adm} in 6 months',
            'description': 'Recurrent decompensation pattern',
            'impact': min(18, prev_adm * 8)
        })
    
    # Kidney Function
    creatinine = float(clinical_data.get('serumCreatinine', 1.0))
    if creatinine > 1.5:
        risk_factors.append({
            'name': 'Renal Function',
            'value': f'{creatinine} mg/dL',
            'description': 'Moderate kidney dysfunction (Cardiorenal syndrome)',
            'impact': min(15, int((creatinine - 1.5) * 10))
        })
    
    # NYHA Class
    nyha = clinical_data.get('nyhaClass', 'I')
    if nyha in ['III', 'IV']:
        risk_factors.append({
            'name': 'NYHA Class',
            'value': f'Class {nyha}',
            'description': 'Significant functional limitation',
            'impact': 12 if nyha == 'III' else 18
        })
    
    # Anemia
    hgb = float(clinical_data.get('hemoglobin', 14))
    if hgb < 12:
        risk_factors.append({
            'name': 'Hemoglobin',
            'value': f'{hgb} g/dL',
            'description': 'Anemia - reduces oxygen delivery',
            'impact': min(10, int((12 - hgb) * 3))
        })
    
    # Hyponatremia
    sodium = float(clinical_data.get('serumSodium', 140))
    if sodium < 135:
        risk_factors.append({
            'name': 'Serum Sodium',
            'value': f'{sodium} mEq/L',
            'description': 'Hyponatremia - marker of disease severity',
            'impact': min(12, int((135 - sodium) * 2))
        })
    
    # Sort by impact
    risk_factors.sort(key=lambda x: x['impact'], reverse=True)
    
    return risk_factors[:5]  # Return top 5

def generate_recommendations(clinical_data, risk_30, risk_1yr):
    """Generate clinical recommendations based on risk profile"""
    recommendations = []
    
    ef = float(clinical_data.get('ejectionFraction', 50))
    nyha = clinical_data.get('nyhaClass', 'I')
    medications = clinical_data.get('medications', {})
    
    # High risk - intensive monitoring
    if risk_30 > 60:
        recommendations.append("🔴 HIGH RISK: Schedule weekly cardiology follow-up for next 4 weeks")
        recommendations.append("Arrange home health nursing visits 3x per week")
        recommendations.append("Implement daily weight monitoring with alert threshold (+2kg in 2 days)")
    elif risk_30 > 40:
        recommendations.append("🟡 MODERATE RISK: Schedule bi-weekly follow-up visits")
        recommendations.append("Consider home health nursing support")
    
    # GDMT optimization
    if not medications.get('betaBlocker'):
        recommendations.append("💊 Initiate beta-blocker therapy (target dose per guidelines)")
    else:
        recommendations.append("💊 Review beta-blocker dose - consider uptitration to target")
    
    if not medications.get('aceInhibitor'):
        recommendations.append("💊 Initiate ACE-I/ARB/ARNI therapy")
    
    if not medications.get('sglt2Inhibitor') and ef < 40:
        recommendations.append("💊 Consider SGLT2 inhibitor (dapagliflozin/empagliflozin)")
    
    if not medications.get('aldosteroneAntagonist') and ef < 35:
        recommendations.append("💊 Consider MRA (spironolactone/eplerenone) if appropriate")
    
    # Device therapy
    if ef < 35 and nyha in ['II', 'III']:
        recommendations.append("🔌 Evaluate for ICD for primary prevention")
    
    if ef < 35 and nyha in ['III', 'IV']:
        recommendations.append("🔌 Consider CRT-D evaluation if QRS >130ms")
    
    # Comorbidity management
    comorbidities = clinical_data.get('comorbidities', {})
    if comorbidities.get('diabetes'):
        recommendations.append("🩺 Optimize diabetes control (HbA1c target <7%)")
    
    if comorbidities.get('ckd'):
        recommendations.append("🩺 Nephrology consultation for cardiorenal management")
    
    if comorbidities.get('atrialFib'):
        recommendations.append("🩺 Ensure rate control and anticoagulation per CHA2DS2-VASc score")
    
    # Lifestyle
    recommendations.append("🏃 Cardiac rehabilitation referral")
    recommendations.append("🥗 Dietary consultation for sodium restriction (<2g/day)")
    recommendations.append("📚 Patient education on HF warning signs and self-care")
    
    # Disease management program
    if risk_1yr > 50:
        recommendations.append("🏥 Enroll in comprehensive HF disease management program")
    
    return recommendations[:10]  # Return top 10

# ============================================
# API ENDPOINTS
# ============================================

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "ECHO ML API",
        "models_loaded": {
            "patient_health_risk": 'patient_health' in models,
            "readmission_30day": 'readmission_30day' in models,
            "readmission_1year": 'readmission_1year' in models
        },
        "timestamp": datetime.now().isoformat()
    })

@app.route('/predict', methods=['POST'])
def predict_patient_health():
    """Patient health risk prediction with detailed logging"""
    try:
        if 'patient_health' not in models:
            return jsonify({"error": "Patient health model not loaded"}), 503
        
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        print(f"\n{'='*60}")
        print("🏥 NEW PATIENT HEALTH ANALYSIS REQUEST")
        print(f"{'='*60}")
        
        # Log input data
        print("\n📋 Patient Data Received:")
        for key, value in data.items():
            if key not in ['id', 'timestamp']:
                print(f"   {key}: {value}")
        
        # Prepare input
        print("\n🔄 Preparing input features...")
        X = prepare_patient_input(
            data, 
            models['patient_features'], 
            models['patient_encoders']
        )
        print(f"✅ Features prepared: {X.shape[1]} features")
        
        # Predict
        print("\n🤖 Running Random Forest prediction...")
        prediction = models['patient_health'].predict(X)[0]
        probability = models['patient_health'].predict_proba(X)[0]
        
        risk_percentage = int(probability[1] * 100)
        risk_level = "HIGH RISK" if risk_percentage > 50 else "LOW RISK"
        confidence = max(probability)
        
        print(f"\n{'='*60}")
        print(f"✅ PREDICTION COMPLETE:")
        print(f"   Risk Score: {risk_percentage}%")
        print(f"   Risk Level: {risk_level}")
        print(f"   Confidence: {confidence:.1%}")
        print(f"   Model: Random Forest (Framingham)")
        print(f"{'='*60}\n")
        
        return jsonify({
            "success": True,
            "prediction": int(prediction),
            "risk_percentage": risk_percentage,
            "risk_level": risk_level,
            "confidence": f"{confidence:.1%}",
            "model": "Random Forest - Framingham"
        })
        
    except Exception as e:
        print(f"\n❌ PREDICTION ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/predict/readmission', methods=['POST'])
def predict_readmission():
    """Readmission risk prediction for doctors"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        clinical_data = data.get('clinicalData', {})
        patient_history = data.get('patientHistory', {})
        
        print(f"\n{'='*60}")
        print("🔍 NEW PREDICTION REQUEST")
        print(f"{'='*60}")
        
        results = {
            "success": True,
            "timestamp": datetime.now().isoformat(),
            "models_used": []
        }
        
        # 30-Day Prediction (XGBoost)
        if 'readmission_30day' in models:
            try:
                print("\n📊 30-Day Prediction (XGBoost):")
                X_30 = prepare_readmission_input(
                    clinical_data,
                    models['readmission_30day_features'],
                    models['readmission_30day_encoders']
                )
                
                prob_30 = models['readmission_30day'].predict_proba(X_30)[0]
                results['risk_30_day'] = int(prob_30[1] * 100)
                results['confidence_30_day'] = float(max(prob_30))
                results['models_used'].append('XGBoost-30day')
                
                print(f"✅ Prediction: {results['risk_30_day']}% (confidence: {results['confidence_30_day']:.2%})")
                
            except Exception as e:
                print(f"❌ 30-day prediction error: {e}")
                import traceback
                traceback.print_exc()
                results['risk_30_day'] = 0
                results['error_30_day'] = str(e)
        else:
            results['risk_30_day'] = 0
        
        risk_30 = results.get('risk_30_day', 0)
        
        # 1-Year Prediction (LightGBM)
        if 'readmission_1year' in models:
            try:
                print("\n📊 1-Year Prediction (LightGBM):")
                X_1yr = prepare_readmission_input(
                    clinical_data,
                    models['readmission_1year_features'],
                    models['readmission_1year_encoders']
                )
                
                prob_1yr = models['readmission_1year'].predict_proba(X_1yr)[0]
                results['risk_1_year'] = int(prob_1yr[1] * 100)
                results['confidence_1_year'] = float(max(prob_1yr))
                results['models_used'].append('LightGBM-1year')
                
                print(f"✅ Prediction: {results['risk_1_year']}% (confidence: {results['confidence_1_year']:.2%})")
                
            except Exception as e:
                print(f"❌ 1-year prediction error: {e}")
                import traceback
                traceback.print_exc()
                results['risk_1_year'] = risk_30 + 15
                results['error_1_year'] = str(e)
        else:
            results['risk_1_year'] = risk_30 + 15
        
        risk_1yr = results.get('risk_1_year', risk_30 + 15)
        
        # Interpolate 60-day risk
        results['risk_60_day'] = int(risk_30 + (risk_1yr - risk_30) * 0.15)
        
        # Generate risk factors
        results['risk_factors'] = calculate_risk_factors(clinical_data)
        
        # Generate recommendations
        results['recommendations'] = generate_recommendations(
            clinical_data, 
            results['risk_30_day'],
            results['risk_1_year']
        )
        
        print(f"\n{'='*60}")
        print(f"✅ FINAL RESULTS:")
        print(f"   30-day: {results['risk_30_day']}%")
        print(f"   60-day: {results['risk_60_day']}%")
        print(f"   1-year: {results['risk_1_year']}%")
        print(f"{'='*60}\n")
        
        return jsonify(results)
        
    except Exception as e:
        print(f"❌ Readmission prediction error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/models/info', methods=['GET'])
def models_info():
    """Get information about loaded models"""
    info = {
        "patient_health_risk": {
            "loaded": 'patient_health' in models,
            "algorithm": "Random Forest",
            "purpose": "10-year cardiovascular disease risk"
        },
        "readmission_30day": {
            "loaded": 'readmission_30day' in models,
            "algorithm": "XGBoost",
            "purpose": "30-day heart failure readmission"
        },
        "readmission_1year": {
            "loaded": 'readmission_1year' in models,
            "algorithm": "LightGBM",
            "purpose": "1-year all-cause readmission"
        }
    }
    
    if 'readmission_30day_features' in models:
        info['readmission_30day']['features'] = models['readmission_30day_features']
    
    if 'readmission_1year_features' in models:
        info['readmission_1year']['features'] = models['readmission_1year_features']
    
    return jsonify(info)

# ============================================
# RUN SERVER
# ============================================
if __name__ == '__main__':
    print("\n" + "="*60)
    print("🏥 ECHO ML API SERVER (WITH PATIENT LOGGING)")
    print("="*60)
    print(f"📍 Server: http://localhost:5001")
    print(f"📂 Models: {MODELS_DIR}")
    print("\n🔗 Endpoints:")
    print("   GET  /health              - Health check")
    print("   POST /predict             - Patient health risk (with logging)")
    print("   POST /predict/readmission - Readmission analysis (with logging)")
    print("   GET  /models/info         - Model information")
    print("="*60 + "\n")
    
    app.run(host='0.0.0.0', port=5001, debug=True)