# ============================================
# ENHANCED HEALTH RISK PREDICTION MODEL TRAINING
# With Comprehensive Metrics Tracking
# ============================================

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import (
    classification_report, accuracy_score, roc_auc_score, confusion_matrix,
    precision_score, recall_score, f1_score, matthews_corrcoef,
    balanced_accuracy_score, cohen_kappa_score, log_loss
)
from imblearn.over_sampling import SMOTE
from imblearn.combine import SMOTETomek
import pickle
import warnings
import json
import os
from pathlib import Path
from datetime import datetime
warnings.filterwarnings('ignore')

print("✅ Libraries imported successfully!")
print("\n" + "="*60)
print("🏥 ECHO - ENHANCED ML TRAINING PIPELINE")
print("="*60 + "\n")

# ============================================
# METRICS COLLECTOR CLASS
# ============================================
class MetricsCollector:
    def __init__(self):
        self.all_metrics = {}
        
    def calculate_metrics(self, model_name, y_true, y_pred, y_proba, training_time=None):
        """Calculate comprehensive metrics for a model"""
        metrics = {
            "model_name": model_name,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "sample_size": {
                "total": len(y_true),
                "positive_class": int(np.sum(y_true)),
                "negative_class": int(len(y_true) - np.sum(y_true))
            }
        }
        
        # Basic metrics
        metrics["accuracy"] = float(accuracy_score(y_true, y_pred))
        metrics["balanced_accuracy"] = float(balanced_accuracy_score(y_true, y_pred))
        
        # Classification metrics
        metrics["precision"] = float(precision_score(y_true, y_pred, average='binary', zero_division=0))
        metrics["recall"] = float(recall_score(y_true, y_pred, average='binary', zero_division=0))
        metrics["f1_score"] = float(f1_score(y_true, y_pred, average='binary', zero_division=0))
        metrics["specificity"] = self._calculate_specificity(y_true, y_pred)
        
        # Advanced metrics
        metrics["matthews_corrcoef"] = float(matthews_corrcoef(y_true, y_pred))
        metrics["cohen_kappa"] = float(cohen_kappa_score(y_true, y_pred))
        
        # Probability-based metrics
        if y_proba is not None and len(np.unique(y_true)) == 2:
            metrics["roc_auc"] = float(roc_auc_score(y_true, y_proba[:, 1]))
            metrics["log_loss"] = float(log_loss(y_true, y_proba))
        else:
            metrics["roc_auc"] = None
            metrics["log_loss"] = None
        
        # Confusion matrix
        cm = confusion_matrix(y_true, y_pred)
        metrics["confusion_matrix"] = {
            "true_negative": int(cm[0][0]) if cm.shape[0] > 1 else 0,
            "false_positive": int(cm[0][1]) if cm.shape[0] > 1 else 0,
            "false_negative": int(cm[1][0]) if cm.shape[0] > 1 else 0,
            "true_positive": int(cm[1][1]) if cm.shape[0] > 1 else 0
        }
        
        # Derived metrics
        tn, fp, fn, tp = (metrics["confusion_matrix"]["true_negative"],
                          metrics["confusion_matrix"]["false_positive"],
                          metrics["confusion_matrix"]["false_negative"],
                          metrics["confusion_matrix"]["true_positive"])
        
        metrics["positive_predictive_value"] = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        metrics["negative_predictive_value"] = tn / (tn + fn) if (tn + fn) > 0 else 0.0
        metrics["false_positive_rate"] = fp / (fp + tn) if (fp + tn) > 0 else 0.0
        metrics["false_negative_rate"] = fn / (fn + tp) if (fn + tp) > 0 else 0.0
        
        # Training time
        if training_time:
            metrics["training_time_seconds"] = float(training_time)
        
        return metrics
    
    def _calculate_specificity(self, y_true, y_pred):
        """Calculate specificity (true negative rate)"""
        cm = confusion_matrix(y_true, y_pred)
        if cm.shape[0] > 1:
            tn, fp = cm[0][0], cm[0][1]
            return float(tn / (tn + fp)) if (tn + fp) > 0 else 0.0
        return 0.0
    
    def add_model_metrics(self, metrics):
        """Add metrics for a model"""
        self.all_metrics[metrics["model_name"]] = metrics
    
    def save_metrics(self, filepath):
        """Save all metrics to JSON file"""
        with open(filepath, 'w') as f:
            json.dump(self.all_metrics, f, indent=2)
        print(f"✅ Metrics saved to: {filepath}")
    
    def print_summary(self):
        """Print a summary of all models"""
        print("\n" + "="*80)
        print("📊 MODEL PERFORMANCE SUMMARY")
        print("="*80)
        
        for model_name, metrics in self.all_metrics.items():
            print(f"\n{'─'*80}")
            print(f"🔹 {model_name.upper()}")
            print(f"{'─'*80}")
            print(f"Timestamp: {metrics['timestamp']}")
            print(f"Sample Size: {metrics['sample_size']['total']} "
                  f"(Positive: {metrics['sample_size']['positive_class']}, "
                  f"Negative: {metrics['sample_size']['negative_class']})")
            
            print(f"\n  Core Metrics:")
            print(f"    • Accuracy:          {metrics['accuracy']:.4f} ({metrics['accuracy']*100:.2f}%)")
            print(f"    • Balanced Accuracy: {metrics['balanced_accuracy']:.4f} ({metrics['balanced_accuracy']*100:.2f}%)")
            print(f"    • Precision:         {metrics['precision']:.4f}")
            print(f"    • Recall:            {metrics['recall']:.4f}")
            print(f"    • F1-Score:          {metrics['f1_score']:.4f}")
            print(f"    • Specificity:       {metrics['specificity']:.4f}")
            
            if metrics['roc_auc'] is not None:
                print(f"\n  Advanced Metrics:")
                print(f"    • ROC-AUC:           {metrics['roc_auc']:.4f}")
                print(f"    • Log Loss:          {metrics['log_loss']:.4f}")
                print(f"    • Matthews Coef:     {metrics['matthews_corrcoef']:.4f}")
                print(f"    • Cohen's Kappa:     {metrics['cohen_kappa']:.4f}")
            
            cm = metrics['confusion_matrix']
            print(f"\n  Confusion Matrix:")
            print(f"    ┌─────────────────┬──────────┬──────────┐")
            print(f"    │                 │ Pred Neg │ Pred Pos │")
            print(f"    ├─────────────────┼──────────┼──────────┤")
            print(f"    │ Actual Negative │   {cm['true_negative']:>5}  │   {cm['false_positive']:>5}  │")
            print(f"    │ Actual Positive │   {cm['false_negative']:>5}  │   {cm['true_positive']:>5}  │")
            print(f"    └─────────────────┴──────────┴──────────┘")
            
            if 'training_time_seconds' in metrics:
                print(f"\n  Training Time: {metrics['training_time_seconds']:.2f} seconds")

