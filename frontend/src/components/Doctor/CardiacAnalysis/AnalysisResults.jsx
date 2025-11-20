import React, { useRef } from 'react'
import { Printer, TrendingUp } from 'lucide-react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { useReactToPrint } from 'react-to-print'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

const AnalysisResults = ({ results, patient, onClose }) => {
  const printRef = useRef()

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  })
  console.log(results);

  // Ensure we have valid data
  if (!results) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">No analysis results available.</p>
      </div>
    )
  }

  // Chart data
  const chartData = {
    labels: ['30 Days', '60 Days', '1 Year'],
    datasets: [
      {
        label: 'Readmission Risk (%)',
        data: [
          results.risk_30_day || 0,
          results.risk_60_day || 0,
          results.risk_1_year || 0
        ],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        pointRadius: 6,
        pointHoverRadius: 8
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => `Risk: ${context.parsed.y}%`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (value) => value + '%'
        }
      }
    }
  }

  const getRiskLevel = (percentage) => {
    if (percentage >= 70) return { text: 'VERY HIGH', color: 'red', bgColor: 'bg-red-100', textColor: 'text-red-700' }
    if (percentage >= 50) return { text: 'HIGH', color: 'orange', bgColor: 'bg-orange-100', textColor: 'text-orange-700' }
    if (percentage >= 30) return { text: 'MODERATE', color: 'yellow', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700' }
    return { text: 'LOW', color: 'green', bgColor: 'bg-green-100', textColor: 'text-green-700' }
  }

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
  }

  return (
    <div className="space-y-6">
      {/* Print Button Section */}
      <div className="flex justify-end gap-3">
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print Report
        </button>
      </div>

      {/* Printable Content */}
      <div ref={printRef} className="space-y-6">
        {/* Patient Info Header */}
        <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-4 border border-blue-200">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-lg text-gray-800">
                {patient.firstName} {patient.lastName}
              </h3>
              <p className="text-sm text-gray-600">
                Age: {calculateAge(patient.dob)} | Gender: {patient.gender || 'N/A'}
              </p>
            </div>
            <div className="text-right text-sm text-gray-600">
              Analysis Date: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Risk Scores */}
        <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-red-600" />
            Readmission Risk Scores
          </h3>

          <div className="grid grid-cols-3 gap-4">
            {/* 30-Day Risk */}
            <div className="text-center p-4 bg-gradient-to-br from-red-50 to-pink-50 rounded-xl border border-red-200">
              <div className="text-sm text-gray-600 mb-2">30-Day Risk</div>
              <div className="text-4xl font-bold text-red-600 mb-2">
                {results.risk_30_day || 0}%
              </div>
              <div className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getRiskLevel(results.risk_30_day || 0).bgColor} ${getRiskLevel(results.risk_30_day || 0).textColor}`}>
                {getRiskLevel(results.risk_30_day || 0).text}
              </div>
              <div className="mt-3 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-red-600 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${results.risk_30_day || 0}%` }}
                />
              </div>
            </div>

            {/* 60-Day Risk */}
            <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl border border-orange-200">
              <div className="text-sm text-gray-600 mb-2">60-Day Risk</div>
              <div className="text-4xl font-bold text-orange-600 mb-2">
                {results.risk_60_day || 0}%
              </div>
              <div className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getRiskLevel(results.risk_60_day || 0).bgColor} ${getRiskLevel(results.risk_60_day || 0).textColor}`}>
                {getRiskLevel(results.risk_60_day || 0).text}
              </div>
              <div className="mt-3 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-orange-600 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${results.risk_60_day || 0}%` }}
                />
              </div>
            </div>

            {/* 1-Year Risk */}
            <div className="text-center p-4 bg-gradient-to-br from-red-50 to-purple-50 rounded-xl border border-red-300">
              <div className="text-sm text-gray-600 mb-2">1-Year Risk</div>
              <div className="text-4xl font-bold text-red-700 mb-2">
                {results.risk_1_year || 0}%
              </div>
              <div className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getRiskLevel(results.risk_1_year || 0).bgColor} ${getRiskLevel(results.risk_1_year || 0).textColor}`}>
                {getRiskLevel(results.risk_1_year || 0).text}
              </div>
              <div className="mt-3 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-red-700 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${results.risk_1_year || 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Risk Trend Graph */}
        <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Risk Trend Over Time
          </h3>
          <div className="h-64">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Top Risk Factors */}
        {results.risk_factors && results.risk_factors.length > 0 && (
          <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              🔍 Top Risk Factors
            </h3>

            <div className="space-y-3">
              {results.risk_factors.map((factor, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-start gap-2">
                      <span className="text-2xl">
                        {factor.impact > 15 ? '🔴' : factor.impact > 5 ? '🟡' : '🟢'}
                      </span>
                      <div>
                        <div className="font-semibold text-gray-800">
                          {factor.name}: {factor.value}
                        </div>
                        <div className="text-sm text-gray-600">
                          {factor.description}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-red-600">
                        +{factor.impact}%
                      </div>
                      <div className="text-xs text-gray-500">impact</div>
                    </div>
                  </div>
                  <div className="mt-2 bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-red-600 h-full rounded-full"
                      style={{ width: `${Math.min(factor.impact * 4, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {results.recommendations && results.recommendations.length > 0 && (
          <div className="bg-gradient-to-br from-blue-50 to-green-50 border-2 border-blue-200 rounded-xl p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              💡 Clinical Recommendations
            </h3>

            <ul className="space-y-2">
              {results.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="text-blue-600 mt-1">•</span>
                  <span className="text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Models Used Section */}
        {results.models_used && results.models_used.length > 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-gray-600 mb-2">
              AI Models Used:
            </h4>
            <div className="flex flex-wrap gap-2">
              {results.models_used.map((model, idx) => (
                <span 
                  key={idx} 
                  className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium"
                >
                  {model}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Close Button */}
      <div className="flex justify-center pt-4 border-t border-gray-200">
        <button
          onClick={onClose}
          className="px-8 py-3 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Close Analysis
        </button>
      </div>
    </div>
  )
}

export default AnalysisResults