import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import {
  FileText,
  Search,
  Plus,
  Edit,
  Trash2,
  Upload
} from 'lucide-react';

interface Question {
  id: string;
  skill: string;
  level: 'Easy' | 'Medium' | 'Hard';
  type: 'multiple_choice' | 'coding' | 'true_false';
  question: string;
  status: 'active' | 'draft' | 'archived';
  createdAt: string;
  usage: number;
}

const QuestionBankPage: React.FC = () => {
  const [questions] = useState<Question[]>([
    {
      id: '1',
      skill: 'React',
      level: 'Medium',
      type: 'multiple_choice',
      question: 'What is the purpose of useEffect hook in React?',
      status: 'active',
      createdAt: '2024-01-15',
      usage: 234
    },
    {
      id: '2',
      skill: 'JavaScript',
      level: 'Easy',
      type: 'multiple_choice',
      question: 'What is the difference between let and var?',
      status: 'active',
      createdAt: '2024-01-10',
      usage: 456
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>;
      case 'draft':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Draft</Badge>;
      case 'archived':
        return <Badge className="bg-slate-100 text-slate-800 border-slate-200">Archived</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'Easy':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Easy</Badge>;
      case 'Medium':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Medium</Badge>;
      case 'Hard':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Hard</Badge>;
      default:
        return <Badge variant="outline">{level}</Badge>;
    }
  };

  const filteredQuestions = questions.filter(q =>
    q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.skill.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
              <FileText className="w-8 h-8 mr-3 text-blue-600" />
              Question Bank Management
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Manage questions, content, and assessments
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Question
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Questions</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    {questions.length.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search questions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Questions ({filteredQuestions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Question</th>
                    <th className="text-left py-3 px-4">Skill</th>
                    <th className="text-left py-3 px-4">Level</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Usage</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuestions.map((question) => (
                    <tr key={question.id} className="border-b hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium truncate max-w-xs">{question.question}</p>
                          <p className="text-sm text-slate-500">Created: {question.createdAt}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant="outline">{question.skill}</Badge>
                      </td>
                      <td className="py-4 px-4">{getLevelBadge(question.level)}</td>
                      <td className="py-4 px-4">{getStatusBadge(question.status)}</td>
                      <td className="py-4 px-4">{question.usage}</td>
                      <td className="py-4 px-4">
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default QuestionBankPage;