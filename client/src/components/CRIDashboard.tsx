// ============================================================================
// CRI DASHBOARD COMPONENT
// ============================================================================
// This component displays the Career Readiness Index dashboard with interactive
// visualizations, dimension breakdowns, and performance analysis
//
// MODIFICATION GUIDE:
// - To change layout: Modify the JSX structure and CSS classes
// - To add new visualizations: Add components in the appropriate sections
// - To modify styling: Update Tailwind classes or add custom CSS
// - To change data display: Edit the data processing logic
// ============================================================================

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  TrendingUp, 
  Target, 
  Brain, 
  Zap, 
  MessageSquare, 
  Eye, 
  Bot,
  RefreshCw,
  Award,
  BarChart3
} from 'lucide-react';
import { CRIService, CRICalculation, CRIDimension } from '../services/criService';
import { cn } from '../lib/utils';

// ============================================================================
// CONFIGURATION AND CONSTANTS
// ============================================================================
// These constants control the visual appearance and behavior of the dashboard
// MODIFICATION: Update these to customize the dashboard appearance

/**
 * Icon mapping for different skill dimensions
 * CUSTOMIZATION: Add/modify icons for new dimensions
 */
const dimensionIcons: Record<string, React.ReactNode> = {
  'Problem Solving': <Brain className="w-5 h-5" />,
  'Applied Execution': <Zap className="w-5 h-5" />,
  'Communication': <MessageSquare className="w-5 h-5" />,
  'Learning Agility': <TrendingUp className="w-5 h-5" />,
  'Attention to Detail': <Eye className="w-5 h-5" />,
  'AI Collaboration': <Bot className="w-5 h-5" />,
  // MODIFICATION: Add new dimension icons here
  // 'New Dimension': <NewIcon className="w-5 h-5" />,
};

/**
 * Component props interface
 * CUSTOMIZATION: Add new props here for additional functionality
 */
interface CRIDashboardProps {
  careerId?: string;        // Optional career ID for career-specific CRI
  className?: string;       // Additional CSS classes
  // MODIFICATION: Add new props here
  // showHistory?: boolean;    // Whether to show historical data
  // compactMode?: boolean;    // Whether to use compact layout
}

// ============================================================================
// MAIN COMPONENT DEFINITION
// ============================================================================

