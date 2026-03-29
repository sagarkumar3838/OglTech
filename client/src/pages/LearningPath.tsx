import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Icon } from '../utils/iconManager';
import { TechIcon } from '../utils/techIcons';

const LearningPath = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    setTimeout(() => setIsLoading(false), 1000);
  }, []);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Icon name="loading" size={32} className="animate-spin text-blue-500" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6 p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🛤️ Learning Paths</h1>
          <p className="text-gray-600">Structured learning journeys to master new skills</p>
        </div>

        {/* Sample Learning Paths */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Frontend Development</h3>
            <p className="text-gray-600 text-sm mb-4">Master HTML, CSS, JavaScript, and React</p>
            
            <div className="flex items-center gap-2 mb-4">
              <Badge className="text-xs text-green-600 bg-green-100">Beginner</Badge>
              <Badge variant="outline" className="text-xs">8-12 weeks</Badge>
            </div>

            <Progress value={25} className="h-2 mb-4" />
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                <div className="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">✓</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <TechIcon name="html" size={16} />
                    <span className="text-sm font-medium">HTML Basics</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs">2</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <TechIcon name="css" size={16} />
                    <span className="text-sm font-medium">CSS Fundamentals</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                <div className="w-6 h-6 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-xs">3</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <TechIcon name="javascript" size={16} />
                    <span className="text-sm font-medium">JavaScript Basics</span>
                  </div>
                </div>
              </div>
            </div>

            <Button className="w-full" size="sm">
              <Icon name="play" size={16} className="mr-2" />
              Continue Learning
            </Button>
          </Card>

          <Card className="p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Backend Development</h3>
            <p className="text-gray-600 text-sm mb-4">Learn Node.js, databases, and APIs</p>
            
            <div className="flex items-center gap-2 mb-4">
              <Badge className="text-xs text-yellow-600 bg-yellow-100">Intermediate</Badge>
              <Badge variant="outline" className="text-xs">10-14 weeks</Badge>
            </div>

            <Progress value={0} className="h-2 mb-4" />
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs">1</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <TechIcon name="nodejs" size={16} />
                    <span className="text-sm font-medium">Node.js Fundamentals</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                <div className="w-6 h-6 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-xs">2</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <TechIcon name="express" size={16} />
                    <span className="text-sm font-medium">Express Framework</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                <div className="w-6 h-6 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-xs">3</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <TechIcon name="mongodb" size={16} />
                    <span className="text-sm font-medium">Database Integration</span>
                  </div>
                </div>
              </div>
            </div>

            <Button className="w-full" size="sm" variant="outline">
              <Icon name="plus" size={16} className="mr-2" />
              Start Path
            </Button>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="p-8 text-center bg-gradient-to-r from-blue-50 to-purple-50">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to Start Learning?</h2>
          <p className="text-gray-600 mb-6">
            Choose a learning path that matches your goals and start building your skills today!
          </p>
          <Button size="lg">
            <Icon name="play" size={20} className="mr-2" />
            Explore All Paths
          </Button>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default LearningPath;