# Initialize metrics collector
metrics_collector = MetricsCollector()

# ============================================
# 0. SETUP DIRECTORIES
# ============================================
print("📁 Setting up directory structure...")

script_dir = Path(__file__).parent
ml_service_root = script_dir.parent if script_dir.name == 'notebooks' else script_dir

data_dir = ml_service_root / 'data'
models_dir = ml_service_root / 'models'

models_dir.mkdir(exist_ok=True)
data_dir.mkdir(exist_ok=True)

print(f"📂 Working directory: {ml_service_root}")
print(f"📂 Data directory: {data_dir}")
print(f"📂 Models directory: {models_dir}")

# ============================================
# 1. LOAD ALL DATASETS
# ============================================
print("\n📂 Loading datasets...")

datasets_info = {
    'framingham': 'framingham.csv',
    'hf_30': 'GHW_HeartFailure_Readmission.csv',
    'hf_60': 'GHW_HeartFailure_Readmission_60Days.csv',
    'hf_1year': 'GHW_HeartFailure_Readmission_Combined.csv'
}

datasets = {}
for key, filename in datasets_info.items():
    filepath = data_dir / filename
    try:
        datasets[key] = pd.read_csv(filepath)
        print(f"✅ {key}: {datasets[key].shape} - {filepath}")
    except FileNotFoundError:
        print(f"⚠️ {filename} not found in {data_dir}")
        datasets[key] = None

df_framingham = datasets['framingham']
df_hf_30 = datasets['hf_30']
df_hf_60 = datasets['hf_60']
df_hf_1year = datasets['hf_1year']

available_count = sum(1 for df in datasets.values() if df is not None)
print(f"\n📊 Found {available_count}/{len(datasets)} datasets")

if available_count == 0:
    print("\n❌ ERROR: No CSV files found!")
    print(f"\n💡 Please place your CSV files in: {data_dir}")
    exit(1)

