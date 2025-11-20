import React, { useState } from 'react'
import { ChevronLeft } from 'lucide-react'

const ClinicalDataForm = ({ patient, onSubmit, onBack }) => {
const [formData, setFormData] = useState({
  // ===== DEMOGRAPHICS (NEW - REQUIRED BY MODEL) =====
  age: patient?.age || 72,
  gender: patient?.gender || 'Male',
  ethnicity: 'Asian',
  
  // ===== HOSPITAL STAY INFO (NEW - REQUIRED BY MODEL) =====
  lengthOfStay: 7,
  dischargeDisposition: 'Home',
  
  // ===== CARDIAC FUNCTION =====
  ejectionFraction: 25,
  nyhaClass: 'III',
  heartRate: 105,
  
  // ===== VITAL SIGNS (EXPANDED) =====
  systolicBP: 95,
  diastolicBP: 60,
  temperature: 98.6,
  respiratoryRate: 22,
  
  // ===== LAB RESULTS (EXPANDED) =====
  bnpLevel: 1250,
  serumCreatinine: 2.3,
  serumSodium: 130,
  hemoglobin: 9.8,
  potassium: 5.2,
  bun: 55, // NEW - Blood Urea Nitrogen
  
  // ===== HOSPITALIZATION HISTORY =====
  previousAdmissions6mo: 3,
  previousAdmissions1yr: 5,
  daysSinceLastDischarge: 12,
  
  // ===== CURRENT MEDICATIONS =====
  medications: {
    aceInhibitor: true,
    betaBlocker: false,
    diuretic: true,
    aldosteroneAntagonist: false,
    sglt2Inhibitor: false
  },
  
  // ===== COMORBIDITIES =====
  comorbidities: {
    diabetes: true,
    atrialFib: true,
    ckd: true,
    copd: true
  }
})

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleCheckboxChange = (category, field) => {
    setFormData(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: !prev[category][field]
      }
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h4 className="font-semibold text-gray-800 mb-2">
          Clinical Data Entry - Enhanced ML Risk Assessment
        </h4>
        <p className="text-sm text-gray-600">
          Please provide the following information for accurate risk assessment.
          Fields marked with * are required.
        </p>
      </div>

      {/* Demographics (NEW SECTION) */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 text-gray-800">
          👤 Patient Demographics
        </h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Age *
            </label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => handleInputChange('age', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 72"
              min="0"
              max="120"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gender *
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ethnicity
            </label>
            <select
              value={formData.ethnicity}
              onChange={(e) => handleInputChange('ethnicity', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Caucasian">Caucasian</option>
              <option value="African American">African American</option>
              <option value="Hispanic">Hispanic</option>
              <option value="Asian">Asian</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Hospital Stay Info (NEW SECTION) */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 text-gray-800">
          🏥 Current Hospitalization
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Length of Stay (days)
            </label>
            <input
              type="number"
              value={formData.lengthOfStay}
              onChange={(e) => handleInputChange('lengthOfStay', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 5"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">Current admission duration</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discharge Disposition
            </label>
            <select
              value={formData.dischargeDisposition}
              onChange={(e) => handleInputChange('dischargeDisposition', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Home">Home</option>
              <option value="Home with Home Health">Home with Home Health</option>
              <option value="SNF">Skilled Nursing Facility</option>
              <option value="Rehab">Rehabilitation Facility</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cardiac Function */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 text-gray-800">
          🫀 Cardiac Function
        </h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ejection Fraction (%) *
            </label>
            <input
              type="number"
              value={formData.ejectionFraction}
              onChange={(e) => handleInputChange('ejectionFraction', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 35"
              min="0"
              max="100"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              NYHA Class *
            </label>
            <select
              value={formData.nyhaClass}
              onChange={(e) => handleInputChange('nyhaClass', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select class</option>
              <option value="I">Class I - No limitation</option>
              <option value="II">Class II - Slight limitation</option>
              <option value="III">Class III - Marked limitation</option>
              <option value="IV">Class IV - Severe limitation</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Heart Rate (bpm) *
            </label>
            <input
              type="number"
              value={formData.heartRate}
              onChange={(e) => handleInputChange('heartRate', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 75"
              required
            />
          </div>
        </div>
      </div>

      {/* Vital Signs (EXPANDED) */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 text-gray-800">
          🩺 Vital Signs
        </h4>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Systolic BP (mmHg) *
            </label>
            <input
              type="number"
              value={formData.systolicBP}
              onChange={(e) => handleInputChange('systolicBP', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 130"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Diastolic BP (mmHg) *
            </label>
            <input
              type="number"
              value={formData.diastolicBP}
              onChange={(e) => handleInputChange('diastolicBP', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 85"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Temperature (°F)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.temperature}
              onChange={(e) => handleInputChange('temperature', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="98.6"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Respiratory Rate
            </label>
            <input
              type="number"
              value={formData.respiratoryRate}
              onChange={(e) => handleInputChange('respiratoryRate', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="16"
            />
            <p className="text-xs text-gray-500 mt-1">breaths/min</p>
          </div>
        </div>
      </div>

      {/* Lab Results (EXPANDED) */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 text-gray-800">
          🧪 Critical Lab Results
        </h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              BNP/NT-proBNP (pg/mL) *
            </label>
            <input
              type="number"
              value={formData.bnpLevel}
              onChange={(e) => handleInputChange('bnpLevel', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 850"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Serum Creatinine (mg/dL) *
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.serumCreatinine}
              onChange={(e) => handleInputChange('serumCreatinine', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 1.9"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              BUN (mg/dL)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.bun}
              onChange={(e) => handleInputChange('bun', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 25"
            />
            <p className="text-xs text-gray-500 mt-1">Blood Urea Nitrogen</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Serum Sodium (mEq/L) *
            </label>
            <input
              type="number"
              value={formData.serumSodium}
              onChange={(e) => handleInputChange('serumSodium', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 138"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hemoglobin (g/dL) *
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.hemoglobin}
              onChange={(e) => handleInputChange('hemoglobin', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 12.5"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Potassium (mEq/L) *
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.potassium}
              onChange={(e) => handleInputChange('potassium', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 4.2"
              required
            />
          </div>
        </div>
      </div>

      {/* Hospitalization History */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 text-gray-800">
          📊 Hospitalization History
        </h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              HF Admissions (Last 6 months)
            </label>
            <input
              type="number"
              value={formData.previousAdmissions6mo}
              onChange={(e) => handleInputChange('previousAdmissions6mo', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="0"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              HF Admissions (Last 1 year)
            </label>
            <input
              type="number"
              value={formData.previousAdmissions1yr}
              onChange={(e) => handleInputChange('previousAdmissions1yr', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="0"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Days Since Last Discharge
            </label>
            <input
              type="number"
              value={formData.daysSinceLastDischarge}
              onChange={(e) => handleInputChange('daysSinceLastDischarge', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 30"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Current Medications */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 text-gray-800">
          💊 Current HF Medications
        </h4>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: 'aceInhibitor', label: 'ACE Inhibitor / ARB / ARNI' },
            { key: 'betaBlocker', label: 'Beta-blocker (e.g., Carvedilol, Metoprolol)' },
            { key: 'diuretic', label: 'Loop Diuretic (e.g., Furosemide)' },
            { key: 'aldosteroneAntagonist', label: 'MRA (Spironolactone/Eplerenone)' },
            { key: 'sglt2Inhibitor', label: 'SGLT2 Inhibitor (Dapagliflozin/Empagliflozin)' }
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.medications[key]}
                onChange={() => handleCheckboxChange('medications', key)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Comorbidities */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 text-gray-800">
          🔍 Comorbidities
        </h4>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: 'diabetes', label: 'Diabetes Mellitus (Type 1 or 2)' },
            { key: 'atrialFib', label: 'Atrial Fibrillation / Flutter' },
            { key: 'ckd', label: 'Chronic Kidney Disease (Stage 3+)' },
            { key: 'copd', label: 'COPD / Chronic Lung Disease' }
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.comorbidities[key]}
                onChange={() => handleCheckboxChange('comorbidities', key)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-between pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          type="submit"
          className="px-8 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-semibold hover:from-red-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl"
        >
          Analyze Risk →
        </button>
      </div>
    </form>
  )
}

export default ClinicalDataForm