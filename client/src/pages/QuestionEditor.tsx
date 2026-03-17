import { useState, useEffect } from 'react';
import { supabase } from '@/config/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Save, Trash2, Download } from 'lucide-react';

interface Question {
  id?: string;
  skill: string;
  level: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
  topic: string;
  mdn_link?: string;
}

export default function QuestionEditor() {
  const { toast } = useToast();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question>({
    skill: '',
    level: 'beginner',
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: 'A',
    explanation: '',
    topic: ''
  });
  const [selectedSkill, setSelectedSkill] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [skills, setSkills] = useState<string[]>([]);

  useEffect(() => {
    loadSkills();
  }, []);

  useEffect(() => {
    if (selectedSkill && selectedLevel) {
      loadQuestions();
    }
  }, [selectedSkill, selectedLevel]);

  const loadSkills = async () => {
    const { data, error } = await supabase
      .from('practice_questions')
      .select('skill')
      .order('skill');

    if (!error && data) {
      const uniqueSkills = Array.from(new Set(data.map((d: any) => d.skill))) as string[];
      setSkills(uniqueSkills);
    }
  };

  const loadQuestions = async () => {
    const { data, error } = await supabase
      .from('practice_questions')
      .select('*')
      .eq('skill', selectedSkill)
      .eq('level', selectedLevel)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to load questions',
        variant: 'destructive'
      });
    } else {
      setQuestions(data || []);
    }
  };

  const handleSave = async () => {
    if (!currentQuestion.skill || !currentQuestion.question_text) {
      toast({
        title: 'Validation Error',
        description: 'Skill and question text are required',
        variant: 'destructive'
      });
      return;
    }

    const { error } = await supabase
      .from('practice_questions')
      .insert([currentQuestion]);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Question saved successfully'
      });
      resetForm();
      loadQuestions();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('practice_questions')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Question deleted'
      });
      loadQuestions();
    }
  };

  const resetForm = () => {
    setCurrentQuestion({
      skill: selectedSkill || '',
      level: selectedLevel || 'beginner',
      question_text: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_answer: 'A',
      explanation: '',
      topic: ''
    });
  };

  const exportToCSV = () => {
    if (questions.length === 0) {
      toast({
        title: 'No Data',
        description: 'No questions to export',
        variant: 'destructive'
      });
      return;
    }

    const header = 'skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link\n';
    const rows = questions.map(q => {
      const fields = [
        q.skill,
        q.level,
        q.question_text,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        q.correct_answer,
        q.explanation,
        q.topic,
        q.mdn_link || ''
      ];
      return fields.map(f => `"${String(f).replace(/"/g, '""')}"`).join(',');
    }).join('\n');

    const csv = header + rows;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedSkill}-${selectedLevel}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: 'Success',
      description: 'CSV file downloaded'
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Question Editor</h1>
        <p className="text-muted-foreground">Add and manage questions easily</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Question Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add New Question
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Skill</Label>
                <Input
                  value={currentQuestion.skill}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, skill: e.target.value.toLowerCase() })}
                  placeholder="e.g., javascript"
                />
              </div>
              <div>
                <Label>Level</Label>
                <Select
                  value={currentQuestion.level}
                  onValueChange={(value) => setCurrentQuestion({ ...currentQuestion, level: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Question</Label>
              <Textarea
                value={currentQuestion.question_text}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, question_text: e.target.value })}
                placeholder="Enter your question"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Option A</Label>
                <Input
                  value={currentQuestion.option_a}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, option_a: e.target.value })}
                />
              </div>
              <div>
                <Label>Option B</Label>
                <Input
                  value={currentQuestion.option_b}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, option_b: e.target.value })}
                />
              </div>
              <div>
                <Label>Option C</Label>
                <Input
                  value={currentQuestion.option_c}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, option_c: e.target.value })}
                />
              </div>
              <div>
                <Label>Option D</Label>
                <Input
                  value={currentQuestion.option_d}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, option_d: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Correct Answer</Label>
                <Select
                  value={currentQuestion.correct_answer}
                  onValueChange={(value) => setCurrentQuestion({ ...currentQuestion, correct_answer: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">A</SelectItem>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="C">C</SelectItem>
                    <SelectItem value="D">D</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Topic</Label>
                <Input
                  value={currentQuestion.topic}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, topic: e.target.value })}
                  placeholder="e.g., Closures"
                />
              </div>
            </div>

            <div>
              <Label>Explanation</Label>
              <Textarea
                value={currentQuestion.explanation}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, explanation: e.target.value })}
                placeholder="Explain why this is the correct answer"
                rows={3}
              />
            </div>

            <div>
              <Label>MDN Link (optional)</Label>
              <Input
                value={currentQuestion.mdn_link || ''}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, mdn_link: e.target.value })}
                placeholder="https://developer.mozilla.org/..."
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1">
                <Save className="w-4 h-4 mr-2" />
                Save Question
              </Button>
              <Button onClick={resetForm} variant="outline">
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Question List */}
        <Card>
          <CardHeader>
            <CardTitle>Existing Questions</CardTitle>
            <div className="flex gap-2 mt-4">
              <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select skill" />
                </SelectTrigger>
                <SelectContent>
                  {skills.map(skill => (
                    <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportToCSV} variant="outline" size="icon">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {questions.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No questions found. Select a skill and level.
                </p>
              ) : (
                questions.map((q, index) => (
                  <div key={q.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium">Q{index + 1}: {q.question_text}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Topic: {q.topic} | Answer: {q.correct_answer}
                        </p>
                      </div>
                      <Button
                        onClick={() => q.id && handleDelete(q.id)}
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {questions.length > 0 && (
              <p className="text-sm text-muted-foreground mt-4 text-center">
                Total: {questions.length} questions
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
