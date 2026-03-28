import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Icon } from '../../utils/iconManager';
import { TechIcon } from '../../utils/techIcons';

// CSV File Types
export type CsvFileType = 'mcq' | 'coding' | 'scenario';

export interface CsvValidationError {
  row: number;
  column: string;
  error: string;
  severity: 'error' | 'warning';
}

export interface CsvUploadResult {
  success: boolean;
  totalRows: number;
  validRows: number;
  errors: CsvValidationError[];
  fileType: CsvFileType;
  fileName: string;
  uploadedAt: Date;
}

export interface CsvTemplate {
  type: CsvFileType;
  name: string;
  description: string;
  requiredColumns: string[];
  optionalColumns: string[];
  sampleData: Record<string, string>;
  icon: string;
}

const CSV_TEMPLATES: CsvTemplate[] = [
  {
    type: 'mcq',
    name: 'Multiple Choice Questions (MCQ)',
    description: 'Standard multiple choice questions with 4 options',
    requiredColumns: ['question', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'skill_name', 'difficulty_level'],
    optionalColumns: ['explanation', 'topics', 'time_limit', 'points'],
    sampleData: {
      question: 'What is React?',
      option_a: 'A JavaScript library',
      option_b: 'A database',
      option_c: 'A server',
      option_d: 'An operating system',
      correct_answer: 'A',
      skill_name: 'React',
      difficulty_level: 'easy',
      explanation: 'React is a JavaScript library for building user interfaces'
    },
    icon: 'help-circle'
  },
  {
    type: 'coding',
    name: 'Coding Problems',
    description: 'Programming challenges with test cases',
    requiredColumns: ['question_title', 'problem_statement', 'programming_language', 'difficulty_level', 'correct_solution'],
    optionalColumns: ['starter_code', 'test_case_1_input', 'test_case_1_output', 'time_complexity', 'space_complexity', 'topics'],
    sampleData: {
      question_title: 'Two Sum Problem',
      problem_statement: 'Given an array of integers, return indices of two numbers that add up to target',
      programming_language: 'javascript',
      difficulty_level: 'easy',
      correct_solution: 'function twoSum(nums, target) { /* solution */ }',
      starter_code: 'function twoSum(nums, target) { // Your code here }',
      test_case_1_input: '[2,7,11,15], 9',
      test_case_1_output: '[0,1]'
    },
    icon: 'code'
  },
  {
    type: 'scenario',
    name: 'Scenario-Based Questions',
    description: 'Real-world problem-solving scenarios',
    requiredColumns: ['scenario_title', 'scenario_description', 'question', 'expected_approach', 'skill_name', 'difficulty_level'],
    optionalColumns: ['context', 'constraints', 'evaluation_criteria', 'sample_answer'],
    sampleData: {
      scenario_title: 'Database Performance Issue',
      scenario_description: 'Your e-commerce site is experiencing slow query performance during peak hours',
      question: 'How would you identify and resolve the performance bottleneck?',
      expected_approach: 'Analyze query execution plans, check indexes, consider caching strategies',
      skill_name: 'Database Optimization',
      difficulty_level: 'medium',
      context: 'High-traffic e-commerce platform with 1M+ users'
    },
    icon: 'layers'
  }
];

