import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabase';
import CRICalculationDashboard from '@/components/candidate/CRICalculationDashboard';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Users, UserCheck, BarChart3 } from 'lucide-react';

interface CRIPageProps {
  userRole?: 'manager' | 'technical';
}

const CRICalculationPage: React.FC<CRIPageProps> = ({ userRole = 'manager' }) => {
  const { candidateId } = useParams<{ candidateId: string }>();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<any[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      
      // Fetch candidates with CRI data
      const { data, error } = await supabase
        .from('admin_cri_dashboard')
        .select('*')
        .order('final_cri', { ascending: false });

      if (error) {
        throw error;
      }

      setCandidates(data || []);
      
      // Set selected candidate from URL or first candidate
      if (candidateId) {
        setSelectedCandidate(candidateId);
      } else if (data && data.length > 0) {
        setSelectedCandidate(data[0].user_id);
      }
      
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching candidates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCandidateSelect = (userId: string) => {
    setSelectedCandidate(userId);
    navigate(`/cri-calculation/${userId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading CRI data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardHeader>
            <CardTitle className="text-red-600 flex items-center">
              <BarChart3 className="mr-2" />
              CRI System Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {error}
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <p>Possible solutions:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Run the CRI database setup SQL</li>
                <li>Add sample data using the setup guide</li>
                <li>Check Supabase connection</li>
              </ul>
            </div>
            <Button 
              onClick={() => window.location.reload()} 
              className="w-full mt-4"
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="mr-2" />
              No CRI Data Found
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              No candidates with CRI assessments found.
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <p>To get started:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Complete the CRI system setup</li>
                <li>Add sample assessment data</li>
                <li>Have users complete assessments</li>
              </ul>
            </div>
            <Button 
              onClick={() => navigate('/admin')} 
              className="w-full mt-4"
            >
              Go to Admin Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header with candidate selector */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(-1)}
                className="flex items-center"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                  CRI Assessment Dashboard
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Badge variant={userRole === 'manager' ? 'default' : 'secondary'}>
                {userRole === 'manager' ? 'Manager View' : 'Technical View'}
              </Badge>
              
              {/* Candidate Selector */}
              <select
                value={selectedCandidate}
                onChange={(e) => handleCandidateSelect(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="">Select Candidate</option>
                {candidates.map((candidate) => (
                  <option key={candidate.user_id} value={candidate.user_id}>
                    {candidate.full_name} - CRI: {candidate.final_cri}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Candidate Summary Bar */}
      {selectedCandidate && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                {(() => {
                  const candidate = candidates.find(c => c.user_id === selectedCandidate);
                  if (!candidate) return null;
                  
                  return (
                    <>
                      <div className="flex items-center space-x-2">
                        <UserCheck className="h-5 w-5 text-blue-600" />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {candidate.full_name}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm">
                        <div>
                          <span className="text-gray-500">CRI Score:</span>
                          <span className="ml-1 font-bold text-blue-600">
                            {candidate.final_cri}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Assessments:</span>
                          <span className="ml-1 font-medium">
                            {candidate.total_assessments}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Confidence:</span>
                          <span className="ml-1 font-medium text-green-600">
                            {candidate.confidence}%
                          </span>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
              
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={(() => {
                    const candidate = candidates.find(c => c.user_id === selectedCandidate);
                    if (!candidate) return 'secondary';
                    
                    if (candidate.final_cri >= 75) return 'default';
                    if (candidate.final_cri >= 65) return 'secondary';
                    if (candidate.final_cri >= 55) return 'outline';
                    return 'destructive';
                  })()}
                >
                  {(() => {
                    const candidate = candidates.find(c => c.user_id === selectedCandidate);
                    if (!candidate) return 'Unknown';
                    
                    if (candidate.final_cri >= 75) return 'Strong Hire';
                    if (candidate.final_cri >= 65) return 'Hire';
                    if (candidate.final_cri >= 55) return 'Consider';
                    return 'Do Not Hire';
                  })()}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Dashboard */}
      {selectedCandidate ? (
        <CRICalculationDashboard 
          userRole={userRole} 
          candidateId={selectedCandidate} 
        />
      ) : (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Select a candidate to view their CRI assessment</p>
        </div>
      )}
    </div>
  );
};

export default CRICalculationPage;