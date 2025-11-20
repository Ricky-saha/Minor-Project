import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function HealthAssessment() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [bmi, setBmi] = useState(null)
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    trigger
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      // Basic Information - PRE-FILLED FOR MVP
      age: '35',
      gender: 'Male',
      height: '175',
      weight: '75',
      city: 'Mumbai',
      
      // Lifestyle Factors - PRE-FILLED FOR MVP
      occupation: 'Software Engineer',
      workType: 'Desk Job',
      smokingStatus: 'Never',
      drinkingHabits: 'Social',
      physicalActivity: 'Moderate',
      dietType: 'Non-Vegetarian',
      sleepHours: '6-8',
      stressLevel: 'Moderate',
      
      // Medical History - PRE-FILLED FOR MVP
      diabetes: false,
      hypertension: false,
      thyroid: false,
      highCholesterol: false,
      heartDisease: false,
      kidney: false,
      liver: false,
      asthma: false,
      obesity: false,
      cancer: false,
      familyHeartDisease: false,
      familyDiabetes: true,
      familyHypertension: false,
      
      // Current Symptoms - PRE-FILLED FOR MVP
      chestPain: 'Rarely',
      shortnessOfBreath: 'Sometimes',
      irregularHeartbeat: 'Never',
      dizziness: 'Rarely',
      fatigue: 'Sometimes',
      swelling: 'Never',
      nausea: 'Never',
      sweating: 'Rarely',
      backPain: 'Rarely',
      jawPain: 'Never'
    }
  })
  
  // Watch height and weight for BMI calculation
  const height = watch('height')
  const weight = watch('weight')
  
  // Calculate BMI automatically
  useEffect(() => {
    if (height && weight && height > 0 && weight > 0) {
      const heightInMeters = height / 100
      const calculatedBMI = (weight / (heightInMeters * heightInMeters)).toFixed(1)
      setBmi(calculatedBMI)
    }
  }, [height, weight])
  
  // Get BMI category
  const getBMICategory = (bmiValue) => {
    if (!bmiValue) return ''
    if (bmiValue < 18.5) return 'Underweight'
    if (bmiValue < 25) return 'Normal'
    if (bmiValue < 30) return 'Overweight'
    return 'Obese'
  }
  
  const getBMIColor = (bmiValue) => {
    if (!bmiValue) return ''
    if (bmiValue < 18.5) return 'text-yellow-600'
    if (bmiValue < 25) return 'text-green-600'
    if (bmiValue < 30) return 'text-orange-600'
    return 'text-red-600'
  }
  
  // Handle step navigation
  const nextStep = async () => {
    let fieldsToValidate = []
    
    if (currentStep === 1) {
      fieldsToValidate = ['age', 'gender', 'height', 'weight', 'city']
    } else if (currentStep === 2) {
      fieldsToValidate = ['occupation', 'workType', 'smokingStatus', 'drinkingHabits', 'physicalActivity', 'dietType', 'sleepHours', 'stressLevel']
    }
    
    const isValid = await trigger(fieldsToValidate)
    
    if (isValid) {
      setCurrentStep(prev => Math.min(prev + 1, 4))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
  
  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  
  // Submit form
  const onSubmit = (data) => {
    console.log('Form Data:', data)
    
    // Navigate to results page with form data
    navigate('/analyse/Health/results', { 
      state: { 
        formData: data,
        bmi: bmi 
      } 
    })
  }
  
  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-green-50 py-8 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-4xl mx-auto'>
        {/* Header */}
        <div className='text-center mb-8'>
          <div className='inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-green-500/10 backdrop-blur-sm rounded-full border border-blue-200 shadow-sm mb-4'>
            <div className='w-2 h-2 bg-gradient-to-r from-blue-500 to-green-500 rounded-full animate-pulse'></div>
            <span className='bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent text-sm font-medium'>
              Free Health Assessment
            </span>
          </div>
          
          <h1 className='text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4'>
            <span className='bg-gradient-to-r from-blue-600 via-cyan-600 to-green-600 bg-clip-text text-transparent'>
              Check Your Heart Health Risk
            </span>
          </h1>
          
          <p className='text-gray-600 text-lg max-w-2xl mx-auto'>
            Take our comprehensive 3-minute assessment to understand your cardiovascular health risks
          </p>
        </div>
        
        {/* Progress Bar */}
        <div className='mb-8'>
          <div className='flex justify-between items-center mb-2'>
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className='flex items-center flex-1'>
                <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-all duration-300 ${
                  currentStep >= step 
                    ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-lg' 
                    : 'bg-white text-gray-400 border-2 border-gray-300'
                }`}>
                  {currentStep > step ? '✓' : step}
                </div>
                {step < 4 && (
                  <div className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${
                    currentStep > step 
                      ? 'bg-gradient-to-r from-blue-600 to-green-600' 
                      : 'bg-gray-300'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
          
          <div className='flex justify-between text-xs text-gray-600 mt-2'>
            <span className={currentStep === 1 ? 'font-semibold text-blue-600' : ''}>Basic Info</span>
            <span className={currentStep === 2 ? 'font-semibold text-blue-600' : ''}>Lifestyle</span>
            <span className={currentStep === 3 ? 'font-semibold text-blue-600' : ''}>Medical History</span>
            <span className={currentStep === 4 ? 'font-semibold text-blue-600' : ''}>Symptoms</span>
          </div>
        </div>
        
        {/* Form Container */}
        <div className='bg-white rounded-3xl shadow-2xl border border-blue-100 p-6 md:p-8 lg:p-10 relative overflow-hidden'>
          {/* Decorative elements */}
          <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-400/10 to-transparent rounded-full blur-2xl'></div>
          <div className='absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-green-400/10 to-transparent rounded-full blur-2xl'></div>
          
          <form onSubmit={handleSubmit(onSubmit)} className='relative z-10'>
            
            {/* STEP 1: Basic Information */}
            {currentStep === 1 && (
              <div className='space-y-6 animate-fadeIn'>
                <div className='mb-6'>
                  <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2'>
                    Basic Information
                  </h2>
                  <p className='text-gray-600'>Let's start with some basic details about you</p>
                </div>
                
                {/* Age */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Age <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='number'
                    {...register('age', { 
                      required: 'Age is required',
                      min: { value: 18, message: 'Age must be at least 18' },
                      max: { value: 120, message: 'Please enter a valid age' }
                    })}
                    className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all'
                    placeholder='Enter your age'
                  />
                  {errors.age && <p className='text-red-500 text-sm mt-1'>{errors.age.message}</p>}
                </div>
                
                {/* Gender */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Gender <span className='text-red-500'>*</span>
                  </label>
                  <div className='grid grid-cols-3 gap-3'>
                    {['Male', 'Female', 'Other'].map((option) => (
                      <label key={option} className='relative'>
                        <input
                          type='radio'
                          value={option}
                          {...register('gender', { required: 'Gender is required' })}
                          className='peer sr-only'
                        />
                        <div className='cursor-pointer px-4 py-3 border-2 border-gray-200 rounded-xl text-center font-medium text-gray-700 peer-checked:border-blue-500 peer-checked:bg-gradient-to-r peer-checked:from-blue-50 peer-checked:to-green-50 peer-checked:text-blue-600 hover:border-blue-300 transition-all'>
                          {option}
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.gender && <p className='text-red-500 text-sm mt-1'>{errors.gender.message}</p>}
                </div>
                
                {/* Height & Weight */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-gray-700 font-semibold mb-2'>
                      Height (cm) <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='number'
                      {...register('height', { 
                        required: 'Height is required',
                        min: { value: 100, message: 'Height must be at least 100cm' },
                        max: { value: 250, message: 'Please enter a valid height' }
                      })}
                      className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all'
                      placeholder='e.g., 170'
                    />
                    {errors.height && <p className='text-red-500 text-sm mt-1'>{errors.height.message}</p>}
                  </div>
                  
                  <div>
                    <label className='block text-gray-700 font-semibold mb-2'>
                      Weight (kg) <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='number'
                      {...register('weight', { 
                        required: 'Weight is required',
                        min: { value: 30, message: 'Weight must be at least 30kg' },
                        max: { value: 300, message: 'Please enter a valid weight' }
                      })}
                      className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all'
                      placeholder='e.g., 70'
                    />
                    {errors.weight && <p className='text-red-500 text-sm mt-1'>{errors.weight.message}</p>}
                  </div>
                </div>
                
                {/* BMI Display */}
                {bmi && (
                  <div className='bg-gradient-to-r from-blue-50 to-green-50 border-2 border-blue-200 rounded-xl p-4'>
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className='text-gray-600 text-sm font-medium'>Your BMI</p>
                        <p className={`text-3xl font-bold ${getBMIColor(bmi)}`}>
                          {bmi}
                        </p>
                        <p className={`text-sm font-semibold ${getBMIColor(bmi)}`}>
                          {getBMICategory(bmi)}
                        </p>
                      </div>
                      <div className='text-4xl'>
                        {bmi < 18.5 ? '⚠️' : bmi < 25 ? '✅' : bmi < 30 ? '⚠️' : '🔴'}
                      </div>
                    </div>
                  </div>
                )}
                
                {/* City */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    City <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    {...register('city', { required: 'City is required' })}
                    className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all'
                    placeholder='e.g., Mumbai, Delhi, Bangalore'
                  />
                  {errors.city && <p className='text-red-500 text-sm mt-1'>{errors.city.message}</p>}
                </div>
              </div>
            )}
            
            {/* STEP 2: Lifestyle Factors */}
            {currentStep === 2 && (
              <div className='space-y-6 animate-fadeIn'>
                <div className='mb-6'>
                  <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2'>
                    Lifestyle & Habits
                  </h2>
                  <p className='text-gray-600'>Tell us about your daily routine and habits</p>
                </div>
                
                {/* Occupation */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Occupation <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    {...register('occupation', { required: 'Occupation is required' })}
                    className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all'
                    placeholder='e.g., Software Engineer, Teacher, Business'
                  />
                  {errors.occupation && <p className='text-red-500 text-sm mt-1'>{errors.occupation.message}</p>}
                </div>
                
                {/* Work Type */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Work Type <span className='text-red-500'>*</span>
                  </label>
                  <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                    {['Desk Job', 'Physical Labor', 'Mixed', 'Retired'].map((option) => (
                      <label key={option} className='relative'>
                        <input
                          type='radio'
                          value={option}
                          {...register('workType', { required: 'Work type is required' })}
                          className='peer sr-only'
                        />
                        <div className='cursor-pointer px-3 py-3 border-2 border-gray-200 rounded-xl text-center text-sm font-medium text-gray-700 peer-checked:border-blue-500 peer-checked:bg-gradient-to-r peer-checked:from-blue-50 peer-checked:to-green-50 peer-checked:text-blue-600 hover:border-blue-300 transition-all'>
                          {option}
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.workType && <p className='text-red-500 text-sm mt-1'>{errors.workType.message}</p>}
                </div>
                
                {/* Smoking Status */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Smoking Status <span className='text-red-500'>*</span>
                  </label>
                  <select
                    {...register('smokingStatus', { required: 'Smoking status is required' })}
                    className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-white'
                  >
                    <option value=''>Select smoking status</option>
                    <option value='Never'>Never smoked</option>
                    <option value='Former'>Former smoker (quit)</option>
                    <option value='Light'>Current - Light (1-5 cigarettes/day)</option>
                    <option value='Moderate'>Current - Moderate (6-10 cigarettes/day)</option>
                    <option value='Heavy'>Current - Heavy (10+ cigarettes/day)</option>
                  </select>
                  {errors.smokingStatus && <p className='text-red-500 text-sm mt-1'>{errors.smokingStatus.message}</p>}
                </div>
                
                {/* Drinking Habits */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Alcohol Consumption <span className='text-red-500'>*</span>
                  </label>
                  <select
                    {...register('drinkingHabits', { required: 'Drinking habits is required' })}
                    className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-white'
                  >
                    <option value=''>Select drinking habits</option>
                    <option value='None'>Never drink</option>
                    <option value='Occasional'>Occasional (1-2 times/month)</option>
                    <option value='Social'>Social drinker (weekly)</option>
                    <option value='Regular'>Regular (3-4 times/week)</option>
                    <option value='Daily'>Daily drinker</option>
                  </select>
                  {errors.drinkingHabits && <p className='text-red-500 text-sm mt-1'>{errors.drinkingHabits.message}</p>}
                </div>
                
                {/* Physical Activity */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Physical Activity Level <span className='text-red-500'>*</span>
                  </label>
                  <select
                    {...register('physicalActivity', { required: 'Physical activity is required' })}
                    className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-white'
                  >
                    <option value=''>Select activity level</option>
                    <option value='Sedentary'>Sedentary (little to no exercise)</option>
                    <option value='Light'>Light (1-2 days/week)</option>
                    <option value='Moderate'>Moderate (3-4 days/week)</option>
                    <option value='Active'>Active (5-6 days/week)</option>
                    <option value='VeryActive'>Very Active (daily exercise)</option>
                  </select>
                  {errors.physicalActivity && <p className='text-red-500 text-sm mt-1'>{errors.physicalActivity.message}</p>}
                </div>
                
                {/* Diet Type */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Diet Type <span className='text-red-500'>*</span>
                  </label>
                  <select
                    {...register('dietType', { required: 'Diet type is required' })}
                    className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-white'
                  >
                    <option value=''>Select diet type</option>
                    <option value='Vegetarian'>Vegetarian</option>
                    <option value='Non-Vegetarian'>Non-Vegetarian</option>
                    <option value='Eggetarian'>Eggetarian</option>
                    <option value='Vegan'>Vegan</option>
                    <option value='Jain'>Jain</option>
                  </select>
                  {errors.dietType && <p className='text-red-500 text-sm mt-1'>{errors.dietType.message}</p>}
                </div>
                
                {/* Sleep Hours */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Average Sleep Hours per Night <span className='text-red-500'>*</span>
                  </label>
                  <select
                    {...register('sleepHours', { required: 'Sleep hours is required' })}
                    className='w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-white'
                  >
                    <option value=''>Select sleep hours</option>
                    <option value='<4'>Less than 4 hours</option>
                    <option value='4-6'>4-6 hours</option>
                    <option value='6-8'>6-8 hours (Recommended)</option>
                    <option value='8-10'>8-10 hours</option>
                    <option value='>10'>More than 10 hours</option>
                  </select>
                  {errors.sleepHours && <p className='text-red-500 text-sm mt-1'>{errors.sleepHours.message}</p>}
                </div>
                
                {/* Stress Level */}
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Stress Level <span className='text-red-500'>*</span>
                  </label>
                  <div className='grid grid-cols-2 md:grid-cols-5 gap-3'>
                    {['Very Low', 'Low', 'Moderate', 'High', 'Very High'].map((option) => (
                      <label key={option} className='relative'>
                        <input
                          type='radio'
                          value={option}
                          {...register('stressLevel', { required: 'Stress level is required' })}
                          className='peer sr-only'
                        />
                        <div className='cursor-pointer px-3 py-3 border-2 border-gray-200 rounded-xl text-center text-sm font-medium text-gray-700 peer-checked:border-blue-500 peer-checked:bg-gradient-to-r peer-checked:from-blue-50 peer-checked:to-green-50 peer-checked:text-blue-600 hover:border-blue-300 transition-all'>
                          {option}
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.stressLevel && <p className='text-red-500 text-sm mt-1'>{errors.stressLevel.message}</p>}
                </div>
              </div>
            )}
            
            {/* STEP 3: Medical History */}
            {currentStep === 3 && (
              <div className='space-y-6 animate-fadeIn'>
                <div className='mb-6'>
                  <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2'>
                    Medical History
                  </h2>
                  <p className='text-gray-600'>Do you have any of these conditions? (Select all that apply)</p>
                </div>
                
                <div className='bg-gradient-to-r from-blue-50 to-green-50 border-2 border-blue-200 rounded-xl p-6'>
                  <h3 className='font-semibold text-gray-800 mb-4 flex items-center gap-2'>
                    <span className='text-xl'>🏥</span> Personal Medical Conditions
                  </h3>
                  
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    {[
                      { name: 'diabetes', label: 'Diabetes (Type 1 or 2)', icon: '💉' },
                      { name: 'hypertension', label: 'Hypertension (High BP)', icon: '🩺' },
                      { name: 'thyroid', label: 'Thyroid Disorder', icon: '🦋' },
                      { name: 'highCholesterol', label: 'High Cholesterol', icon: '📊' },
                      { name: 'heartDisease', label: 'Heart Disease', icon: '❤️' },
                      { name: 'kidney', label: 'Kidney Disease', icon: '🫘' },
                      { name: 'liver', label: 'Liver Disease', icon: '🫀' },
                      { name: 'asthma', label: 'Asthma/Respiratory Issues', icon: '🫁' },
                      { name: 'obesity', label: 'Obesity', icon: '⚖️' },
                      { name: 'cancer', label: 'Cancer (any type)', icon: '🎗️' }
                    ].map((condition) => (
                      <label key={condition.name} className='flex items-center gap-3 p-3 bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 cursor-pointer transition-all group'>
                        <input
                          type='checkbox'
                          {...register(condition.name)}
                          className='w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500'
                        />
                        <span className='text-2xl'>{condition.icon}</span>
                        <span className='text-gray-700 font-medium group-hover:text-blue-600'>{condition.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className='bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6'>
                  <h3 className='font-semibold text-gray-800 mb-4 flex items-center gap-2'>
                    <span className='text-xl'>👨‍👩‍👧‍👦</span> Family Medical History
                  </h3>
                  
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    {[
                      { name: 'familyHeartDisease', label: 'Family History of Heart Disease', icon: '❤️' },
                      { name: 'familyDiabetes', label: 'Family History of Diabetes', icon: '💉' },
                      { name: 'familyHypertension', label: 'Family History of Hypertension', icon: '🩺' }
                    ].map((condition) => (
                      <label key={condition.name} className='flex items-center gap-3 p-3 bg-white rounded-lg border-2 border-gray-200 hover:border-purple-300 cursor-pointer transition-all group'>
                        <input
                          type='checkbox'
                          {...register(condition.name)}
                          className='w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-2 focus:ring-purple-500'
                        />
                        <span className='text-2xl'>{condition.icon}</span>
                        <span className='text-gray-700 font-medium group-hover:text-purple-600'>{condition.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className='bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3'>
                  <span className='text-2xl'>💡</span>
                  <div className='text-sm text-gray-600'>
                    <p className='font-semibold text-gray-800 mb-1'>Why we ask this:</p>
                    <p>Family history and pre-existing conditions help us better assess your cardiovascular risk and provide more accurate recommendations.</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* STEP 4: Current Symptoms */}
            {currentStep === 4 && (
              <div className='space-y-6 animate-fadeIn'>
                <div className='mb-6'>
                  <h2 className='text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2'>
                    Current Symptoms
                  </h2>
                  <p className='text-gray-600'>How often do you experience these symptoms?</p>
                </div>
                
                {[
                  { name: 'chestPain', label: 'Chest Pain or Discomfort', icon: '💔', description: 'Pain, pressure, or tightness in chest area' },
                  { name: 'shortnessOfBreath', label: 'Shortness of Breath', icon: '😮‍💨', description: 'Difficulty breathing or feeling winded' },
                  { name: 'irregularHeartbeat', label: 'Irregular Heartbeat', icon: '💓', description: 'Heart racing, fluttering, or skipping beats' },
                  { name: 'dizziness', label: 'Dizziness or Lightheadedness', icon: '😵', description: 'Feeling faint or unsteady' },
                  { name: 'fatigue', label: 'Extreme Fatigue', icon: '😴', description: 'Unusual tiredness or lack of energy' },
                  { name: 'swelling', label: 'Swelling in Legs/Feet/Ankles', icon: '🦵', description: 'Fluid retention or puffiness' },
                  { name: 'nausea', label: 'Nausea or Loss of Appetite', icon: '🤢', description: 'Feeling sick or not wanting to eat' },
                  { name: 'sweating', label: 'Excessive Sweating', icon: '💦', description: 'Cold sweat or unusual perspiration' },
                  { name: 'backPain', label: 'Upper Back Pain', icon: '🔙', description: 'Pain between shoulder blades' },
                  { name: 'jawPain', label: 'Jaw or Neck Pain', icon: '😬', description: 'Unexplained jaw, neck, or throat discomfort' }
                ].map((symptom) => (
                  <div key={symptom.name} className='bg-gradient-to-r from-blue-50 to-green-50 border-2 border-blue-200 rounded-xl p-5'>
                    <div className='flex items-start gap-3 mb-3'>
                      <span className='text-3xl'>{symptom.icon}</span>
                      <div className='flex-1'>
                        <h4 className='font-semibold text-gray-800 text-lg'>{symptom.label}</h4>
                        <p className='text-sm text-gray-600'>{symptom.description}</p>
                      </div>
                    </div>
                    
                    <div className='grid grid-cols-2 md:grid-cols-5 gap-2'>
                      {['Never', 'Rarely', 'Sometimes', 'Often', 'Very Often'].map((frequency) => (
                        <label key={frequency} className='relative'>
                          <input
                            type='radio'
                            value={frequency}
                            {...register(symptom.name, { required: 'Please select an option' })}
                            className='peer sr-only'
                          />
                          <div className='cursor-pointer px-3 py-2 bg-white border-2 border-gray-200 rounded-lg text-center text-sm font-medium text-gray-700 peer-checked:border-blue-500 peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-green-500 peer-checked:text-white hover:border-blue-300 transition-all'>
                            {frequency}
                          </div>
                        </label>
                      ))}
                    </div>
                    {errors[symptom.name] && <p className='text-red-500 text-sm mt-2'>{errors[symptom.name].message}</p>}
                  </div>
                ))}
                
                <div className='bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3'>
                  <span className='text-2xl'>⚠️</span>
                  <div className='text-sm text-gray-700'>
                    <p className='font-semibold text-red-700 mb-1'>Important:</p>
                    <p>If you're experiencing severe chest pain, difficulty breathing, or other emergency symptoms, please call emergency services (112) immediately instead of using this assessment.</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Navigation Buttons */}
            <div className='flex justify-between items-center mt-8 pt-6 border-t-2 border-gray-200'>
              {currentStep > 1 && (
                <button
                  type='button'
                  onClick={prevStep}
                  className='flex items-center gap-2 px-6 py-3 border-2 border-blue-500 text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-all'
                >
                  <span>←</span> Previous
                </button>
              )}
              
              {currentStep < 4 ? (
                <button
                  type='button'
                  onClick={nextStep}
                  className='ml-auto flex items-center gap-2 bg-gradient-to-r from-blue-600 to-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-green-700 hover:shadow-lg transition-all'
                >
                  Next <span>→</span>
                </button>
              ) : (
                <button
                  type='submit'
                  className='ml-auto flex items-center gap-2 bg-gradient-to-r from-blue-600 via-cyan-600 to-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-700 hover:via-cyan-700 hover:to-green-700 hover:shadow-xl hover:scale-105 transition-all shadow-lg relative overflow-hidden group'
                >
                  <span className='relative z-10'>Analyze My Risk</span>
                  <span className='relative z-10 text-xl'>🔍</span>
                  <div className='absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300'></div>
                </button>
              )}
            </div>
          </form>
        </div>
        
        {/* Trust Badges */}
        <div className='mt-8 text-center'>
          <div className='flex flex-wrap justify-center items-center gap-6 text-sm text-gray-600'>
            <div className='flex items-center gap-2'>
              <span className='text-xl'>🔒</span>
              <span>100% Secure & Private</span>
            </div>
            <div className='flex items-center gap-2'>
              <span className='text-xl'>⚡</span>
              <span>Results in 30 Seconds</span>
            </div>
            <div className='flex items-center gap-2'>
              <span className='text-xl'>✅</span>
              <span>Verified by Medical Professionals</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}