export const EnhancedCsvUpload: React.FC = () => {
  const [selectedFileType, setSelectedFileType] = useState<CsvFileType | null>(null);
  const [uploadResult, setUploadResult] = useState<CsvUploadResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<CsvTemplate | null>(null);
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Validate CSV content based on file type
  const validateCsvContent = useCallback((content: string, fileType: CsvFileType): CsvValidationError[] => {
    const errors: CsvValidationError[] = [];
    const lines = content.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      errors.push({
        row: 0,
        column: 'file',
        error: 'CSV file must contain at least a header row and one data row',
        severity: 'error'
      });
      return errors;
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const template = CSV_TEMPLATES.find(t => t.type === fileType);
    
    if (!template) {
      errors.push({
        row: 0,
        column: 'file',
        error: 'Invalid file type selected',
        severity: 'error'
      });
      return errors;
    }

    // Check required columns
    const missingColumns = template.requiredColumns.filter(col => 
      !headers.includes(col.toLowerCase())
    );
    
    if (missingColumns.length > 0) {
      errors.push({
        row: 0,
        column: 'headers',
        error: `Missing required columns: ${missingColumns.join(', ')}`,
        severity: 'error'
      });
    }

    // Validate each data row
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(',').map(cell => cell.trim());
      
      if (row.length !== headers.length) {
        errors.push({
          row: i + 1,
          column: 'row',
          error: `Row has ${row.length} columns but header has ${headers.length}`,
          severity: 'error'
        });
        continue;
      }

      // Validate required fields are not empty
      template.requiredColumns.forEach((requiredCol, colIndex) => {
        const headerIndex = headers.indexOf(requiredCol.toLowerCase());
        if (headerIndex !== -1 && (!row[headerIndex] || row[headerIndex].trim() === '')) {
          errors.push({
            row: i + 1,
            column: requiredCol,
            error: `Required field '${requiredCol}' is empty`,
            severity: 'error'
          });
        }
      });

      // Validate difficulty level
      const difficultyIndex = headers.indexOf('difficulty_level');
      if (difficultyIndex !== -1) {
        const difficulty = row[difficultyIndex]?.toLowerCase();
        if (difficulty && !['easy', 'medium', 'hard'].includes(difficulty)) {
          errors.push({
            row: i + 1,
            column: 'difficulty_level',
            error: `Invalid difficulty level '${difficulty}'. Must be: easy, medium, or hard`,
            severity: 'error'
          });
        }
      }

      // Validate MCQ specific fields
      if (fileType === 'mcq') {
        const correctAnswerIndex = headers.indexOf('correct_answer');
        if (correctAnswerIndex !== -1) {
          const correctAnswer = row[correctAnswerIndex]?.toUpperCase();
          if (correctAnswer && !['A', 'B', 'C', 'D'].includes(correctAnswer)) {
            errors.push({
              row: i + 1,
              column: 'correct_answer',
              error: `Invalid correct answer '${correctAnswer}'. Must be A, B, C, or D`,
              severity: 'error'
            });
          }
        }
      }
    }

    return errors;
  }, []);

  // Handle file upload with comprehensive validation
  const handleFileUpload = async (file: File) => {
    if (!selectedFileType) {
      alert('Please select a file type first');
      return;
    }

    if (!file.name.endsWith('.csv')) {
      alert('Please select a CSV file');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const content = await file.text();
      const errors = validateCsvContent(content, selectedFileType);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      const lines = content.split('\n').filter(line => line.trim());
      const totalRows = lines.length - 1; // Exclude header
      const validRows = totalRows - errors.filter(e => e.severity === 'error').length;

      const result: CsvUploadResult = {
        success: errors.filter(e => e.severity === 'error').length === 0,
        totalRows,
        validRows,
        errors,
        fileType: selectedFileType,
        fileName: file.name,
        uploadedAt: new Date()
      };

      setUploadResult(result);

      // If successful, you would typically send to backend here
      if (result.success) {
        console.log('CSV validation successful, ready to import:', result);
        // await csvImportService.importValidatedCsv(content, selectedFileType);
      }

    } catch (error) {
      console.error('Error processing CSV:', error);
      setUploadResult({
        success: false,
        totalRows: 0,
        validRows: 0,
        errors: [{
          row: 0,
          column: 'file',
          error: `Failed to process file: ${error instanceof Error ? error.message : 'Unknown error'}`,
          severity: 'error'
        }],
        fileType: selectedFileType,
        fileName: file.name,
        uploadedAt: new Date()
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  // Handle drag and drop
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  }, [selectedFileType]);

  // Generate CSV template
  const generateCsvTemplate = (template: CsvTemplate) => {
    const headers = [...template.requiredColumns, ...template.optionalColumns];
    const sampleRow = headers.map(header => template.sampleData[header] || '');
    
    const csvContent = [
      headers.join(','),
      sampleRow.join(',')
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.type}-template.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Enhanced CSV Upload System
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Upload questions with intelligent validation and error handling
        </p>
      </div>

      {/* File Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon name="file-text" className="w-5 h-5" />
            Step 1: Select Question Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CSV_TEMPLATES.map((template) => (
              <motion.div
                key={template.type}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedFileType === template.type
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setSelectedFileType(template.type)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Icon name={template.icon} className="w-6 h-6 text-blue-600" />
                  <h3 className="font-semibold">{template.name}</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {template.description}
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {template.requiredColumns.length} required fields
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTemplate(template);
                      setShowTemplateDialog(true);
                    }}
                  >
                    <Icon name="download" className="w-4 h-4" />
                    Template
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>

          {selectedFileType && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
            >
              <div className="flex items-center gap-2">
                <Icon name="check-circle" className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-800 dark:text-green-300">
                  Selected: {CSV_TEMPLATES.find(t => t.type === selectedFileType)?.name}
                </span>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* File Upload */}
      {selectedFileType && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icon name="upload" className="w-5 h-5" />
                Step 2: Upload CSV File
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
                  dragActive
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-300 dark:border-gray-600'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Icon 
                  name="upload" 
                  size={48} 
                  className={`mx-auto mb-4 ${dragActive ? 'text-blue-500' : 'text-gray-400'}`} 
                />
                <p className="text-lg font-medium mb-2">
                  {dragActive ? 'Drop your CSV file here' : 'Upload CSV File'}
                </p>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Drag and drop your file here, or click to browse
                </p>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                  className="hidden"
                />
                
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="mb-4"
                >
                  {isUploading ? 'Processing...' : 'Choose File'}
                </Button>

                {isUploading && (
                  <div className="mt-4">
                    <Progress value={uploadProgress} className="w-full" />
                    <p className="text-sm text-gray-600 mt-2">
                      Processing file... {uploadProgress}%
                    </p>
                  </div>
                )}
              </div>

              {/* Upload Instructions */}
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
                  📋 Upload Guidelines
                </h3>
                <div className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                  <p>• File must be in CSV format (.csv extension)</p>
                  <p>• First row should contain column headers</p>
                  <p>• Use comma (,) as delimiter</p>
                  <p>• Enclose text with commas in quotes</p>
                  <p>• Maximum file size: 10MB</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Upload Results */}
      <AnimatePresence>
        {uploadResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon 
                    name={uploadResult.success ? "check-circle" : "alert-circle"} 
                    className={`w-5 h-5 ${uploadResult.success ? 'text-green-600' : 'text-red-600'}`} 
                  />
                  Upload Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {uploadResult.totalRows}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Total Rows
                      </div>
                    </div>
                    <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {uploadResult.validRows}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Valid Rows
                      </div>
                    </div>
                    <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">
                        {uploadResult.errors.filter(e => e.severity === 'error').length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Errors
                      </div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {uploadResult.errors.filter(e => e.severity === 'warning').length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Warnings
                      </div>
                    </div>
                  </div>

                  {/* Status Alert */}
                  <Alert className={uploadResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                    <Icon 
                      name={uploadResult.success ? "check-circle" : "alert-circle"} 
                      className="h-4 w-4" 
                    />
                    <AlertDescription>
                      {uploadResult.success 
                        ? `✅ File processed successfully! ${uploadResult.validRows} questions are ready to import.`
                        : `❌ File contains ${uploadResult.errors.filter(e => e.severity === 'error').length} errors that must be fixed before import.`
                      }
                    </AlertDescription>
                  </Alert>

                  {/* Error Details */}
                  {uploadResult.errors.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        Issues Found:
                      </h3>
                      <div className="max-h-64 overflow-y-auto space-y-1">
                        {uploadResult.errors.map((error, index) => (
                          <div
                            key={index}
                            className={`p-2 rounded text-sm ${
                              error.severity === 'error'
                                ? 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300'
                                : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
                            }`}
                          >
                            <span className="font-medium">
                              Row {error.row}, Column "{error.column}":
                            </span>{' '}
                            {error.error}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    {uploadResult.success && (
                      <Button className="bg-green-600 hover:bg-green-700">
                        <Icon name="check" className="w-4 h-4 mr-2" />
                        Import Questions
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => setUploadResult(null)}
                    >
                      Upload Another File
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const template = CSV_TEMPLATES.find(t => t.type === uploadResult.fileType);
                        if (template) generateCsvTemplate(template);
                      }}
                    >
                      <Icon name="download" className="w-4 h-4 mr-2" />
                      Download Template
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Template Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedTemplate?.name} Template
            </DialogTitle>
          </DialogHeader>
          {selectedTemplate && (
            <div className="space-y-4">
              <p className="text-gray-600 dark:text-gray-400">
                {selectedTemplate.description}
              </p>
              
              <div>
                <h3 className="font-semibold mb-2">Required Columns:</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedTemplate.requiredColumns.map(col => (
                    <Badge key={col} className="bg-red-100 text-red-800">
                      {col}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Optional Columns:</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedTemplate.optionalColumns.map(col => (
                    <Badge key={col} variant="outline">
                      {col}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Sample Data:</h3>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded text-sm overflow-x-auto">
                  <pre>{JSON.stringify(selectedTemplate.sampleData, null, 2)}</pre>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  onClick={() => generateCsvTemplate(selectedTemplate)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Icon name="download" className="w-4 h-4 mr-2" />
                  Download Template
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};