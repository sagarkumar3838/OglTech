import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Tooltip,
  Legend
} from 'recharts';

// Icons
import { 
  FaUser, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaCode,
  FaBrain,
  FaChartLine,
  FaBalanceScale,
  FaShieldAlt,
  FaStar,
  FaUserCheck,
  FaUserTimes,
  FaInfoCircle,
  FaClipboardList,
  FaLaptopCode,
  FaProjectDiagram
} from 'react-icons/fa';

// Assessment Types and Weights
const ASSESSMENT_TYPES = {
  mcq: {
    name: 'MCQ Assessment',
    icon: FaClipboardList,
    weight: 0.3, // 30%
    color: '#3B82F6',
    description: 'Multiple Choice Questions - Knowledge & Theory'
  },
  coding: {
    name: 'Coding Assessment',
    icon: FaLaptopCode,
    weight: 0.4, // 40%
    color: '#10B981',
    description: 'Practical Coding Problems - Implementation Skills'
  },
  scenario: {
    name: 'Scenario Assessment',
    icon: FaProjectDiagram,
    weight: 0.3, // 30%
    color: '#F59E0B',
    description: 'Real-world Scenarios - Problem Solving & Decision Making'
  }
};

// CRI Skill Dimensions with weights
const CRI_DIMENSIONS = {
  problemSolving: { name: 'Problem Solving', weight: 0.25 },
  appliedExecution: { name: 'Applied Execution', weight: 0.20 },
  communication: { name: 'Communication', weight: 0.20 },
  learningAgility: { name: 'Learning Agility', weight: 0.15 },
  attentionToDetail: { name: 'Attention to Detail', weight: 0.10 },
  aiCollaboration: { name: 'AI Collaboration', weight: 0.10 }
};

// Mock real-time candidate data with assessment breakdown
const mockCandidateData = {
  id: 1,
  name: 'Sarah Chen',
  position: 'Senior Frontend Developer',
  
  // Raw assessment scores
  assessmentScores: {
    mcq: {
      totalQuestions: 50,
      correctAnswers: 42,
      score: 84,
      timeSpent: 45, // minutes
      completedAt: '2024-01-20T10:30:00Z',
      skillBreakdown: {
        problemSolving: 88,
        appliedExecution: 82,
        communication: 85,
        learningAgility: 86,
        attentionToDetail: 80,
        aiCollaboration: 78
      }
    },
    coding: {
      totalProblems: 5,
      solvedProblems: 3,
      score: 72,
      timeSpent: 120, // minutes
      completedAt: '2024-01-20T14:15:00Z',
      skillBreakdown: {
        problemSolving: 85,
        appliedExecution: 78,
        communication: 65,
        learningAgility: 75,
        attentionToDetail: 82,
        aiCollaboration: 70
      }
    },
    scenario: {
      totalScenarios: 3,
      completedScenarios: 3,
      score: 78,
      timeSpent: 90, // minutes
      completedAt: '2024-01-20T16:45:00Z',
      skillBreakdown: {
        problemSolving: 82,
        appliedExecution: 75,
        communication: 88,
        learningAgility: 80,
        attentionToDetail: 76,
        aiCollaboration: 68
      }
    }
  },
  
  // Calculated CRI metrics
  criMetrics: {
    rawScore: 0,
    balanceFactor: 0,
    reliabilityScore: 0,
    finalCRI: 0,
    confidence: 0,
    assessmentIntegrity: 0
  }
};

interface CRICalculationProps {
  userRole: 'manager' | 'technical';
  candidateId: string;
}

