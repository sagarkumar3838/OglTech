import { AdminLayout } from '../components/AdminLayout';
import AchievementSystem from '../components/AchievementSystem';

const Achievements = () => {
  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6 p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🏆 Achievements</h1>
          <p className="text-gray-600">Track your progress and unlock rewards as you learn</p>
        </div>

        {/* Achievement System - Full View */}
        <AchievementSystem compact={false} showProgress={true} />
      </div>
    </AdminLayout>
  );
};

export default Achievements;