export const CRIDashboard: React.FC<CRIDashboardProps> = ({ 
  careerId, 
  className 
}) => {
  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================
  // These state variables control the component's behavior and data
  // MODIFICATION: Add new state variables for additional features
  
  const [cri, setCRI] = useState<CRICalculation | null>(null);  // Current CRI data
  const [loading, setLoading] = useState(true);                // Loading state for initial load
  const [calculating, setCalculating] = useState(false);       // Loading state for recalculation
  const [error, setError] = useState<string | null>(null);     // Error state for error handling
  
  // MODIFICATION: Add additional state variables here
  // const [history, setHistory] = useState<CRICalculation[]>([]);
  // const [showDetails, setShowDetails] = useState(false);

  // ==========================================================================
  // DATA LOADING FUNCTIONS
  // ==========================================================================
  
  /**
   * Load existing CRI data from the database
   * This function retrieves cached CRI calculations
   * MODIFICATION: Add additional data loading logic here
   */
  const loadCRI = async () => {
    try {
      setLoading(true);
      setError(null); // Clear any previous errors
      
      const data = await CRIService.getUserCRI(careerId);
      setCRI(data);
      
      // MODIFICATION: Load additional data here
      // const historyData = await CRIService.getCRIHistory();
      // setHistory(historyData);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load CRI';
      setError(errorMessage);
      console.error('CRI loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Recalculate CRI using the database function
   * This function triggers a fresh CRI calculation
   * MODIFICATION: Add pre/post calculation logic here
   */
  const recalculateCRI = async () => {
    try {
      setCalculating(true);
      setError(null); // Clear any previous errors
      
      // MODIFICATION: Add pre-calculation logic here
      // await validateUserData();
      
      const data = await CRIService.calculateUserCRI(careerId);
      setCRI(data);
      
      // MODIFICATION: Add post-calculation logic here
      // await logCalculationEvent(data);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to calculate CRI';
      setError(errorMessage);
      console.error('CRI calculation error:', err);
    } finally {
      setCalculating(false);
    }
  };

  // ==========================================================================
  // LIFECYCLE HOOKS
  // ==========================================================================
  
  /**
   * Load CRI data when component mounts or careerId changes
   * MODIFICATION: Add additional dependencies to the dependency array
   */
  useEffect(() => {
    loadCRI();
  }, [careerId]); // Reload when career changes

  // ==========================================================================
  // LOADING STATE COMPONENT
  // ==========================================================================
  // This shows a loading spinner while CRI data is being fetched
  // MODIFICATION: Customize the loading appearance here
  
  if (loading) {
    return (
      <Card className={cn("glass-card", className)}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-48">
            {/* MODIFICATION: Replace with custom loading component */}
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
            {/* Alternative loading options:
            <div className="text-center">
              <div className="animate-pulse">Loading CRI...</div>
            </div>
            */}
          </div>
        </CardContent>
      </Card>
    );
  }

  // ==========================================================================
  // ERROR STATE COMPONENT
  // ==========================================================================
  // This shows error messages when CRI loading fails
  // MODIFICATION: Customize error handling and display here
  
  if (error) {
    return (
      <Card className={cn("glass-card border-red-200", className)}>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <p className="mb-4">{error}</p>
            {/* MODIFICATION: Add more error handling options */}
            <Button onClick={loadCRI} variant="outline">
              Try Again
            </Button>
            {/* Additional error actions:
            <Button onClick={() => setError(null)} variant="ghost" className="ml-2">
              Dismiss
            </Button>
            */}
          </div>
        </CardContent>
      </Card>
    );
  }

  // ==========================================================================
  // NO DATA STATE COMPONENT
  // ==========================================================================
  // This shows when user has no CRI data available
  // MODIFICATION: Customize the no-data experience here
  
  if (!cri) {
    return (
      <Card className={cn("glass-card", className)}>
        <CardContent className="p-6">
          <div className="text-center">
            <Award className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">No CRI Data Available</h3>
            <p className="text-gray-600 mb-4">
              Complete some practice questions to generate your Career Readiness Index.
            </p>
            {/* MODIFICATION: Add additional CTAs or information */}
            <Button onClick={recalculateCRI} disabled={calculating}>
              {calculating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Calculating...
                </>
              ) : (
                'Calculate CRI'
              )}
            </Button>
            {/* Additional no-data actions:
            <div className="mt-4">
              <Button variant="outline" onClick={() => navigate('/practice')}>
                Start Practice Questions
              </Button>
            </div>
            */}
          </div>
        </CardContent>
      </Card>
    );
  }

  // ==========================================================================
  // DATA PROCESSING
  // ==========================================================================
  // Process CRI data for display
  // MODIFICATION: Add additional data processing logic here
  
  const insights = CRIService.getCRIInsights(cri);
  const dimensionAnalysis = CRIService.analyzeDimensionPerformance(cri.dimension_scores);
  
  // MODIFICATION: Add more data processing
  // const trend = CRIService.calculateCRITrend(history);
  // const benchmarkData = await getBenchmarkData(cri.final_cri);

  // ==========================================================================
  // MAIN DASHBOARD RENDER
  // ==========================================================================
  // This is the main dashboard layout with all CRI visualizations
  // MODIFICATION: Modify the layout structure and components here
  
  return (
    <div className={cn("space-y-6", className)}>
      
      {/* ====================================================================
          MAIN CRI SCORE CARD
          ==================================================================== */}
      {/* This card displays the primary CRI score with circular progress */}
      {/* MODIFICATION: Customize the main score display here */}
      
      <Card className="glass-card">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Target className="w-6 h-6 text-brand" />
              Career Readiness Index
              {/* MODIFICATION: Add additional header elements */}
              {/* {careerId && <Badge variant="outline">Career-Specific</Badge>} */}
            </CardTitle>
            <Button 
              onClick={recalculateCRI} 
              disabled={calculating}
              variant="outline"
              size="sm"
            >
              {calculating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* ==============================================================
                CIRCULAR PROGRESS SCORE DISPLAY
                ============================================================== */}
            {/* MODIFICATION: Customize the circular progress appearance */}
            
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
                className="relative w-32 h-32 mx-auto mb-4"
              >
                {/* Background circle */}
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-gray-200"
                  />
                  {/* Progress circle */}
                  {/* MODIFICATION: Change colors, stroke width, or animation here */}
                  <motion.circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    className="text-brand"
                    initial={{ strokeDasharray: "0 351.86" }}
                    animate={{ 
                      strokeDasharray: `${(cri.final_cri / 100) * 351.86} 351.86` 
                    }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </svg>
                
                {/* Score text in center */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-brand">
                      {Math.round(cri.final_cri)}
                    </div>
                    <div className="text-sm text-gray-600">/ 100</div>
                  </div>
                </div>
              </motion.div>
              
              {/* Level badge and message */}
              <Badge className={cn("mb-2", insights.color)}>
                {insights.level}
              </Badge>
              <p className="text-sm text-gray-600">{insights.message}</p>
            </div>

            {/* ==============================================================
                METRICS SECTION
                ============================================================== */}
            {/* MODIFICATION: Add/remove metrics or change their display */}
            
            <div className="space-y-4">
              {/* Confidence metric */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Confidence</span>
                  <span>{Math.round(cri.confidence_percentage)}%</span>
                </div>
                <Progress value={cri.confidence_percentage} className="h-2" />
              </div>
              
              {/* Assessment integrity metric */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Assessment Integrity</span>
                  <span>{Math.round(cri.assessment_integrity)}%</span>
                </div>
                <Progress value={cri.assessment_integrity} className="h-2" />
              </div>
              
              {/* Formula breakdown */}
              <div className="pt-2 border-t">
                <div className="text-xs text-gray-500 space-y-1">
                  <div>Raw CRI: {Math.round(cri.raw_cri)}</div>
                  <div>Balanced CRI: {Math.round(cri.balanced_cri)}</div>
                  {/* MODIFICATION: Add more formula details here */}
                </div>
              </div>
            </div>

            {/* ==============================================================
                RECOMMENDATIONS SECTION
                ============================================================== */}
            {/* MODIFICATION: Customize recommendations display */}
            
            <div>
              <h4 className="font-semibold mb-3">Recommendations</h4>
              <ul className="space-y-2">
                {insights.recommendations.map((rec, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 flex-shrink-0" />
                    {rec}
                  </li>
                ))}
              </ul>
              {/* MODIFICATION: Add action buttons for recommendations */}
              {/* <div className="mt-4">
                <Button size="sm" variant="outline">View Learning Path</Button>
              </div> */}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ====================================================================
          DETAILED ANALYSIS TABS
          ==================================================================== */}
      {/* This section provides detailed breakdowns and analysis */}
      {/* MODIFICATION: Add/remove tabs or change their content */}
      
      <Tabs defaultValue="dimensions" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="dimensions">Dimension Breakdown</TabsTrigger>
          <TabsTrigger value="analysis">Performance Analysis</TabsTrigger>
          {/* MODIFICATION: Add more tabs here */}
          {/* <TabsTrigger value="history">Historical Trends</TabsTrigger> */}
          {/* <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger> */}
        </TabsList>

        {/* ==================================================================
            DIMENSIONS TAB - Individual dimension performance
            ================================================================== */}
        {/* MODIFICATION: Customize dimension display cards */}
        
        <TabsContent value="dimensions" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(cri.dimension_scores).map(([name, dimension]) => (
              <Card key={name} className="glass-card">
                <CardContent className="p-4">
                  {/* Dimension header with icon */}
                  <div className="flex items-center gap-3 mb-3">
                    {dimensionIcons[name] || <BarChart3 className="w-5 h-5" />}
                    <div>
                      <h4 className="font-semibold text-sm">{name}</h4>
                      <p className="text-xs text-gray-600">
                        Weight: {Math.round(dimension.weight * 100)}%
                      </p>
                    </div>
                  </div>
                  
                  {/* Dimension score and progress */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Score</span>
                      <span className="font-semibold">
                        {Math.round(dimension.raw_score)}%
                      </span>
                    </div>
                    <Progress value={dimension.raw_score} className="h-2" />
                    
                    {/* Question statistics */}
                    <div className="text-xs text-gray-500 pt-1">
                      {dimension.correct_answers}/{dimension.questions_attempted} correct
                      {/* MODIFICATION: Add more statistics here */}
                      {/* <div>Accuracy: {Math.round((dimension.correct_answers / dimension.questions_attempted) * 100)}%</div> */}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ==================================================================
            ANALYSIS TAB - Performance analysis and insights
            ================================================================== */}
        {/* MODIFICATION: Add more analysis components */}
        
        <TabsContent value="analysis" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Strengths section */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg">Strengths</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dimensionAnalysis.strongest.map((dimension) => (
                    <div key={dimension} className="flex items-center gap-3">
                      {dimensionIcons[dimension]}
                      <div>
                        <div className="font-medium">{dimension}</div>
                        <div className="text-sm text-green-600">
                          {Math.round(cri.dimension_scores[dimension]?.raw_score || 0)}% performance
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Areas for improvement section */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg">Areas for Improvement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dimensionAnalysis.weakest.map((dimension) => (
                    <div key={dimension} className="flex items-center gap-3">
                      {dimensionIcons[dimension]}
                      <div>
                        <div className="font-medium">{dimension}</div>
                        <div className="text-sm text-orange-600">
                          {Math.round(cri.dimension_scores[dimension]?.raw_score || 0)}% performance
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance balance analysis */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Performance Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <div className={cn(
                  "w-3 h-3 rounded-full",
                  dimensionAnalysis.balanced ? "bg-green-500" : "bg-yellow-500"
                )} />
                <span className="font-medium">
                  {dimensionAnalysis.balanced ? "Well-Balanced" : "Needs Balance"}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                {dimensionAnalysis.balanced
                  ? "Your skills are well-distributed across all dimensions, showing comprehensive career readiness."
                  : "Consider focusing on weaker areas to achieve better balance across all skill dimensions."
                }
              </p>
              {/* MODIFICATION: Add action buttons for improvement */}
              {/* {!dimensionAnalysis.balanced && (
                <div className="mt-4">
                  <Button size="sm" variant="outline">Create Improvement Plan</Button>
                </div>
              )} */}
            </CardContent>
          </Card>
        </TabsContent>

        {/* MODIFICATION: Add additional tab content here */}
        {/* <TabsContent value="history">
          <HistoricalTrendsComponent history={history} />
        </TabsContent> */}
        
      </Tabs>
    </div>
  );
};

// ============================================================================
// COMPONENT EXPORT
// ============================================================================
// Export the component as default for easy importing
// MODIFICATION: Add named exports here if needed

export default CRIDashboard;

// Named exports for specific use cases
// MODIFICATION: Add additional exports here
// export { CRIDashboard };
// export type { CRIDashboardProps };