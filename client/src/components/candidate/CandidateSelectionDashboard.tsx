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
  Cell
} from 'recharts';
import {
  FaUser,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaBrain,
  FaChartLine,
  FaBalanceScale,
  FaShieldAlt,
  FaStar,
  FaUserCheck,
  FaUserTimes,
  FaInfoCircle
} from 'react-icons/fa';

// Mock candidate data
const mockCandidates = [
  {
    id: 1,
    name: 'Sarah Chen',
    position: 'Senior Frontend Developer',
    criScore: 70,
    confidence: 36,
    assessmentIntegrity: 88,
    avatar: '/api/placeholder/64/64',
    skills: {
      problemSolving: 80,
      communication: 78,
      learningAgility: 75,
      attentionToDetail: 72,
      appliedExecution: 70,
      aiCollaboration: 65
    },
    attempts: [
      { attempt: 1, score: 68, date: '2024-01-15' },
      { attempt: 2, score: 70, date: '2024-01-20' },
      { attempt: 3, score: 72, date: '2024-01-25' }
    ],
    balanceProfile: 'well-rounded',
    status: 'pending',
    experience: '5 years',
    education: 'MS Computer Science',
    previousRole: 'Frontend Developer at TechCorp'
  },
  {
    id: 2,
    name: 'Marcus Johnson',
    position: 'Full Stack Developer',
    criScore: 85,
    confidence: 72,
    assessmentIntegrity: 94,
    avatar: '/api/placeholder/64/64',
    skills: {
      problemSolving: 90,
      communication: 85,
      learningAgility: 88,
      attentionToDetail: 82,
      appliedExecution: 87,
      aiCollaboration: 78
    },
    attempts: [
      { attempt: 1, score: 83, date: '2024-01-10' },
      { attempt: 2, score: 85, date: '2024-01-15' },
      { attempt: 3, score: 87, date: '2024-01-20' }
    ],
    balanceProfile: 'well-rounded',
    status: 'pending',
    experience: '7 years',
    education: 'BS Software Engineering',
    previousRole: 'Senior Developer at StartupXYZ'
  },
  {
    id: 3,
    name: 'Elena Rodriguez',
    position: 'Backend Developer',
    criScore: 62,
    confidence: 28,
    assessmentIntegrity: 76,
    avatar: '/api/placeholder/64/64',
    skills: {
      problemSolving: 95,
      communication: 45,
      learningAgility: 88,
      attentionToDetail: 92,
      appliedExecution: 78,
      aiCollaboration: 35
    },
    attempts: [
      { attempt: 1, score: 58, date: '2024-01-12' },
      { attempt: 2, score: 62, date: '2024-01-17' },
      { attempt: 3, score: 66, date: '2024-01-22' }
    ],
    balanceProfile: 'erratic-genius',
    status: 'pending',
    experience: '4 years',
    education: 'PhD Computer Science',
    previousRole: 'Research Engineer at BigTech'
  }
];

interface CandidateSelectionProps {
  userRole: 'manager' | 'technical';
}

