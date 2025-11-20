import React, { useState } from 'react'
import { X, AlertTriangle } from 'lucide-react'
import ClinicalDataForm from './ClinicalDataForm'
import AnalysisResults from './AnalysisResults'
import LoadingPage from '../../all/LoadingPage'
import ErrorPage from '../../all/ErrorPage'
import { toast } from 'react-hot-toast'

const ReadmissionAnalysisModal = ({ 
  isOpen, 
  onClose, 
  patient, 
  patientHistory,
  appointmentId 
}) => {
  const [step, setStep] = useState('confirm') // 'confirm', 'form', 'loading', 'results', 'error'
  const [analysisResults, setAnalysisResults] = useState(null)
  const [error, setError] = useState(null)

  const handleStartAnalysis = () => {
    setStep('form')
  }

  const handleFormSubmit = async (clinicalData) => {
    setStep('loading')
    setError(null)
    
    try {
      // Direct API call to backend
      const response = await fetch('http://localhost:3000/api/doctor/analyzeReadmissionRisk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jeevancare_token')}` // Get token from localStorage
        },
        body: JSON.stringify({
          appointmentId,
          patientId: patient.id,
          patientHistory: patientHistory,
          clinicalData: clinicalData
        })
      })

      // Check if response is ok
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success && result.data) {
        // Pass result.data instead of result to the component
        setAnalysisResults(result.data)
        setStep('results')
        toast.success('Analysis completed successfully!')
      } else {
        throw new Error(result.message || 'Failed to analyze readmission risk')
      }
    } catch (error) {
      console.error('Analysis error:', error)
      setError(error.message || 'An unexpected error occurred during analysis')
      setStep('error')
      toast.error('Analysis failed. Please try again.')
    }
  }

  const handleRetry = () => {
    setError(null)
    setStep('form')
  }

  const handleCloseResults = () => {
    // Reset state and close modal
    setStep('confirm')
    setAnalysisResults(null)
    onClose()
  }

  if (!isOpen) return null

  // Full screen loading
  if (step === 'loading') {
    return <LoadingPage />
  }

  // Full screen error
  if (step === 'error') {
    return <ErrorPage error={error} onRetry={handleRetry} />
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-white/33 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
          
          {/* Header */}
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
            <h2 className="text-2xl font-bold text-gray-800">
              Readmission Risk Analysis
            </h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {step === 'confirm' && (
              <ConfirmationScreen 
                patient={patient}
                onStart={handleStartAnalysis}
                onCancel={onClose}
              />
            )}

            {step === 'form' && (
              <ClinicalDataForm 
                patient={patient}
                onSubmit={handleFormSubmit}
                onBack={() => setStep('confirm')}
              />
            )}

            {step === 'results' && analysisResults && (
              <AnalysisResults 
                results={analysisResults}
                patient={patient}
                onClose={handleCloseResults}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// CONFIRMATION SCREEN
// ============================================
const calculateAge = (dob) => {
  if (!dob) return 'N/A';
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  // Adjust if birthday hasn't occurred this year
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

const ConfirmationScreen = ({ patient, onStart, onCancel }) => {
  return (
    <div className="text-center py-8">
      <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <AlertTriangle className="w-10 h-10 text-red-600" />
      </div>

      <h3 className="text-2xl font-bold text-gray-800 mb-4">
        Cardiovascular Readmission Risk Analysis
      </h3>

      <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
        This will analyze <strong>{patient.firstName} {patient.lastName}</strong>'s 
        risk of hospital readmission due to cardiovascular reasons.
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 max-w-2xl mx-auto">
        <h4 className="font-semibold text-gray-800 mb-3">
          The analysis will evaluate:
        </h4>
        <div className="grid grid-cols-2 gap-3 text-left text-sm">
          <div className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">✓</span>
            <span>Cardiac function parameters</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">✓</span>
            <span>Critical lab results</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">✓</span>
            <span>Hospitalization history</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">✓</span>
            <span>Current medications</span>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 border rounded-xl p-4 mb-8 max-w-md mx-auto">
        <div className="text-sm text-gray-600 mb-2">Patient Information:</div>
        <div className="font-semibold">{patient.firstName} {patient.lastName}</div>
        <div className="text-sm text-gray-600">
          Age: {calculateAge(patient.dob) || 'N/A'} | Gender: {patient.gender || 'N/A'}
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={onCancel}
          className="px-6 py-3 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onStart}
          className="px-8 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-semibold hover:from-red-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl"
        >
          Start Analysis →
        </button>
      </div>
    </div>
  )
}

export default ReadmissionAnalysisModal