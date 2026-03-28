import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Icon } from '../../utils/iconManager';
import { TechIcon } from '../../utils/techIcons';
import { csvImportService, CsvImportQuestion, CsvImportStats, BulkProcessResult } from '../../services/csvImportService';

export const CsvImportManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [pendingQuestions, setPendingQuestions] = useState<CsvImportQuestion[]>([]);
  const [readyToProcess, setReadyToProcess] = useState<CsvImportQuestion[]>([]);
  const [importStats, setImportStats] = useState<CsvImportStats[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ success: number; errors: string[] } | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<CsvImportQuestion | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [bulkProcessResult, setBulkProcessResult] = useState<BulkProcessResult[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load data on component mount
  React.useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [pending, ready, stats] = await Promise.all([
        csvImportService.getPendingReviewQuestions(),
        csvImportService.getReadyToProcessQuestions(),
        csvImportService.getImportStatistics()
      ]);
      setPendingQuestions(pending);
      setReadyToProcess(ready);
      setImportStats(stats);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      alert('Please select a CSV file');
      return;
    }

    try {
      setLoading(true);
      const content = await file.text();
      const csvData = csvImportService.parseCsvContent(content);
      const result = await csvImportService.importCsvQuestions(csvData, file.name);
      
      setUploadResult(result);
      await loadData(); // Refresh data
      
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error uploading CSV:', error);
      alert('Error uploading CSV: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionSelect = (questionId: string) => {
    setSelectedQuestions(prev => 
      prev.includes(questionId) 
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  const handleSelectAll = (questions: CsvImportQuestion[]) => {
    const allIds = questions.map(q => q.id);
    setSelectedQuestions(prev => 
      prev.length === allIds.length ? [] : allIds
    );
  };

  const handleBulkReview = async (status: 'approved' | 'rejected') => {
    if (selectedQuestions.length === 0) return;

    try {
      setLoading(true);
      await csvImportService.bulkReviewQuestions(selectedQuestions, status, reviewNotes);
      setSelectedQuestions([]);
      setReviewNotes('');
      await loadData();
    } catch (error) {
      console.error('Error bulk reviewing:', error);
      alert('Error reviewing questions: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleSingleReview = async (questionId: string, status: 'approved' | 'rejected', notes?: string) => {
    try {
      setLoading(true);
      await csvImportService.reviewCsvQuestion(questionId, status, notes);
      await loadData();
    } catch (error) {
      console.error('Error reviewing question:', error);
      alert('Error reviewing question: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleBulkProcess = async () => {
    try {
      setLoading(true);
      const result = await csvImportService.bulkProcessApprovedQuestions(50);
      setBulkProcessResult(result);
      await loadData();
    } catch (error) {
      console.error('Error bulk processing:', error);
      alert('Error processing questions: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'hard': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 4) return 'text-green-600';
    if (score >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderQuestionCard = (question: CsvImportQuestion, showActions = true) => (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {showActions && (
            <input
              id={`question-${question.id}`}
              name={`question-${question.id}`}
              type="checkbox"
              checked={selectedQuestions.includes(question.id)}
              onChange={() => handleQuestionSelect(question.id)}
              className="rounded"
            />
          )}
          <h3 className="font-semibold text-lg">{question.question_title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getDifficultyColor(question.difficulty_level)}>
            {question.difficulty_level.toUpperCase()}
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <TechIcon name={question.programming_language} size={12} />
            {question.programming_language}
          </Badge>
        </div>
      </div>

      <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
        {question.problem_statement.substring(0, 200)}...
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1">
            <Icon name="code" className="w-4 h-4" />
            {question.skill_name}
          </span>
          <span className={`flex items-center gap-1 font-semibold ${getQualityColor(question.quality_score)}`}>
            <Icon name="star" className="w-4 h-4" />
            Quality: {question.quality_score}/5
          </span>
          <span className="flex items-center gap-1 text-gray-500">
            <Icon name="calendar" className="w-4 h-4" />
            {new Date(question.imported_at).toLocaleDateString()}
          </span>
        </div>

        {showActions && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedQuestion(question)}
            >
              <Icon name="eye" className="w-4 h-4" />
              View
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-green-600 hover:text-green-700"
              onClick={() => handleSingleReview(question.id, 'approved')}
            >
              <Icon name="success" className="w-4 h-4" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-red-600 hover:text-red-700"
              onClick={() => handleSingleReview(question.id, 'rejected')}
            >
              <Icon name="error" className="w-4 h-4" />
              Reject
            </Button>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
        <span className={question.has_starter_code ? 'text-green-600' : 'text-red-600'}>
          {question.has_starter_code ? '✓' : '✗'} Starter Code
        </span>
        <span className={question.has_correct_solution ? 'text-green-600' : 'text-red-600'}>
          {question.has_correct_solution ? '✓' : '✗'} Solution
        </span>
        <span className={question.has_test_cases ? 'text-green-600' : 'text-red-600'}>
          {question.has_test_cases ? '✓' : '✗'} Test Cases
        </span>
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          CSV Import Manager
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Import and manage coding questions from ChatGPT CSV files
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="upload">Upload CSV</TabsTrigger>
          <TabsTrigger value="review">
            Review ({pendingQuestions.length})
          </TabsTrigger>
          <TabsTrigger value="process">
            Process ({readyToProcess.length})
          </TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icon name="upload" className="w-5 h-5" />
                Upload CSV File
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                  <Icon name="upload" size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-medium mb-2">Upload CSV File</p>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Select a CSV file with coding questions from ChatGPT
                  </p>
                  <input
                    id="csv-file-upload"
                    name="csvFile"
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                  >
                    {loading ? 'Uploading...' : 'Choose File'}
                  </Button>
                </div>

                {uploadResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4"
                  >
                    <h3 className="font-semibold text-green-800 dark:text-green-300 mb-2">
                      Upload Complete
                    </h3>
                    <p className="text-green-700 dark:text-green-400">
                      Successfully imported {uploadResult.success} questions
                    </p>
                    {uploadResult.errors.length > 0 && (
                      <div className="mt-2">
                        <p className="text-red-700 dark:text-red-400 font-medium">
                          {uploadResult.errors.length} errors:
                        </p>
                        <ul className="text-sm text-red-600 dark:text-red-400 mt-1">
                          {uploadResult.errors.slice(0, 5).map((error, index) => (
                            <li key={index}>• {error}</li>
                          ))}
                          {uploadResult.errors.length > 5 && (
                            <li>• ... and {uploadResult.errors.length - 5} more</li>
                          )}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                )}

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
                    CSV Format Requirements
                  </h3>
                  <div className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                    <p><strong>Required columns:</strong> question_title, problem_statement, skill_name, difficulty_level, programming_language, correct_solution</p>
                    <p><strong>Optional columns:</strong> starter_code, test_case_1_input, test_case_1_output, topics, time_complexity, etc.</p>
                    <p><strong>Difficulty levels:</strong> easy, medium, hard</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="review" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Icon name="eye" className="w-5 h-5" />
                  Pending Review ({pendingQuestions.length})
                </span>
                {selectedQuestions.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Textarea
                      placeholder="Review notes (optional)"
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      className="w-64 h-8"
                    />
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => handleBulkReview('approved')}
                    >
                      Approve {selectedQuestions.length}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleBulkReview('rejected')}
                    >
                      Reject {selectedQuestions.length}
                    </Button>
                  </div>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingQuestions.length > 0 && (
                <div className="mb-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSelectAll(pendingQuestions)}
                  >
                    {selectedQuestions.length === pendingQuestions.length ? 'Deselect All' : 'Select All'}
                  </Button>
                </div>
              )}

              <div className="space-y-4">
                {pendingQuestions.map(question => renderQuestionCard(question, true))}
                {pendingQuestions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No questions pending review
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="process" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Icon name="settings" className="w-5 h-5" />
                  Ready to Process ({readyToProcess.length})
                </span>
                {readyToProcess.length > 0 && (
                  <Button
                    onClick={handleBulkProcess}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {loading ? 'Processing...' : `Process All (${readyToProcess.length})`}
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {readyToProcess.map(question => renderQuestionCard(question, false))}
                {readyToProcess.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No approved questions ready to process
                  </div>
                )}
              </div>

              {bulkProcessResult.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4"
                >
                  <h3 className="font-semibold text-green-800 dark:text-green-300 mb-2">
                    Processing Results
                  </h3>
                  <div className="space-y-1 text-sm">
                    {bulkProcessResult.map((result, index) => (
                      <div key={index} className={result.status === 'success' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
                        {result.status === 'success' ? '✓' : '✗'} {result.question_title}
                        {result.status !== 'success' && ` - ${result.status}`}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {importStats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TechIcon name={stat.programming_language} size={20} />
                      {stat.skill_name}
                    </CardTitle>
                    <Badge className={getDifficultyColor(stat.difficulty_level)}>
                      {stat.difficulty_level.toUpperCase()}
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Total Imported:</span>
                        <span className="font-semibold">{stat.total_imported}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pending Review:</span>
                        <span className="font-semibold text-yellow-600">{stat.pending_review}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Approved:</span>
                        <span className="font-semibold text-green-600">{stat.approved}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Processed:</span>
                        <span className="font-semibold text-blue-600">{stat.processed}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Quality:</span>
                        <span className={`font-semibold ${getQualityColor(stat.avg_quality_score)}`}>
                          {stat.avg_quality_score}/5
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Question Detail Dialog */}
      <Dialog open={!!selectedQuestion} onOpenChange={() => setSelectedQuestion(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedQuestion?.question_title}</DialogTitle>
          </DialogHeader>
          {selectedQuestion && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={getDifficultyColor(selectedQuestion.difficulty_level)}>
                  {selectedQuestion.difficulty_level.toUpperCase()}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <TechIcon name={selectedQuestion.programming_language} size={12} />
                  {selectedQuestion.programming_language}
                </Badge>
                <Badge variant="outline">
                  Quality: {selectedQuestion.quality_score}/5
                </Badge>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Problem Statement</h3>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedQuestion.problem_statement}
                </p>
              </div>

              {selectedQuestion.starter_code && (
                <div>
                  <h3 className="font-semibold mb-2">Starter Code</h3>
                  <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded text-sm overflow-x-auto">
                    {selectedQuestion.starter_code}
                  </pre>
                </div>
              )}

              {selectedQuestion.correct_solution && (
                <div>
                  <h3 className="font-semibold mb-2">Correct Solution</h3>
                  <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded text-sm overflow-x-auto">
                    {selectedQuestion.correct_solution}
                  </pre>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  className="text-green-600 hover:text-green-700"
                  onClick={() => {
                    handleSingleReview(selectedQuestion.id, 'approved');
                    setSelectedQuestion(null);
                  }}
                >
                  <Icon name="success" className="w-4 h-4 mr-1" />
                  Approve
                </Button>
                <Button
                  variant="outline"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => {
                    handleSingleReview(selectedQuestion.id, 'rejected');
                    setSelectedQuestion(null);
                  }}
                >
                  <Icon name="error" className="w-4 h-4 mr-1" />
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};