const CandidateSelectionDashboard: React.FC<CandidateSelectionProps> = ({ userRole }) => {
  const [selectedCandidate, setSelectedCandidate] = useState(mockCandidates[0]);
  const [viewMode, setViewMode] = useState<'overview' | 'detailed' | 'comparison'>('overview');
  const [decisions, setDecisions] = useState<Record<number, 'approved' | 'rejected' | null>>({});

  const criCircleRef = useRef<HTMLDivElement>(null);
  const skillBarsRef = useRef<HTMLDivElement>(null);
  const confidenceGaugeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (criCircleRef.current) {
      gsap.fromTo(criCircleRef.current,
        { rotation: 0, scale: 0.8 },
        { rotation: 360, scale: 1, duration: 1.5, ease: "back.out(1.7)" }
      );
    }
    if (skillBarsRef.current) {
      const bars = skillBarsRef.current.querySelectorAll('.skill-bar');
      gsap.fromTo(bars,
        { width: 0 },
        { width: '100%', duration: 1, stagger: 0.1, ease: "power2.out" }
      );
    }
    if (confidenceGaugeRef.current) {
      gsap.fromTo(confidenceGaugeRef.current,
        { rotation: -90 },
        { rotation: (selectedCandidate.confidence / 100) * 180 - 90, duration: 2, ease: "elastic.out(1, 0.3)" }
      );
    }
  }, [selectedCandidate]);

  const handleDecision = (candidateId: number, decision: 'approved' | 'rejected') => {
    setDecisions(prev => ({ ...prev, [candidateId]: decision }));
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 shadow-lg border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Candidate Selection Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {userRole === 'manager' ? 'Manager View' : 'Technical Review'} •
                AI-Powered Career Readiness Assessment
              </p>
            </div>

            {/* View Mode Toggle */}
            <div className="flex space-x-2">
              {(['overview', 'detailed', 'comparison'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    viewMode === mode
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-screen">
        {/* Candidate List Sidebar */}
        <div className="w-80 bg-white dark:bg-slate-800 shadow-lg border-r overflow-y-auto">
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-4">Candidates ({mockCandidates.length})</h3>
            <div className="space-y-3">
              {mockCandidates.map((candidate) => (
                <motion.div
                  key={candidate.id}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedCandidate.id === candidate.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedCandidate(candidate)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                      {candidate.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-white">{candidate.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{candidate.position}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`text-lg font-bold ${getScoreColor(candidate.criScore)}`}>
                          {candidate.criScore}
                        </span>
                        <span className="text-xs text-gray-500">CRI</span>
                        <div className={`w-2 h-2 rounded-full ${
                          decisions[candidate.id] === 'approved' ? 'bg-green-500' :
                          decisions[candidate.id] === 'rejected' ? 'bg-red-500' : 'bg-gray-300'
                        }`} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Dashboard */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${viewMode}-${selectedCandidate.id}`}
              className="p-6 space-y-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Candidate Header */}
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                      {selectedCandidate.name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedCandidate.name}</h2>
                      <p className="text-gray-600 dark:text-gray-300">{selectedCandidate.position}</p>
                      <p className="text-sm text-gray-500">{selectedCandidate.experience} • {selectedCandidate.education}</p>
                    </div>
                  </div>

                  {/* Decision Buttons */}
                  <div className="flex space-x-3">
                    <motion.button
                      onClick={() => handleDecision(selectedCandidate.id, 'approved')}
                      className={`px-6 py-3 rounded-lg font-medium transition-all ${
                        decisions[selectedCandidate.id] === 'approved'
                          ? 'bg-green-600 text-white shadow-lg'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <FaCheckCircle className="inline mr-2" />
                      Approve
                    </motion.button>
                    <motion.button
                      onClick={() => handleDecision(selectedCandidate.id, 'rejected')}
                      className={`px-6 py-3 rounded-lg font-medium transition-all ${
                        decisions[selectedCandidate.id] === 'rejected'
                          ? 'bg-red-600 text-white shadow-lg'
                          : 'bg-red-100 text-red-700 hover:bg-red-200'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <FaTimesCircle className="inline mr-2" />
                      Reject
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* CRI Score */}
              <div className="grid grid-cols-3 gap-4">
                <div ref={criCircleRef} className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-center">
                  <div className={`text-4xl font-bold ${getScoreColor(selectedCandidate.criScore)}`}>
                    {selectedCandidate.criScore}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">CRI Score</div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-center">
                  <div className="text-4xl font-bold text-blue-600">{selectedCandidate.confidence}%</div>
                  <div className="text-sm text-gray-500 mt-1">Confidence</div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-center">
                  <div className="text-4xl font-bold text-purple-600">{selectedCandidate.assessmentIntegrity}%</div>
                  <div className="text-sm text-gray-500 mt-1">Integrity</div>
                </div>
              </div>

              {/* Skills Radar */}
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <FaBrain className="text-purple-500" />
                  Skill Profile
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={Object.entries(selectedCandidate.skills).map(([key, value]) => ({
                    skill: key.replace(/([A-Z])/g, ' $1').trim(),
                    score: value
                  }))}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="skill" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Attempt History */}
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <FaChartLine className="text-blue-500" />
                  Assessment History
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={selectedCandidate.attempts}>
                    <XAxis dataKey="attempt" />
                    <YAxis domain={[50, 100]} />
                    <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default CandidateSelectionDashboard;