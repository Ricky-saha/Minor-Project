import pandas as pd
import numpy as np

def map_form_to_features(form_data, feature_names):
    """
    Map React form data to model features
    """
    
    # Create empty dataframe with model features
    features = pd.DataFrame(columns=feature_names)
    
    # Add a single row
    features.loc[0] = 0
    
    # Map age
    if 'age' in features.columns:
        features['age'] = int(form_data.get('age', 50))
    
    # Map gender (1=Male, 0=Female)
    if 'sex' in features.columns:
        features['sex'] = 1 if form_data.get('gender') == 'Male' else 0
    elif 'gender' in features.columns:
        features['gender'] = 1 if form_data.get('gender') == 'Male' else 0
    
    # Map BMI
    if 'BMI' in features.columns:
        bmi = form_data.get('bmi')
        if bmi:
            features['BMI'] = float(bmi)
        elif form_data.get('height') and form_data.get('weight'):
            height_m = float(form_data['height']) / 100
            features['BMI'] = float(form_data['weight']) / (height_m ** 2)
    
    # Map smoking
    if 'currentSmoker' in features.columns:
        smoking_map = {
            'Never': 0,
            'Former': 0,
            'Light': 1,
            'Moderate': 1,
            'Heavy': 1
        }
        features['currentSmoker'] = smoking_map.get(form_data.get('smokingStatus'), 0)
    
    if 'cigsPerDay' in features.columns:
        cigs_map = {
            'Never': 0,
            'Former': 0,
            'Light': 5,
            'Moderate': 10,
            'Heavy': 20
        }
        features['cigsPerDay'] = cigs_map.get(form_data.get('smokingStatus'), 0)
    
    # Map medical conditions
    if 'diabetes' in features.columns:
        features['diabetes'] = 1 if form_data.get('diabetes') else 0
    
    if 'BPMeds' in features.columns:
        features['BPMeds'] = 1 if form_data.get('hypertension') else 0
    
    if 'prevalentHyp' in features.columns:
        features['prevalentHyp'] = 1 if form_data.get('hypertension') else 0
    
    if 'prevalentStroke' in features.columns:
        features['prevalentStroke'] = 0  # Not in form
    
    # Estimate blood pressure based on conditions
    if 'sysBP' in features.columns:
        if form_data.get('hypertension'):
            features['sysBP'] = 145
        else:
            features['sysBP'] = 120
    
    if 'diaBP' in features.columns:
        if form_data.get('hypertension'):
            features['diaBP'] = 92
        else:
            features['diaBP'] = 80
    
    # Estimate cholesterol
    if 'totChol' in features.columns:
        if form_data.get('highCholesterol'):
            features['totChol'] = 250
        else:
            features['totChol'] = 200
    
    # Estimate heart rate based on activity
    if 'heartRate' in features.columns:
        activity_hr = {
            'Sedentary': 80,
            'Light': 75,
            'Moderate': 70,
            'Active': 65,
            'VeryActive': 60
        }
        features['heartRate'] = activity_hr.get(form_data.get('physicalActivity'), 75)
    
    # Estimate glucose
    if 'glucose' in features.columns:
        if form_data.get('diabetes'):
            features['glucose'] = 140
        else:
            features['glucose'] = 95
    
    # Fill any remaining missing values with median
    features = features.fillna(features.median())
    
    return features