const CRICalculationDashboard: React.FC<CRICalculationProps> = ({ userRole, candidateId }) => {
  const [candidate, setCandidate] = useState(mockCandidateData);
  const [selectedAssessment, setSelectedAssessment] = useState<'mcq' | 'coding' | 'scenario'>('mcq');
  const [calculationStep, setCalculationStep] = useState(1);
  const [isCalculating, setIsCalculating] = useState(false);
  
  const criCircleRef = useRef<HTMLDivElement>(null);
  const calculationRef = useRef<HTMLDivElement>(null);

  // Calculate CRI in real-time
  useEffect(() => {
    calculateCRI();
  }, [candidate.assessmentScores]);

  const calculateCRI = () => {
    const { mcq, coding, scenario } = candidate.assessmentScores;
    
    // Step 1: Calculate Raw Score for each dimension
    const dimensionScores: Record<string, number> = {};
    
    Object.keys(CRI_DIMENSIONS).forEach(dimension => {
      const mcqScore = mcq.skillBreakdown[dimension as keyof typeof mcq.skillBreakdown] || 0;
      const codingScore = coding.skillBreakdown[dimension as keyof typeof coding.skillBreakdown] || 0;
      const scenarioScore = scenario.skillBreakdown[dimension as keyof typeof scenario.skillBreakdown] || 0;
      
      // Weighted average based on assessment type weights
      dimensionScores[dimension] = 
        (mcqScore * ASSESSMENT_TYPES.mcq.weight) +
        (codingScore * ASSESSMENT_TYPES.coding.weight) +
        (scenarioScore * ASSESSMENT_TYPES.scenario.weight);
    });
    
    // Step 2: Calculate weighted raw score
    const rawScore = Object.entries(dimensionScores).reduce((total, [dimension, score]) => {
      const weight = CRI_DIMENSIONS[dimension as keyof typeof CRI_DIMENSIONS].weight;
      return total + (score * weight);
    }, 0);
    
    // Step 3: Calculate Balance Factor (penalize extreme variations)
    const scores = Object.values(dimensionScores);
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
    const standardDeviation = Math.sqrt(variance);
    const balanceFactor = Math.max(0.5, 1 - (standardDeviation / 30)); // Normalize to 0.5-1.0
    
    // Step 4: Calculate Reliability Score (consistency across assessments)
    const assessmentScores = [mcq.score, coding.score, scenario.score];
    const assessmentMean = assessmentScores.reduce((a, b) => a + b, 0) / assessmentScores.length;
    const assessmentVariance = assessmentScores.reduce((sum, score) => sum + Math.pow(score - assessmentMean, 2), 0) / assessmentScores.length;
    const assessmentStdDev = Math.sqrt(assessmentVariance);
    const reliabilityScore = Math.max(0.6, 1 - (assessmentStdDev / 25));
    
    // Step 5: Calculate Final CRI
    const adjustedScore = rawScore * balanceFactor;
    const finalCRI = adjustedScore * reliabilityScore;
    
    // Step 6: Calculate Confidence and Integrity
    const confidence = Math.min(100, reliabilityScore * 100);
    const assessmentIntegrity = Math.min(100, (balanceFactor * reliabilityScore * 100));
    
    setCandidate(prev => ({
      ...prev,
      criMetrics: {
        rawScore: Math.round(rawScore * 100) / 100,
        balanceFactor: Math.round(balanceFactor * 100) / 100,
        reliabilityScore: Math.round(reliabilityScore * 100) / 100,
        finalCRI: Math.round(finalCRI * 100) / 100,
        confidence: Math.round(confidence),
        assessmentIntegrity: Math.round(assessmentIntegrity)
      }
    }));
  };

  // Animate CRI calculation
  const animateCalculation = () => {
    setIsCalculating(true);
    setCalculationStep(1);
    
    const steps = [1, 2, 3];
    steps.forEach((step, index) => {
      setTimeout(() => {
        setCalculationStep(step);
        if (step === 3) {
          setTimeout(() => setIsCalculating(false), 1000);
        }
      }, index * 1500);
    });
  };

  // GSAP animations
  useEffect(() => {
    if (criCircleRef.current) {
      gsap.fromTo(criCircleRef.current,
        { scale: 0, rotation: -180 },
        { scale: 1, rotation: 0, duration: 1.5, ease: "back.out(1.7)" }
      );
    }
  }, [candidate.criMetrics.finalCRI]);

  const getAssessmentData = () => {
    return Object.entries(ASSESSMENT_TYPES).map(([key, type]) => ({
      name: type.name,
      score: candidate.assessmentScores[key as keyof typeof candidate.assessmentScores].score,
      weight: type.weight * 100,
      color: type.color
    }));
  };

  const getDimensionData = () => {
    return Object.entries(CRI_DIMENSIONS).map(([key, dimension]) => {
      const mcqScore = candidate.assessmentScores.mcq.skillBreakdown[key as keyof typeof candidate.assessmentScores.mcq.skillBreakdown];
      const codingScore = candidate.assessmentScores.coding.skillBreakdown[key as keyof typeof candidate.assessmentScores.coding.skillBreakdown];
      const scenarioScore = candidate.assessmentScores.scenario.skillBreakdown[key as keyof typeof candidate.assessmentScores.scenario.skillBreakdown];
      
      const weightedScore = 
        (mcqScore * ASSESSMENT_TYPES.mcq.weight) +
        (codingScore * ASSESSMENT_TYPES.coding.weight) +
        (scenarioScore * ASSESSMENT_TYPES.scenario.weight);
      
      return {
        dimension: dimension.name,
        mcq: mcqScore,
        coding: codingScore,
        scenario: scenarioScore,
        weighted: Math.round(weightedScore),
        weight: dimension.weight * 100
      };
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 shadow-lg border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                CRI Calculation Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Real-time Career Readiness Index calculation based on MCQ, Coding & Scenario assessments
              </p>
            </div>
            
            <motion.button
              onClick={animateCalculation}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaBrain className="inline mr-2" />
              Recalculate CRI
            </motion.button>
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="p-6 space-y-6">
        {/* Candidate Info & Final CRI */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Candidate Profile */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                {candidate.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{candidate.name}</h3>
                <p className="text-gray-600 dark:text-gray-300">{candidate.position}</p>
              </div>
            </div>
            
            {/* Assessment Status */}
            <div className="space-y-3">
              {Object.entries(ASSESSMENT_TYPES).map(([key, type]) => {
                const assessment = candidate.assessmentScores[key as keyof typeof candidate.assessmentScores];
                const IconComponent = type.icon;
                return (
                  <div key={key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <IconComponent className="text-lg" style={{ color: type.color }} />
                      <span className="font-medium">{type.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg" style={{ color: type.color }}>
                        {assessment.score}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {assessment.timeSpent}min
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CRI Score Circle */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 flex items-center justify-center">
            <div ref={criCircleRef} className="relative">
              <div className="w-48 h-48 rounded-full border-8 border-gray-200 dark:border-gray-700 flex items-center justify-center relative overflow-hidden">
                {/* Animated background */}
                <div 
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `conic-gradient(from 0deg, #3B82F6 0deg, #10B981 ${candidate.criMetrics.finalCRI * 3.6}deg, #E5E7EB ${candidate.criMetrics.finalCRI * 3.6}deg)`
                  }}
                />
                <div className="absolute inset-4 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white">
                      {candidate.criMetrics.finalCRI}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">CRI Score</div>
                  </div>
                </div>
              </div>
              
              {/* Confidence & Integrity badges */}
              <div className="absolute -top-2 -right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                {candidate.criMetrics.confidence}% Confidence
              </div>
              <div className="absolute -bottom-2 -right-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                {candidate.criMetrics.assessmentIntegrity}% Integrity
              </div>
            </div>
          </div>

          {/* CRI Calculation Steps */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h4 className="text-lg font-bold mb-4">CRI Calculation Process</h4>
            
            <div className="space-y-4">
              {/* Step 1: Raw Score */}
              <motion.div 
                className={`p-4 rounded-lg border-2 ${calculationStep >= 1 ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200'}`}
                animate={{ scale: calculationStep === 1 && isCalculating ? [1, 1.05, 1] : 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-blue-600">Step 1: Raw Score</div>
                    <div className="text-sm text-gray-600">Weighted average of all dimensions</div>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    {candidate.criMetrics.rawScore}
                  </div>
                </div>
              </motion.div>

              {/* Step 2: Balance Factor */}
              <motion.div 
                className={`p-4 rounded-lg border-2 ${calculationStep >= 2 ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'border-gray-200'}`}
                animate={{ scale: calculationStep === 2 && isCalculating ? [1, 1.05, 1] : 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-orange-600">Step 2: Balance Factor</div>
                    <div className="text-sm text-gray-600">Penalizes extreme variations</div>
                  </div>
                  <div className="text-2xl font-bold text-orange-600">
                    {candidate.criMetrics.balanceFactor}
                  </div>
                </div>
              </motion.div>

              {/* Step 3: Reliability Check */}
              <motion.div 
                className={`p-4 rounded-lg border-2 ${calculationStep >= 3 ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200'}`}
                animate={{ scale: calculationStep === 3 && isCalculating ? [1, 1.05, 1] : 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-green-600">Step 3: Reliability</div>
                    <div className="text-sm text-gray-600">Consistency across assessments</div>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {candidate.criMetrics.reliabilityScore}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Assessment Breakdown Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Assessment Scores Comparison */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h4 className="text-lg font-bold mb-4">Assessment Type Breakdown</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getAssessmentData()}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="score" fill="#3B82F6" radius={[4, 4, 0, 0]}>
                  {getAssessmentData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            
            {/* Weight indicators */}
            <div className="mt-4 flex justify-around">
              {Object.entries(ASSESSMENT_TYPES).map(([key, type]) => (
                <div key={key} className="text-center">
                  <div className="text-sm font-medium" style={{ color: type.color }}>
                    {type.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    Weight: {(type.weight * 100)}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Skill Dimension Radar */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h4 className="text-lg font-bold mb-4">Skill Dimension Analysis</h4>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={getDimensionData()}>
                <PolarGrid />
                <PolarAngleAxis dataKey="dimension" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar
                  name="MCQ"
                  dataKey="mcq"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
                <Radar
                  name="Coding"
                  dataKey="coding"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
                <Radar
                  name="Scenario"
                  dataKey="scenario"
                  stroke="#F59E0B"
                  fill="#F59E0B"
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Assessment Analysis */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-lg font-bold">Detailed Assessment Analysis</h4>
            <div className="flex space-x-2">
              {Object.entries(ASSESSMENT_TYPES).map(([key, type]) => (
                <button
                  key={key}
                  onClick={() => setSelectedAssessment(key as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedAssessment === key
                      ? 'text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={{
                    backgroundColor: selectedAssessment === key ? type.color : undefined
                  }}
                >
                  {type.name}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Assessment Details */}
          <AssessmentDetails 
            assessment={candidate.assessmentScores[selectedAssessment]}
            type={ASSESSMENT_TYPES[selectedAssessment]}
            userRole={userRole}
          />
        </div>

        {/* Decision Panel */}
        {userRole === 'manager' && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h4 className="text-lg font-bold mb-4">Hiring Decision</h4>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{candidate.criMetrics.finalCRI}</div>
                    <div className="text-sm text-gray-600">Final CRI Score</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{candidate.criMetrics.confidence}%</div>
                    <div className="text-sm text-gray-600">Confidence Level</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{candidate.criMetrics.assessmentIntegrity}%</div>
                    <div className="text-sm text-gray-600">Assessment Integrity</div>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600 mb-4">
                  <strong>Recommendation:</strong> {
                    candidate.criMetrics.finalCRI >= 75 ? 'Strong Hire - Exceeds expectations' :
                    candidate.criMetrics.finalCRI >= 65 ? 'Hire - Meets requirements' :
                    candidate.criMetrics.finalCRI >= 55 ? 'Consider - May need additional training' :
                    'Do Not Hire - Below minimum requirements'
                  }
                </div>
              </div>
              
              <div className="flex space-x-4">
                <motion.button
                  className="px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaCheckCircle className="inline mr-2" />
                  Approve Candidate
                </motion.button>
                <motion.button
                  className="px-8 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaTimesCircle className="inline mr-2" />
                  Reject Candidate
                </motion.button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Assessment Details Component
const AssessmentDetails: React.FC<{
  assessment: any;
  type: any;
  userRole: string;
}> = ({ assessment, type, userRole }) => {
  const IconComponent = type.icon;
  
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-slate-700 rounded-lg">
        <IconComponent className="text-2xl" style={{ color: type.color }} />
        <div className="flex-1">
          <h5 className="font-bold text-lg">{type.name}</h5>
          <p className="text-sm text-gray-600">{type.description}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold" style={{ color: type.color }}>
            {assessment.score}%
          </div>
          <div className="text-sm text-gray-500">
            Completed: {new Date(assessment.completedAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Skill Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Object.entries(assessment.skillBreakdown).map(([skill, score]) => (
          <div key={skill} className="p-3 bg-white dark:bg-slate-800 rounded-lg border">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="h-2 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${score as number}%`,
                    backgroundColor: type.color
                  }}
                />
              </div>
              <span className="text-sm font-bold" style={{ color: type.color }}>
                {score as number}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Assessment Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
          <div className="text-lg font-bold">{assessment.timeSpent}</div>
          <div className="text-sm text-gray-600">Minutes</div>
        </div>
        <div className="text-center p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
          <div className="text-lg font-bold">
            {assessment.totalQuestions || assessment.totalProblems || assessment.totalScenarios}
          </div>
          <div className="text-sm text-gray-600">Total Items</div>
        </div>
        <div className="text-center p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
          <div className="text-lg font-bold">
            {assessment.correctAnswers || assessment.solvedProblems || assessment.completedScenarios}
          </div>
          <div className="text-sm text-gray-600">Completed</div>
        </div>
        <div className="text-center p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
          <div className="text-lg font-bold" style={{ color: type.color }}>
            {Math.round((type.weight * 100))}%
          </div>
          <div className="text-sm text-gray-600">CRI Weight</div>
        </div>
      </div>
    </div>
  );
};

export default CRICalculationDashboard;