# ============================================
# 2. PREPROCESSING FUNCTION
# ============================================
def preprocess_dataset(df, dataset_name):
    print(f"\n🔄 Processing {dataset_name}...")
    df = df.copy()
    
    numeric_cols = df.select_dtypes(include=['float64', 'int64']).columns
    categorical_cols = df.select_dtypes(include=['object']).columns
    
    df[numeric_cols] = df[numeric_cols].fillna(df[numeric_cols].median())
    
    for col in categorical_cols:
        df[col] = df[col].fillna(df[col].mode()[0] if not df[col].mode().empty else 'Unknown')
    
    print(f"✅ {dataset_name} preprocessed!")
    return df

# ============================================
# 3. TRAIN PATIENT HEALTH RISK MODEL
# ============================================
print("\n" + "="*60)
print("🩺 TRAINING PATIENT HEALTH RISK MODEL (Random Forest)")
print("="*60)

if df_framingham is not None:
    import time
    start_time = time.time()
    
    df_framingham = preprocess_dataset(df_framingham, "Framingham")
    
    target_col = None
    for col in ['TenYearCHD', 'CHD', 'target', 'heartDisease', 'DEATH_EVENT']:
        if col in df_framingham.columns:
            target_col = col
            break
    
    if target_col is None:
        target_col = df_framingham.columns[-1]
    
    print(f"🎯 Target: {target_col}")
    print(f"Target distribution:\n{df_framingham[target_col].value_counts()}")
    
    X_patient = df_framingham.drop(columns=[target_col])
    y_patient = df_framingham[target_col]
    
    patient_encoders = {}
    for col in X_patient.select_dtypes(include=['object']).columns:
        le = LabelEncoder()
        X_patient[col] = le.fit_transform(X_patient[col].astype(str))
        patient_encoders[col] = le
    
    X_train_p, X_test_p, y_train_p, y_test_p = train_test_split(
        X_patient, y_patient, test_size=0.2, random_state=42, stratify=y_patient
    )
    
    print("🚀 Training Random Forest...")
    patient_model = RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1,
        class_weight='balanced'
    )
    
    patient_model.fit(X_train_p, y_train_p)
    training_time = time.time() - start_time
    
    y_pred_p = patient_model.predict(X_test_p)
    y_proba_p = patient_model.predict_proba(X_test_p)
    
    # Collect metrics
    patient_metrics = metrics_collector.calculate_metrics(
        "patient_health_risk_rf",
        y_test_p,
        y_pred_p,
        y_proba_p,
        training_time
    )
    metrics_collector.add_model_metrics(patient_metrics)
    
    # Save model
    with open(models_dir / 'patient_risk_model.pkl', 'wb') as f:
        pickle.dump(patient_model, f)
    with open(models_dir / 'patient_feature_names.pkl', 'wb') as f:
        pickle.dump(X_patient.columns.tolist(), f)
    with open(models_dir / 'patient_encoders.pkl', 'wb') as f:
        pickle.dump(patient_encoders, f)
    
    print("✅ Patient model saved!")
else:
    print("⏭️ Skipping patient model (no data)")

# ============================================
# 4. TRAIN 30-DAY READMISSION MODEL
# ============================================
print("\n" + "="*60)
print("🔴 TRAINING 30-DAY READMISSION MODEL (XGBoost)")
print("="*60)

