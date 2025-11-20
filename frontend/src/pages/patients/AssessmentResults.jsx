import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import axios from 'axios'
import LoadingPage from '../../components/all/LoadingPage'
import ErrorPage from '../../components/all/ErrorPage'



export default function AssessmentResults() {
  const location = useLocation()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)
  
  // Get form data from navigation state
  const formData = location.state?.formData || {}
  const bmi = location.state?.bmi || null
  
  // Fetch ML prediction on component mount
  useEffect(() => {
    const fetchPrediction = async () => {
  try {
    setLoading(true)
    
    // Get patient ID and token from localStorage
    const patientId = localStorage.getItem('jeevancare_user') 
      ? JSON.parse(localStorage.getItem('jeevancare_user')).id 
      : 'TEMP_USER_' + Date.now()
    
    const token = localStorage.getItem('jeevancare_token')
    
    // Add patientId and bmi to form data
    const assessmentData = {
      ...formData,
      bmi: parseFloat(bmi),
      patientId: patientId
    }
    
    console.log('📋 Submitting assessment:', assessmentData)
    
    // Call Express backend
    const response = await axios.post(
      'http://localhost:3000/api/health/submit-assessment',
      assessmentData,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }
    )
    
    console.log('✅ API Response:', response.data)
    
    if (response.data.success) {
      setResults(response.data.results)
    } else {
      setError(response.data.message || 'Failed to get prediction')
    }
    
  } catch (err) {
    console.error('❌ Error:', err)
    console.error('Error details:', err.response?.data)
    setError(err.response?.data?.message || err.message || 'Failed to connect to server')
  } finally {
    setLoading(false)
  }
}
    
    // Only fetch if we have form data
    if (formData && Object.keys(formData).length > 0) {
      fetchPrediction()
    } else {
      setError('No assessment data found. Please complete the health assessment first.')
      setLoading(false)
    }
  }, [])

  if (loading) {
    return <LoadingPage />
  }

  if (error) {
    return (
      <ErrorPage 
        error={error}
        onRetry={() => navigate('/analyse/Health')}
      />
    )
  }

  // No results
  if (!results) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-green-50 flex items-center justify-center'>
        <div className='text-center'>
          <p className='text-gray-600'>No results available</p>
          <button
            onClick={() => navigate('/analyse/Health')}
            className='mt-4 bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-3 rounded-xl font-semibold'
          >
            Take Assessment
          </button>
        </div>
      </div>
    )
  }

  // ============================================================
  // TRANSFORM API RESPONSE TO MATCH EXPECTED STRUCTURE
  // ============================================================
  const normalizedResults = {
    overall_risk_score: results.risk_percentage || 0,
    risk_level: results.risk_level || 'UNKNOWN',
    confidence: results.confidence || 'N/A',
    model: results.model || 'Unknown',
    
    // Generate risk breakdown based on overall score
    risk_breakdown: results.risk_breakdown || {
      days_30: Math.max(0, (results.risk_percentage || 0) - 20),
      days_60: Math.max(0, (results.risk_percentage || 0) - 10),
      year_1: results.risk_percentage || 0
    },
    
    // Generate risk factors based on form data and risk level
    risk_factors: results.risk_factors || generateRiskFactors(formData, results.risk_percentage),
    
    // Health conditions (empty for now, can be enhanced later)
    health_conditions: results.health_conditions || generateHealthConditions(results.risk_percentage),
    
    // Calculate hospitalization risks based on overall risk
    hospitalization_risk: results.hospitalization_risk || {
      emergency_visit: Math.round((results.risk_percentage || 0) * 0.5),
      planned_admission: Math.round((results.risk_percentage || 0) * 0.6),
      icu_admission: Math.round((results.risk_percentage || 0) * 0.2),
      overall: Math.round((results.risk_percentage || 0) * 0.7)
    },
    
    // Generate recommendations based on risk level
    recommendations: results.recommendations || generateRecommendations(results.risk_percentage, results.risk_level),
    
    // Doctors list (empty for now)
    recommended_doctors: results.recommended_doctors || []
  }

  // Helper functions
  const getRiskColor = (score) => {
    if (score >= 70) return { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-50', border: 'border-red-200' }
    if (score >= 50) return { bg: 'bg-orange-500', text: 'text-orange-600', light: 'bg-orange-50', border: 'border-orange-200' }
    if (score >= 30) return { bg: 'bg-yellow-500', text: 'text-yellow-600', light: 'bg-yellow-50', border: 'border-yellow-200' }
    return { bg: 'bg-green-500', text: 'text-green-600', light: 'bg-green-50', border: 'border-green-200' }
  }
  
  const getRiskLabel = (score) => {
    if (score >= 70) return 'CRITICAL'
    if (score >= 50) return 'HIGH'
    if (score >= 30) return 'MODERATE'
    return 'LOW'
  }
  
  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'urgent': return 'bg-red-100 text-red-700 border-red-300'
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-300'
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      case 'low': return 'bg-green-100 text-green-700 border-green-300'
      default: return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }
  
  const riskColor = getRiskColor(normalizedResults.overall_risk_score)
  

  
  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-green-50 py-8 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-7xl mx-auto'>
        
        {/* Header */}
        <div className='text-center mb-8'>
          <div className='inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-green-500/10 backdrop-blur-sm rounded-full border border-blue-200 shadow-sm mb-4'>
            <div className='w-2 h-2 bg-gradient-to-r from-blue-500 to-green-500 rounded-full animate-pulse'></div>
            <span className='bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent text-sm font-medium'>
              Assessment Complete
            </span>
          </div>
          
          <h1 className='text-3xl md:text-4xl font-bold text-gray-900 mb-2'>
            Your <span className='bg-gradient-to-r from-blue-600 via-cyan-600 to-green-600 bg-clip-text text-transparent'>
              Health Risk Assessment
            </span>
          </h1>
          <p className='text-gray-600'>Analyzed on {new Date().toLocaleDateString('en-IN', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
          })}</p>
          <p className='text-sm text-gray-500 mt-2'>Model: {normalizedResults.model} | Confidence: {normalizedResults.confidence}</p>
        </div>
        
        {/* Overall Risk Score - Hero Section */}
        <div className='bg-white rounded-3xl shadow-2xl border border-blue-100 p-8 mb-8 relative overflow-hidden'>
          <div className='absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-400/10 to-transparent rounded-full blur-3xl'></div>
          
          <div className='relative z-10 text-center'>
            <h2 className='text-2xl font-bold text-gray-800 mb-6'>Overall Cardiovascular Risk Score</h2>
            
            {/* Risk Meter */}
            <div className='max-w-md mx-auto mb-6'>
              <div className='relative pt-1'>
                <div className='flex items-center justify-between mb-2'>
                  <span className='text-sm text-gray-600'>Low Risk</span>
                  <span className='text-sm text-gray-600'>High Risk</span>
                </div>
                <div className='overflow-hidden h-4 mb-4 text-xs flex rounded-full bg-gray-200'>
                  <div 
                    style={{ width: `${normalizedResults.overall_risk_score}%` }}
                    className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${riskColor.bg} transition-all duration-1000`}
                  ></div>
                </div>
              </div>
              
              <div className='text-center'>
                <div className={`inline-block px-8 py-4 rounded-2xl ${riskColor.light} border-2 ${riskColor.border}`}>
                  <div className={`text-6xl font-bold ${riskColor.text} mb-2`}>
                    {normalizedResults.overall_risk_score}%
                  </div>
                  <div className={`text-xl font-semibold ${riskColor.text} uppercase tracking-wide`}>
                    {normalizedResults.risk_level}
                  </div>
                </div>
              </div>
            </div>
            
            <p className='text-gray-600 text-lg max-w-2xl mx-auto'>
              {normalizedResults.overall_risk_score >= 70 && 
                'You have significantly elevated risk for cardiovascular events. Immediate medical consultation is strongly recommended.'}
              {normalizedResults.overall_risk_score >= 50 && normalizedResults.overall_risk_score < 70 && 
                'You have elevated risk for cardiovascular events. Consultation with a specialist is recommended within the next few days.'}
              {normalizedResults.overall_risk_score >= 30 && normalizedResults.overall_risk_score < 50 && 
                'You have moderate risk for cardiovascular events. Consider lifestyle modifications and regular check-ups.'}
              {normalizedResults.overall_risk_score < 30 && 
                'You have low risk for cardiovascular events. Maintain your healthy lifestyle and regular monitoring.'}
            </p>
          </div>
        </div>
        
        {/* Risk Breakdown Timeline */}
        <div className='bg-white rounded-3xl shadow-2xl border border-blue-100 p-8 mb-8'>
          <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-6'>
            📊 Risk Timeline Breakdown
          </h2>
          
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            {/* 30 Days */}
            <div className='bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-200'>
              <div className='text-center'>
                <div className='text-4xl mb-3'>📅</div>
                <h3 className='font-bold text-gray-800 text-lg mb-2'>30-Day Risk</h3>
                <div className='relative pt-1 mb-3'>
                  <div className='overflow-hidden h-3 text-xs flex rounded-full bg-blue-200'>
                    <div 
                      style={{ width: `${normalizedResults.risk_breakdown.days_30}%` }}
                      className='shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-blue-500 to-cyan-500'
                    ></div>
                  </div>
                </div>
                <div className='text-3xl font-bold text-blue-600'>{normalizedResults.risk_breakdown.days_30}%</div>
                <p className='text-sm text-gray-600 mt-2'>Short-term readmission risk</p>
              </div>
            </div>
            
            {/* 60 Days */}
            <div className='bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl p-6 border-2 border-orange-200'>
              <div className='text-center'>
                <div className='text-4xl mb-3'>📆</div>
                <h3 className='font-bold text-gray-800 text-lg mb-2'>60-Day Risk</h3>
                <div className='relative pt-1 mb-3'>
                  <div className='overflow-hidden h-3 text-xs flex rounded-full bg-orange-200'>
                    <div 
                      style={{ width: `${normalizedResults.risk_breakdown.days_60}%` }}
                      className='shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-orange-500 to-yellow-500'
                    ></div>
                  </div>
                </div>
                <div className='text-3xl font-bold text-orange-600'>{normalizedResults.risk_breakdown.days_60}%</div>
                <p className='text-sm text-gray-600 mt-2'>Medium-term event risk</p>
              </div>
            </div>
            
            {/* 1 Year */}
            <div className='bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl p-6 border-2 border-red-200'>
              <div className='text-center'>
                <div className='text-4xl mb-3'>🗓️</div>
                <h3 className='font-bold text-gray-800 text-lg mb-2'>1-Year Risk</h3>
                <div className='relative pt-1 mb-3'>
                  <div className='overflow-hidden h-3 text-xs flex rounded-full bg-red-200'>
                    <div 
                      style={{ width: `${normalizedResults.risk_breakdown.year_1}%` }}
                      className='shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-red-500 to-pink-500'
                    ></div>
                  </div>
                </div>
                <div className='text-3xl font-bold text-red-600'>{normalizedResults.risk_breakdown.year_1}%</div>
                <p className='text-sm text-gray-600 mt-2'>Long-term cardiovascular risk</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Risk Factors Identified */}
        {normalizedResults.risk_factors.length > 0 && (
          <div className='bg-white rounded-3xl shadow-2xl border border-blue-100 p-8 mb-8'>
            <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-6'>
              ⚠️ Key Risk Factors Identified
            </h2>
            
            <div className='space-y-4'>
              {normalizedResults.risk_factors.map((factor, index) => (
                <div key={index} className='bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-xl p-5 hover:shadow-lg transition-shadow'>
                  <div className='flex items-start gap-4'>
                    <div className='text-4xl'>{factor.icon}</div>
                    <div className='flex-1'>
                      <div className='flex items-center justify-between mb-2'>
                        <h3 className='font-bold text-gray-800 text-lg'>{factor.factor}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          factor.severity === 'critical' ? 'bg-red-200 text-red-800' :
                          factor.severity === 'high' ? 'bg-orange-200 text-orange-800' :
                          'bg-yellow-200 text-yellow-800'
                        }`}>
                          +{factor.impact}% Risk
                        </span>
                      </div>
                      <p className='text-gray-600'>{factor.description}</p>
                      <div className='mt-3'>
                        <div className='flex items-center gap-2'>
                          <div className='flex-1 bg-gray-200 rounded-full h-2'>
                            <div 
                              className={`h-2 rounded-full ${
                                factor.severity === 'critical' ? 'bg-red-500' :
                                factor.severity === 'high' ? 'bg-orange-500' :
                                'bg-yellow-500'
                              }`}
                              style={{ width: `${Math.min(factor.impact * 3, 100)}%` }}
                            ></div>
                          </div>
                          <span className='text-sm font-semibold text-gray-700'>{factor.impact}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Possible Health Conditions */}
        {normalizedResults.health_conditions.length > 0 && (
          <div className='bg-white rounded-3xl shadow-2xl border border-blue-100 p-8 mb-8'>
            <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-6'>
              🏥 Possible Health Conditions
            </h2>
            <p className='text-gray-600 mb-6'>Based on your risk profile, here are potential conditions to watch for:</p>
            
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              {normalizedResults.health_conditions.map((condition, index) => (
                <div key={index} className='bg-gradient-to-br from-blue-50 to-green-50 border-2 border-blue-200 rounded-xl p-6 hover:shadow-lg transition-shadow'>
                  <div className='flex items-start gap-4'>
                    <div className='text-4xl'>{condition.icon}</div>
                    <div className='flex-1'>
                      <h3 className='font-bold text-gray-800 text-lg mb-2'>{condition.condition}</h3>
                      <div className='mb-3'>
                        <div className='flex items-center justify-between mb-1'>
                          <span className='text-sm text-gray-600'>Probability</span>
                          <span className='text-sm font-bold text-blue-600'>{condition.probability}%</span>
                        </div>
                        <div className='w-full bg-gray-200 rounded-full h-2'>
                          <div 
                            className={`h-2 rounded-full ${getRiskColor(condition.probability).bg}`}
                            style={{ width: `${condition.probability}%` }}
                          ></div>
                        </div>
                      </div>
                      <p className='text-sm text-gray-600 mb-3'>{condition.description}</p>
                      {condition.symptoms && condition.symptoms.length > 0 && (
                        <div className='bg-white rounded-lg p-3 border border-blue-100'>
                          <p className='text-xs font-semibold text-gray-700 mb-1'>Common Symptoms:</p>
                          <div className='flex flex-wrap gap-2'>
                            {condition.symptoms.map((symptom, idx) => (
                              <span key={idx} className='text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full'>
                                {symptom}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Hospitalization Risk */}
        <div className='bg-white rounded-3xl shadow-2xl border border-blue-100 p-8 mb-8'>
          <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-6'>
            🏨 Hospital Admission Risk Analysis
          </h2>
          <p className='text-gray-600 mb-6'>Probability of requiring hospital care in the next 12 months:</p>
          
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
            <div className='bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-6 text-center'>
              <div className='text-4xl mb-3'>🚑</div>
              <h3 className='font-semibold text-gray-800 mb-2'>Emergency Visit</h3>
              <div className='text-3xl font-bold text-orange-600 mb-2'>
                {normalizedResults.hospitalization_risk.emergency_visit}%
              </div>
              <div className='w-full bg-gray-200 rounded-full h-2'>
                <div 
                  className='h-2 rounded-full bg-orange-500'
                  style={{ width: `${normalizedResults.hospitalization_risk.emergency_visit}%` }}
                ></div>
              </div>
            </div>
            
            <div className='bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-6 text-center'>
              <div className='text-4xl mb-3'>🏥</div>
              <h3 className='font-semibold text-gray-800 mb-2'>Planned Admission</h3>
              <div className='text-3xl font-bold text-blue-600 mb-2'>
                {normalizedResults.hospitalization_risk.planned_admission}%
              </div>
              <div className='w-full bg-gray-200 rounded-full h-2'>
                <div 
                  className='h-2 rounded-full bg-blue-500'
                  style={{ width: `${normalizedResults.hospitalization_risk.planned_admission}%` }}
                ></div>
              </div>
            </div>
            
            <div className='bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 rounded-xl p-6 text-center'>
              <div className='text-4xl mb-3'>🚨</div>
              <h3 className='font-semibold text-gray-800 mb-2'>ICU Admission</h3>
              <div className='text-3xl font-bold text-red-600 mb-2'>
                {normalizedResults.hospitalization_risk.icu_admission}%
              </div>
              <div className='w-full bg-gray-200 rounded-full h-2'>
                <div 
                  className='h-2 rounded-full bg-red-500'
                  style={{ width: `${normalizedResults.hospitalization_risk.icu_admission}%` }}
                ></div>
              </div>
            </div>
            
            <div className='bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6 text-center'>
              <div className='text-4xl mb-3'>📊</div>
              <h3 className='font-semibold text-gray-800 mb-2'>Overall Risk</h3>
              <div className='text-3xl font-bold text-purple-600 mb-2'>
                {normalizedResults.hospitalization_risk.overall}%
              </div>
              <div className='w-full bg-gray-200 rounded-full h-2'>
                <div 
                  className='h-2 rounded-full bg-purple-500'
                  style={{ width: `${normalizedResults.hospitalization_risk.overall}%` }}
                ></div>
              </div>
            </div>
          </div>
          
          <div className='mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4'>
            <div className='flex items-start gap-3'>
              <span className='text-2xl'>💡</span>
              <div className='text-sm text-gray-700'>
                <p className='font-semibold text-gray-800 mb-1'>What This Means:</p>
                <p>These percentages indicate the likelihood of requiring different types of hospital care. Early intervention and lifestyle changes can significantly reduce these risks.</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Personalized Recommendations */}
        <div className='bg-white rounded-3xl shadow-2xl border border-blue-100 p-8 mb-8'>
          <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-6'>
            💡 Personalized Health Recommendations
          </h2>
          
          <div className='space-y-4'>
            {normalizedResults.recommendations.map((rec, index) => (
              <div key={index} className='bg-gradient-to-r from-blue-50 to-green-50 border-2 border-blue-200 rounded-xl p-5 hover:shadow-lg transition-shadow'>
                <div className='flex items-start gap-4'>
                  <div className='text-3xl'>{rec.icon}</div>
                  <div className='flex-1'>
                    <div className='flex items-start justify-between mb-2'>
                      <div>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase mb-2 ${getPriorityColor(rec.priority)} border`}>
                          {rec.priority} Priority
                        </span>
                        <h3 className='font-bold text-gray-800 text-lg'>{rec.category}</h3>
                      </div>
                    </div>
                    <p className='text-gray-700'>{rec.recommendation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className='bg-white rounded-3xl shadow-2xl border border-blue-100 p-8'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <button 
              onClick={() => window.print()}
              className='flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-green-600 text-white py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-green-700 hover:shadow-lg transition-all'
            >
              <span>📄</span>
              <span>Download Report PDF</span>
            </button>
            
            <button 
              onClick={() => navigate('/analyse/Health')}
              className='flex items-center justify-center gap-2 border-2 border-blue-500 text-blue-600 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all'
            >
              <span>🔄</span>
              <span>Take Test Again</span>
            </button>
            
            <button 
              onClick={() => navigate('/doctors')}
              className='flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-blue-600 text-white py-4 rounded-xl font-semibold hover:from-green-700 hover:to-blue-700 hover:shadow-lg transition-all'
            >
              <span>🏥</span>
              <span>View All Doctors</span>
            </button>
          </div>
        </div>
        
        {/* Disclaimer */}
        <div className='mt-8 bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6'>
          <div className='flex items-start gap-3'>
            <span className='text-3xl'>⚠️</span>
            <div className='text-sm text-gray-700'>
              <p className='font-bold text-gray-800 mb-2'>Important Medical Disclaimer:</p>
              <p className='mb-2'>
                This assessment is for informational purposes only and should not be considered as medical advice, diagnosis, or treatment. 
                The risk scores are estimates based on statistical models and your self-reported information.
              </p>
              <p className='mb-2'>
                <strong>Please consult with a qualified healthcare professional</strong> for proper medical evaluation, diagnosis, and treatment. 
                If you experience severe symptoms like chest pain, difficulty breathing, or other emergency signs, 
                call emergency services (112) immediately.
              </p>
              <p>
                This tool is designed to raise awareness about cardiovascular health risks and encourage timely medical consultation. 
                It does not replace professional medical judgment.
              </p>
            </div>
          </div>
        </div>
        
        {/* Trust Badges */}
        <div className='mt-8 text-center'>
          <div className='flex flex-wrap justify-center items-center gap-6 text-sm text-gray-600'>
            <div className='flex items-center gap-2'>
              <span className='text-xl'>🔒</span>
              <span>Your Data is Secure & Private</span>
            </div>
            <div className='flex items-center gap-2'>
              <span className='text-xl'>✅</span>
              <span>AI-Powered Analysis</span>
            </div>
            <div className='flex items-center gap-2'>
              <span className='text-xl'>👨‍⚕️</span>
              <span>Verified Medical Information</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// HELPER FUNCTIONS TO GENERATE MISSING DATA
// ============================================================

function generateRiskFactors(formData, riskScore) {
  const factors = []
  
  // Smoking
  if (formData.smokingStatus === 'current_smoker') {
    factors.push({
      factor: 'Current Smoking',
      impact: 25,
      severity: 'critical',
      description: 'Smoking significantly increases cardiovascular risk',
      icon: '🚬'
    })
  }
  
  // Family history
  if (formData.familyHeartDisease) {
    factors.push({
      factor: 'Family History of Heart Disease',
      impact: 18,
      severity: 'high',
      description: 'Genetic predisposition to heart conditions',
      icon: '👨‍👩‍👧‍👦'
    })
  }
  
  // Physical activity
  if (formData.physicalActivity === 'sedentary') {
    factors.push({
      factor: 'Sedentary Lifestyle',
      impact: 12,
      severity: 'medium',
      description: 'Low physical activity increases health risks',
      icon: '💺'
    })
  }
  
  // Age
  if (formData.age >= 60) {
    factors.push({
      factor: 'Age Above 60',
      impact: 10,
      severity: 'medium',
      description: 'Age-related cardiovascular risk factor',
      icon: '🎂'
    })
  }
  
  // Stress
  if (formData.stressLevel === 'high' || formData.stressLevel === 'very_high') {
    factors.push({
      factor: 'High Stress Level',
      impact: 8,
      severity: 'medium',
      description: 'Chronic stress affects heart health',
      icon: '😰'
    })
  }
  
  // Diabetes
  if (formData.diabetes) {
    factors.push({
      factor: 'Diabetes',
      impact: 15,
      severity: 'high',
      description: 'Diabetes increases cardiovascular risk',
      icon: '🩸'
    })
  }
  
  // Hypertension
  if (formData.hypertension) {
    factors.push({
      factor: 'Hypertension',
      impact: 14,
      severity: 'high',
      description: 'High blood pressure damages arteries',
      icon: '🩺'
    })
  }
  
  // If no specific factors found, add a generic one
  if (factors.length === 0) {
    factors.push({
      factor: 'Based on Assessment',
      impact: riskScore,
      severity: riskScore >= 70 ? 'critical' : riskScore >= 50 ? 'high' : 'medium',
      description: 'Risk calculated from your health assessment',
      icon: '📊'
    })
  }
  
  return factors.slice(0, 5) // Return max 5 factors
}

function generateHealthConditions(riskScore) {
  if (riskScore < 30) {
    return [] // Low risk - no conditions to show
  }
  
  const conditions = []
  
  if (riskScore >= 50) {
    conditions.push({
      condition: 'Coronary Artery Disease',
      probability: Math.min(65, riskScore + 5),
      severity: 'high',
      description: 'Narrowing or blockage of coronary arteries',
      icon: '❤️',
      symptoms: ['Chest pain', 'Shortness of breath', 'Fatigue']
    })
  }
  
  if (riskScore >= 40) {
    conditions.push({
      condition: 'Hypertensive Heart Disease',
      probability: Math.min(52, riskScore - 8),
      severity: riskScore >= 60 ? 'high' : 'medium',
      description: 'Heart damage due to high blood pressure',
      icon: '🩺',
      symptoms: ['Headaches', 'Chest pain', 'Fatigue']
    })
  }
  
  if (riskScore >= 30) {
    conditions.push({
      condition: 'Arrhythmia',
      probability: Math.min(38, riskScore - 10),
      severity: 'medium',
      description: 'Irregular heart rhythm',
      icon: '💓',
      symptoms: ['Palpitations', 'Dizziness', 'Chest discomfort']
    })
  }
  
  return conditions
}

function generateRecommendations(riskScore, riskLevel) {
  const recommendations = []
  
  // Urgent recommendations for high risk
  if (riskScore >= 70) {
    recommendations.push({
      priority: 'urgent',
      category: 'Medical Consultation',
      recommendation: 'Schedule appointment with cardiologist within 3-5 days',
      icon: '🏥'
    })
    recommendations.push({
      priority: 'urgent',
      category: 'Diagnostic Tests',
      recommendation: 'ECG, Echocardiogram, and Cardiac Stress Test recommended',
      icon: '📋'
    })
  } else if (riskScore >= 50) {
    recommendations.push({
      priority: 'high',
      category: 'Medical Consultation',
      recommendation: 'Consult with a healthcare provider within the next week',
      icon: '🏥'
    })
  } else if (riskScore >= 30) {
    recommendations.push({
      priority: 'medium',
      category: 'Medical Consultation',
      recommendation: 'Schedule a routine check-up with your doctor',
      icon: '🏥'
    })
  } else {
    recommendations.push({
      priority: 'low',
      category: 'Regular Monitoring',
      recommendation: 'Continue regular health check-ups and maintain healthy lifestyle',
      icon: '✅'
    })
  }
  
  // Lifestyle recommendations
  recommendations.push({
    priority: riskScore >= 50 ? 'high' : 'medium',
    category: 'Physical Activity',
    recommendation: riskScore >= 50 
      ? 'Start with 20-30 minutes daily walking, gradually increase intensity'
      : 'Maintain at least 150 minutes of moderate exercise per week',
    icon: '🚶'
  })
  
  recommendations.push({
    priority: 'medium',
    category: 'Diet Modification',
    recommendation: 'Follow a heart-healthy diet with more fruits, vegetables, and whole grains',
    icon: '🥗'
  })
  
  recommendations.push({
    priority: 'medium',
    category: 'Stress Management',
    recommendation: 'Practice stress-reduction techniques like meditation or yoga',
    icon: '🧘'
  })
  
  recommendations.push({
    priority: 'low',
    category: 'Regular Monitoring',
    recommendation: 'Monitor blood pressure and heart rate at home regularly',
    icon: '📊'
  })
  
  return recommendations
}