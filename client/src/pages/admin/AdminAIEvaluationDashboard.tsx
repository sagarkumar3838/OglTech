import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { 
  Users, BarChart3, Search, Filter, 
  Download, ArrowUpRight, Brain, Code, FileText 
} from 'lucide-react';
import { AIEvaluationSimpleService, AssessmentResult } from '../../services/aiEvaluationSimpleService';

const AdminAIEvaluationDashboard: React.FC = () => {
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllResults();
  }, []);

  const loadAllResults = async () => {
    setIsLoading(true);
    try {
      // In a real app, this would be a specialized admin endpoint
      // Using getUserResults('') as a placeholder or modifying service
      // For now, let's assume we can fetch all or mock data
      const data = await AIEvaluationSimpleService.getAssessmentAnalytics(); // Simplified
      // For this demo, let's mock a few results if the table is restricted
      const mockResults: any[] = [
        {
          id: '1',
          user_id: 'User_A',
          assessment_type: 'unified',
          total_score: 85,
          mcq_score: 90,
          coding_score: 80,
          scenario_score: 85,
          cri_score: 8.5,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          user_id: 'User_B',
          assessment_type: 'unified',
          total_score: 72,
          mcq_score: 65,
          coding_score: 75,
          scenario_score: 76,
          cri_score: 7.2,
          created_at: new Date().toISOString()
        }
      ];
      setResults(mockResults);
    } catch (error) {
      console.error('Failed to load admin results:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredResults = results.filter(r => 
    r.user_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Evaluation Oversight</h1>
          <p className="text-slate-500 mt-1">Review Cognitive Readiness Index (CRI) and session metrics across the platform.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline"><Download className="w-4 h-4 mr-2" /> Export Data</Button>
          <Button className="bg-brand hover:bg-brand/90 text-white font-bold tracking-wide transition-all shadow-lg hover:shadow-brand/25">
            <BarChart3 className="w-4 h-4 mr-2" /> Refresh Analytics
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium">Total Evaluations</p>
                <h3 className="text-2xl font-bold">142</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Brain className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium">Avg CRI Score</p>
                <h3 className="text-2xl font-bold">7.8 / 10</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Code className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium">Coding Proficiency</p>
                <h3 className="text-2xl font-bold">82%</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/20 rounded-lg">
                <FileText className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium">Pass Rate</p>
                <h3 className="text-2xl font-bold">64.5%</h3>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Results Table */}
      <Card className="glass-card border-none shadow-xl transition-all">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
          <div>
            <CardTitle className="text-xl font-bold">Detailed Resident Records</CardTitle>
            <CardDescription>All scores are calculated using the 3-phase unified algorithm.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search user ID..."
                className="pl-8 w-64 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus:ring-brand"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-slate-200 dark:border-slate-800">
                <TableHead className="font-bold">Resident ID</TableHead>
                <TableHead className="font-bold">MCQ %</TableHead>
                <TableHead className="font-bold">Coding %</TableHead>
                <TableHead className="font-bold">Scenario %</TableHead>
                <TableHead className="font-bold">CRI SCORE (Index)</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredResults.map((result) => (
                <TableRow key={result.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/50 border-slate-100 dark:border-slate-800 transition-colors">
                  <TableCell className="font-medium underline decoration-brand/30 underline-offset-4 cursor-pointer hover:text-brand transition-all">
                    {result.user_id}
                  </TableCell>
                  <TableCell>{result.mcq_score}%</TableCell>
                  <TableCell>{result.coding_score}%</TableCell>
                  <TableCell>{result.scenario_score}%</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${Number(result.cri_score) >= 8 ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : Number(result.cri_score) >= 6 ? 'bg-amber-500' : 'bg-red-500'}`} />
                      <span className="font-bold text-lg">{result.cri_score}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={Number(result.cri_score) >= 8 ? "default" : "secondary"}>
                      {Number(result.cri_score) >= 8 ? "High Readiness" : "Developing"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="group-hover:text-brand">
                      View Logs <ArrowUpRight className="w-3 h-3 ml-1" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAIEvaluationDashboard;