if df_hf_30 is not None:
    try:
        import xgboost as xgb
        import time
        start_time = time.time()
        
        df_hf_30 = preprocess_dataset(df_hf_30, "HF 30-day")
        
        target_col_30 = None
        for col in ['readmitted', 'readmission_30', 'DEATH_EVENT', 'target', 'Readmitted']:
            if col in df_hf_30.columns:
                target_col_30 = col
                break
        
        if target_col_30 is None:
            target_col_30 = df_hf_30.columns[-1]
        
        print(f"🎯 Target: {target_col_30}")
        print(f"Target distribution:\n{df_hf_30[target_col_30].value_counts()}")
        
        X_30 = df_hf_30.drop(columns=[target_col_30])
        y_30 = df_hf_30[target_col_30]
        
        encoders_30 = {}
        for col in X_30.select_dtypes(include=['object']).columns:
            le = LabelEncoder()
            X_30[col] = le.fit_transform(X_30[col].astype(str))
            encoders_30[col] = le
        
        print("⚖️ Applying SMOTE for class balance...")
        smote = SMOTE(random_state=42)
        X_30_balanced, y_30_balanced = smote.fit_resample(X_30, y_30)
        
        X_train_30, X_test_30, y_train_30, y_test_30 = train_test_split(
            X_30_balanced, y_30_balanced, test_size=0.2, random_state=42, stratify=y_30_balanced
        )
        
        print("🚀 Training XGBoost...")
        xgb_30 = xgb.XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            gamma=1,
            min_child_weight=3,
            random_state=42,
            eval_metric='logloss',
            use_label_encoder=False
        )
        
        xgb_30.fit(X_train_30, y_train_30)
        training_time = time.time() - start_time
        
        y_pred_30 = xgb_30.predict(X_test_30)
        y_proba_30 = xgb_30.predict_proba(X_test_30)
        
        # Collect metrics
        xgb_30_metrics = metrics_collector.calculate_metrics(
            "readmission_30day_xgboost",
            y_test_30,
            y_pred_30,
            y_proba_30,
            training_time
        )
        metrics_collector.add_model_metrics(xgb_30_metrics)
        
        # Feature importance
        feature_importance_30 = pd.DataFrame({
            'feature': X_30.columns,
            'importance': xgb_30.feature_importances_
        }).sort_values('importance', ascending=False)
        
        # Save
        with open(models_dir / 'readmission_30day_xgboost.pkl', 'wb') as f:
            pickle.dump(xgb_30, f)
        with open(models_dir / 'readmission_30day_features.pkl', 'wb') as f:
            pickle.dump(X_30.columns.tolist(), f)
        with open(models_dir / 'readmission_30day_encoders.pkl', 'wb') as f:
            pickle.dump(encoders_30, f)
        feature_importance_30.to_csv(models_dir / 'feature_importance_30day.csv', index=False)
        
        print("✅ 30-day readmission model saved!")
        
    except ImportError:
        print("⚠️ XGBoost not installed. Run: pip install xgboost")
    except Exception as e:
        print(f"❌ Error training 30-day model: {e}")
else:
    print("⏭️ Skipping 30-day model (no data)")

# ============================================
# 5. TRAIN 1-YEAR READMISSION MODEL
# ============================================
print("\n" + "="*60)
print("🟣 TRAINING 1-YEAR READMISSION MODEL (LightGBM)")
print("="*60)

if df_hf_1year is not None:
    try:
        import lightgbm as lgb
        import time
        start_time = time.time()
        
        df_hf_1year = preprocess_dataset(df_hf_1year, "HF 1-year")
        
        target_col_1yr = None
        for col in ['readmitted_1year', 'readmission', 'DEATH_EVENT', 'target', 'Readmitted']:
            if col in df_hf_1year.columns:
                target_col_1yr = col
                break
        
        if target_col_1yr is None:
            target_col_1yr = df_hf_1year.columns[-1]
        
        print(f"🎯 Target: {target_col_1yr}")
        print(f"Target distribution:\n{df_hf_1year[target_col_1yr].value_counts()}")
        
        X_1yr = df_hf_1year.drop(columns=[target_col_1yr])
        y_1yr = df_hf_1year[target_col_1yr]
        
        encoders_1yr = {}
        for col in X_1yr.select_dtypes(include=['object']).columns:
            le = LabelEncoder()
            X_1yr[col] = le.fit_transform(X_1yr[col].astype(str))
            encoders_1yr[col] = le
        
        print("⚖️ Applying SMOTETomek for class balance...")
        smote_tomek = SMOTETomek(random_state=42)
        X_1yr_balanced, y_1yr_balanced = smote_tomek.fit_resample(X_1yr, y_1yr)
        
        X_train_1yr, X_test_1yr, y_train_1yr, y_test_1yr = train_test_split(
            X_1yr_balanced, y_1yr_balanced, test_size=0.2, random_state=42, stratify=y_1yr_balanced
        )
        
        print("🚀 Training LightGBM...")
        lgb_1yr = lgb.LGBMClassifier(
            n_estimators=300,
            max_depth=8,
            learning_rate=0.03,
            num_leaves=50,
            subsample=0.8,
            colsample_bytree=0.8,
            min_child_samples=20,
            random_state=42,
            verbose=-1
        )
        
        lgb_1yr.fit(X_train_1yr, y_train_1yr)
        training_time = time.time() - start_time
        
        y_pred_1yr = lgb_1yr.predict(X_test_1yr)
        y_proba_1yr = lgb_1yr.predict_proba(X_test_1yr)
        
        # Collect metrics
        lgb_1yr_metrics = metrics_collector.calculate_metrics(
            "readmission_1year_lightgbm",
            y_test_1yr,
            y_pred_1yr,
            y_proba_1yr,
            training_time
        )
        metrics_collector.add_model_metrics(lgb_1yr_metrics)
        
        # Feature importance
        feature_importance_1yr = pd.DataFrame({
            'feature': X_1yr.columns,
            'importance': lgb_1yr.feature_importances_
        }).sort_values('importance', ascending=False)
        
        # Save
        with open(models_dir / 'readmission_1year_lightgbm.pkl', 'wb') as f:
            pickle.dump(lgb_1yr, f)
        with open(models_dir / 'readmission_1year_features.pkl', 'wb') as f:
            pickle.dump(X_1yr.columns.tolist(), f)
        with open(models_dir / 'readmission_1year_encoders.pkl', 'wb') as f:
            pickle.dump(encoders_1yr, f)
        feature_importance_1yr.to_csv(models_dir / 'feature_importance_1year.csv', index=False)
        
        print("✅ 1-year readmission model saved!")
        
    except ImportError:
        print("⚠️ LightGBM not installed. Run: pip install lightgbm")
    except Exception as e:
        print(f"❌ Error training 1-year model: {e}")
