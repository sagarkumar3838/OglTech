import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Icon } from '../../utils/iconManager';
import { TechIcon } from '../../utils/techIcons';
import { csvImportService } from '../../services/csvImportService';
import { supabase } from '../../config/supabase';

type QuestionType = 'mcq' | 'coding' | 'scenario';

interface UploadResult {
  success: number;
  errors: string[];
  type: QuestionType;
}

export const EnhancedCsvImportManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [loading, setLoading] = useState(false);
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([]);
  
  const mcqFileInputRef = useRef<HTMLInputElement>(null);
  const codingFileInputRef = useRef<HTMLInputElement>(null);
  const scenarioFileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: QuestionType) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      alert('Please select a CSV file');
      return;
    }

    try {
      setLoading(true);
      const content = await file.text();
      
      let result;
      switch (type) {
        case 'mcq':
          result = await handleMcqUpload(content, file.name);
          break;
        case 'coding':
          result = await handleCodingUpload(content, file.name);
          break;
        case 'scenario':
          result = await handleScenarioUpload(content, file.name);
          break;
        default:
          throw new Error('Unknown question type');
      }
      
      setUploadResults(prev => [...prev, { ...result, type }]);
      
      // Clear file input
      const inputRef = type === 'mcq' ? mcqFileInputRef : 
                      type === 'coding' ? codingFileInputRef : 
                      scenarioFileInputRef;
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error uploading CSV:', error);
      alert('Error uploading CSV: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleMcqUpload = async (content: string, filename: string) => {
    // Parse MCQ CSV format
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length < 2) throw new Error('CSV must have header and at least one data row');

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const errors: string[] = [];
    let successCount = 0;

    // Expected MCQ format: skill,level,type,question,option_a,option_b,option_c,option_d,correct_answer,explanation
    const requiredHeaders = ['skill', 'level', 'type', 'question', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'explanation'];
    const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
    
    if (missingHeaders.length > 0) {
      throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
    }

    // Process each row and insert into practice_questions table
    for (let i = 1; i < lines.length; i++) {
      try {
        const values = parseCsvLine(lines[i]);
        if (values.length !== headers.length) {
          errors.push(`Row ${i + 1}: Column count mismatch`);
          continue;
        }

        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index]?.trim() || null;
        });

        // Validate required fields
        if (!row.skill || !row.level || !row.question || !row.correct_answer) {
          errors.push(`Row ${i + 1}: Missing required fields`);
          continue;
        }

        // Insert into practice_questions table via Supabase
        const { error } = await supabase
          .from('practice_questions')
          .insert({
            skill: row.skill,
            level: row.level.toLowerCase(),
            question_type: row.type || 'Multiple Choice',
            question: row.question,
            option_a: row.option_a,
            option_b: row.option_b,
            option_c: row.option_c,
            option_d: row.option_d,
            correct_answer: row.correct_answer,
            explanation: row.explanation,
            created_at: new Date().toISOString()
          });

        if (error) {
          errors.push(`Row ${i + 1}: ${error.message}`);
        } else {
          successCount++;
        }
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return { success: successCount, errors };
  };

  const handleCodingUpload = async (content: string, filename: string) => {
    // Use existing coding CSV import service
    const csvData = csvImportService.parseCsvContent(content);
    return await csvImportService.importCsvQuestions(csvData, filename);
  };

  const handleScenarioUpload = async (content: string, filename: string) => {
    // Placeholder for future scenario-based questions
    throw new Error('Scenario-based questions are not yet implemented');
  };

  const parseCsvLine = (line: string): string[] => {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result.map(val => val.replace(/"/g, ''));
  };

  const getTypeColor = (type: QuestionType) => {
    switch (type) {
      case 'mcq': return 'bg-blue-500 text-white';
      case 'coding': return 'bg-green-500 text-white';
      case 'scenario': return 'bg-purple-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getTypeIcon = (type: QuestionType) => {
    switch (type) {
      case 'mcq': return 'list';
      case 'coding': return 'code';
      case 'scenario': return 'file-text';
      default: return 'help-circle';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Enhanced CSV Import Manager
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Import different types of questions: MCQ, Coding, and Scenario-based
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload">Upload Questions</TabsTrigger>
          <TabsTrigger value="history">Upload History</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* MCQ Questions Upload */}
            <Card className="hover:shadow-lg transition-shadow border-2 border-blue-200 bg-blue-50 dark:bg-blue-900/20">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mb-3">
                  <Icon name="list" className="w-8 h-8 text-blue-600" />
                </div>
                <CardTitle className="text-xl">MCQ Questions</CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Multiple choice questions with 4 options
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-100 dark:bg-blue-800/50 rounded-lg p-3 text-xs">
                  <p className="font-semibold text-blue-800 dark:text-blue-200 mb-1">Required columns:</p>
                  <p className="text-blue-700 dark:text-blue-300">skill, level, question, option_a, option_b, option_c, option_d, correct_answer, explanation</p>
                </div>
                <input
                  id="mcq-file-upload"
                  name="mcqFile"
                  ref={mcqFileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={(e) => handleFileUpload(e, 'mcq')}
                  className="hidden"
                />
                <Button
                  onClick={() => mcqFileInputRef.current?.click()}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Icon name="upload" className="w-4 h-4 mr-2" />
                  {loading ? 'Uploading...' : 'Upload MCQ CSV'}
                </Button>
              </CardContent>
            </Card>

            {/* Coding Questions Upload */}
            <Card className="hover:shadow-lg transition-shadow border-2 border-green-200 bg-green-50 dark:bg-green-900/20">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mb-3">
                  <Icon name="code" className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-xl">Coding Questions</CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Programming challenges with code solutions
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-green-100 dark:bg-green-800/50 rounded-lg p-3 text-xs">
                  <p className="font-semibold text-green-800 dark:text-green-200 mb-1">Required columns:</p>
                  <p className="text-green-700 dark:text-green-300">question_title, problem_statement, skill_name, difficulty_level, programming_language, correct_solution</p>
                </div>
                <input
                  id="coding-file-upload"
                  name="codingFile"
                  ref={codingFileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={(e) => handleFileUpload(e, 'coding')}
                  className="hidden"
                />
                <Button
                  onClick={() => codingFileInputRef.current?.click()}
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Icon name="upload" className="w-4 h-4 mr-2" />
                  {loading ? 'Uploading...' : 'Upload Coding CSV'}
                </Button>
              </CardContent>
            </Card>

            {/* Scenario Questions Upload */}
            <Card className="hover:shadow-lg transition-shadow border-2 border-purple-200 bg-purple-50 dark:bg-purple-900/20 opacity-75">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 bg-purple-100 dark:bg-purple-800 rounded-full flex items-center justify-center mb-3">
                  <Icon name="file-text" className="w-8 h-8 text-purple-600" />
                </div>
                <CardTitle className="text-xl">Scenario Questions</CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Real-world scenario-based problems
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-purple-100 dark:bg-purple-800/50 rounded-lg p-3 text-xs">
                  <p className="font-semibold text-purple-800 dark:text-purple-200 mb-1">Coming Soon:</p>
                  <p className="text-purple-700 dark:text-purple-300">Scenario-based questions with context, analysis, and solutions</p>
                </div>
                <Button
                  disabled={true}
                  className="w-full bg-purple-400 cursor-not-allowed"
                >
                  <Icon name="clock" className="w-4 h-4 mr-2" />
                  Coming Soon
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* CSV Format Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icon name="download" className="w-5 h-5" />
                CSV Templates & Guides
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="font-semibold">MCQ Template</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Use <code>question-template.csv</code> for multiple choice questions
                  </p>
                  <Button variant="outline" size="sm">
                    <Icon name="download" className="w-4 h-4 mr-2" />
                    Download MCQ Template
                  </Button>
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold">Coding Template</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Use <code>coding-questions-template.csv</code> for programming challenges
                  </p>
                  <Button variant="outline" size="sm">
                    <Icon name="download" className="w-4 h-4 mr-2" />
                    Download Coding Template
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icon name="history" className="w-5 h-5" />
                Upload History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {uploadResults.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No uploads yet. Start by uploading your first CSV file.
                  </div>
                ) : (
                  uploadResults.map((result, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge className={getTypeColor(result.type)}>
                            <Icon name={getTypeIcon(result.type)} className="w-3 h-3 mr-1" />
                            {result.type.toUpperCase()}
                          </Badge>
                          <span className="font-medium">
                            {result.success} questions uploaded successfully
                          </span>
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date().toLocaleString()}
                        </span>
                      </div>
                      {result.errors.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm text-red-600 font-medium">
                            {result.errors.length} errors:
                          </p>
                          <ul className="text-xs text-red-500 mt-1 max-h-20 overflow-y-auto">
                            {result.errors.slice(0, 3).map((error, errorIndex) => (
                              <li key={errorIndex}>• {error}</li>
                            ))}
                            {result.errors.length > 3 && (
                              <li>• ... and {result.errors.length - 3} more</li>
                            )}
                          </ul>
                        </div>
                      )}
                    </motion.div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};