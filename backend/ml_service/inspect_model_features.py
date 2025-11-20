#!/usr/bin/env python3
"""
Diagnostic script to check what features your ML models expect
Run this in your ml_service directory
"""

import pickle
import os
import json
from pathlib import Path

# Adjust this path to your models directory
MODELS_DIR = Path(__file__).parent / 'models'

print("\n" + "="*70)
print("🔍 ML MODEL FEATURE INSPECTOR")
print("="*70 + "\n")

print(f"📂 Looking in: {MODELS_DIR}\n")

# Check 30-day model
print("="*70)
print("📋 30-DAY READMISSION MODEL (XGBoost)")
print("="*70)

try:
    feature_file = MODELS_DIR / 'readmission_30day_features.pkl'
    
    if not feature_file.exists():
        print(f"❌ File not found: {feature_file}")
    else:
        with open(feature_file, 'rb') as f:
            features_30 = pickle.load(f)
        
        print(f"✅ Model expects {len(features_30)} features\n")
        print("📝 ALL FEATURES THE MODEL EXPECTS:")
        print("-" * 70)
        
        for i, feat in enumerate(features_30, 1):
            print(f"   {i:3d}. {feat}")
        
        # Save to text file
        with open('model_features_30day.txt', 'w') as f:
            f.write("30-DAY READMISSION MODEL FEATURES\n")
            f.write("="*70 + "\n\n")
            for i, feat in enumerate(features_30, 1):
                f.write(f"{i:3d}. {feat}\n")
        
        print(f"\n💾 Saved to: model_features_30day.txt")

except Exception as e:
    print(f"❌ Error: {e}")

print("\n" + "="*70)
print("📋 1-YEAR READMISSION MODEL (LightGBM)")
print("="*70)

try:
    feature_file = MODELS_DIR / 'readmission_1year_features.pkl'
    
    if not feature_file.exists():
        print(f"❌ File not found: {feature_file}")
    else:
        with open(feature_file, 'rb') as f:
            features_1yr = pickle.load(f)
        
        print(f"✅ Model expects {len(features_1yr)} features\n")
        print("📝 ALL FEATURES THE MODEL EXPECTS:")
        print("-" * 70)
        
        for i, feat in enumerate(features_1yr, 1):
            print(f"   {i:3d}. {feat}")
        
        # Save to text file
        with open('model_features_1year.txt', 'w') as f:
            f.write("1-YEAR READMISSION MODEL FEATURES\n")
            f.write("="*70 + "\n\n")
            for i, feat in enumerate(features_1yr, 1):
                f.write(f"{i:3d}. {feat}\n")
        
        print(f"\n💾 Saved to: model_features_1year.txt")

except Exception as e:
    print(f"❌ Error: {e}")

print("\n" + "="*70)
print("🎯 NEXT STEPS:")
print("="*70)
print("""
1. Check the .txt files created above
2. Compare them with your clinical form fields
3. You need to create a mapping between your form data and model features
4. I'll provide the fix based on what features the models expect
""")