else:
    print("⏭️ Skipping 1-year model (no data)")

# ============================================
# 6. SAVE ALL METRICS
# ============================================
print("\n" + "="*60)
print("💾 SAVING COMPREHENSIVE METRICS")
print("="*60)

# Save detailed JSON metrics
metrics_collector.save_metrics(models_dir / 'model_metrics_detailed.json')

# Create a summary CSV for easy viewing
summary_data = []
for model_name, metrics in metrics_collector.all_metrics.items():
    summary_data.append({
        'Model': model_name,
        'Accuracy': f"{metrics['accuracy']:.4f}",
        'Balanced_Accuracy': f"{metrics['balanced_accuracy']:.4f}",
        'Precision': f"{metrics['precision']:.4f}",
        'Recall': f"{metrics['recall']:.4f}",
        'F1_Score': f"{metrics['f1_score']:.4f}",
        'ROC_AUC': f"{metrics['roc_auc']:.4f}" if metrics['roc_auc'] else "N/A",
        'Specificity': f"{metrics['specificity']:.4f}",
        'MCC': f"{metrics['matthews_corrcoef']:.4f}",
        'Training_Time_s': f"{metrics.get('training_time_seconds', 0):.2f}"
    })

summary_df = pd.DataFrame(summary_data)
summary_df.to_csv(models_dir / 'model_metrics_summary.csv', index=False)
print(f"✅ Summary CSV saved to: {models_dir / 'model_metrics_summary.csv'}")

# Print summary
metrics_collector.print_summary()

# ============================================
# 7. CREATE MODEL METADATA
# ============================================
metadata = {
    "models": {
        "patient_health_risk": {
            "algorithm": "Random Forest",
            "purpose": "10-year cardiovascular disease risk",
            "file": "patient_risk_model.pkl",
            "trained": df_framingham is not None
        },
        "readmission_30day": {
            "algorithm": "XGBoost",
            "purpose": "30-day heart failure readmission prediction",
            "file": "readmission_30day_xgboost.pkl",
            "trained": df_hf_30 is not None
        },
        "readmission_1year": {
            "algorithm": "LightGBM",
            "purpose": "1-year heart failure readmission prediction",
            "file": "readmission_1year_lightgbm.pkl",
            "trained": df_hf_1year is not None
        }
    },
    "training_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    "data_directory": str(data_dir),
    "models_directory": str(models_dir),
    "datasets_found": available_count,
    "metrics_files": {
        "detailed": "model_metrics_detailed.json",
        "summary": "model_metrics_summary.csv"
    }
}

with open(models_dir / 'model_metadata.json', 'w') as f:
    json.dump(metadata, f, indent=2)

# ============================================
# 8. FINAL SUMMARY
# ============================================
print("\n" + "="*60)
print("🎉 TRAINING COMPLETE!")
print("="*60)
print(f"\n📦 All files saved to: {models_dir}")
print(f"\n✅ Successfully trained: {len(metrics_collector.all_metrics)} model(s)")
print("\n📊 Metrics Files Generated:")
print("   ├── model_metrics_detailed.json  (Complete metrics)")
print("   ├── model_metrics_summary.csv    (Quick reference)")
print("   └── model_metadata.json          (Model info)")

if available_count > 0:
    print("\n" + "="*60)
    print("✅ Ready for Flask API integration!")
    print("="*60 + "\n")